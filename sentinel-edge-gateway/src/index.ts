import { FirestoreClient } from "./firestore";
import { getSecurityHeaders } from "./security-headers";

export interface Env {
  FIREBASE_PROJECT_ID: string;
  FIREBASE_CLIENT_EMAIL: string;
  FIREBASE_PRIVATE_KEY: string;
  FIRESTORE_DATABASE_ID?: string;
  VISA_DIRECT_API_KEY: string;
  EDGE_GATEWAY_AUTH_TOKEN?: string;
  VERCEL_ORIGIN?: string;
  ALLOWED_ORIGINS?: string;
  RATE_LIMIT_KV?: KVNamespace;
}

interface VisaDirectPayload {
  amount: number;
  currencyCode: string;
  acquiringBin: string;
  systemsTraceAuditNumber: string;
  recipientPan?: string;
  senderPan?: string;
}

function validateVisaPayload(body: any): body is VisaDirectPayload {
  if (!body || typeof body !== "object") return false;
  if (typeof body.amount !== "number" || body.amount <= 0) return false;
  if (typeof body.currencyCode !== "string" || body.currencyCode.length !== 3) return false;
  if (typeof body.acquiringBin !== "string" || !/^\d{6,11}$/.test(body.acquiringBin)) return false;
  if (typeof body.systemsTraceAuditNumber !== "string" || !/^\d{6}$/.test(body.systemsTraceAuditNumber)) return false;
  if (!body.recipientPan && !body.senderPan) return false;
  if (body.recipientPan && typeof body.recipientPan !== "string") return false;
  if (body.senderPan && typeof body.senderPan !== "string") return false;
  return true;
}

function isAuthorizedRequest(request: Request, env: Env): boolean {
  const authHeader = request.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7).trim();
  if (!token) return false;
  if (env.EDGE_GATEWAY_AUTH_TOKEN) {
    return token === env.EDGE_GATEWAY_AUTH_TOKEN;
  }
  return token.length >= 16;
}

function resolveAllowedOrigin(request: Request, env: Env): string {
  const origin = request.headers.get("Origin") || "";
  const allowedList = (env.ALLOWED_ORIGINS || "https://sentinel-trust.vercel.app")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (origin && allowedList.includes(origin)) {
    return origin;
  }
  return allowedList[0] || "https://sentinel-trust.vercel.app";
}

async function checkEdgeRateLimit(request: Request, env: Env): Promise<boolean> {
  if (!env.RATE_LIMIT_KV) return true;
  const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
  const rateKey = `rl:${clientIp}:${Math.floor(Date.now() / 60000)}`;
  const current = Number((await env.RATE_LIMIT_KV.get(rateKey)) || "0");
  if (current >= 120) {
    return false;
  }
  await env.RATE_LIMIT_KV.put(rateKey, String(current + 1), { expirationTtl: 120 });
  return true;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const firestore = new FirestoreClient(
      env.FIREBASE_PROJECT_ID,
      env.FIREBASE_CLIENT_EMAIL,
      env.FIREBASE_PRIVATE_KEY,
      env.FIRESTORE_DATABASE_ID
    );

    const corsHeaders = {
      "Access-Control-Allow-Origin": resolveAllowedOrigin(request, env),
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Play-Integrity-Token, Idempotency-Key, X-Idempotency-Key",
      ...getSecurityHeaders(),
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/ledger/")) {
        const withinLimit = await checkEdgeRateLimit(request, env);
        if (!withinLimit) {
          return new Response(JSON.stringify({ error: "Edge rate limit exceeded" }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": "60" },
          });
        }
      }

      if (url.pathname === "/api/health" && request.method === "GET") {
        return new Response(JSON.stringify({ status: "ok" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (url.pathname === "/api/vault/status" && request.method === "GET") {
        if (!isAuthorizedRequest(request, env)) {
          return new Response(JSON.stringify({ error: "Unauthorized: Bearer token required" }), {
            status: 401,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const ledgerData = await firestore.getDocument("vaults", "ledger_105");
        return new Response(JSON.stringify({ success: true, data: ledgerData }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (url.pathname === "/api/payment/visa-direct" && request.method === "POST") {
        if (!isAuthorizedRequest(request, env)) {
          return new Response(JSON.stringify({ error: "Unauthorized: Bearer token required" }), {
            status: 401,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const rawBody = await request.json();

        if (!validateVisaPayload(rawBody)) {
          return new Response(JSON.stringify({ error: "Malformed or invalid payload validation failed at edge." }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const visaUpstreamPayload = {
          systemsTraceAuditNumber: rawBody.systemsTraceAuditNumber,
          acquiringBin: rawBody.acquiringBin,
          transactionAmount: {
            amount: rawBody.amount.toFixed(2),
            currencyCode: rawBody.currencyCode,
          },
          ...(rawBody.recipientPan && { recipientPrimaryAccountNumber: rawBody.recipientPan }),
          ...(rawBody.senderPan && { senderPrimaryAccountNumber: rawBody.senderPan }),
        };

        const visaResponse = await fetch("https://sandbox.api.visa.com/visadirect/fundstransfer/v1/pushfundstransactions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.VISA_DIRECT_API_KEY}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(visaUpstreamPayload),
        });

        const responseData = await visaResponse.json();

        ctx.waitUntil(
          firestore.updateDocument("audit_logs", `tx_${Date.now()}`, {
            status: { stringValue: visaResponse.ok ? "SUCCESS" : "FAILED" },
            stan: { stringValue: rawBody.systemsTraceAuditNumber },
          }).catch((err) => console.error("Failed to log transaction audit", err))
        );

        return new Response(JSON.stringify(responseData), {
          status: visaResponse.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Forward remaining API / Ledger / SPA traffic to Vercel Origin when configured
      if (env.VERCEL_ORIGIN && (url.pathname.startsWith("/api/") || url.pathname.startsWith("/ledger/"))) {
        const targetUrl = `${env.VERCEL_ORIGIN.replace(/\/+$/, "")}${url.pathname}${url.search}`;
        const proxyHeaders = new Headers(request.headers);
        proxyHeaders.set("X-Forwarded-Host", url.hostname);
        proxyHeaders.set("X-Edge-Verified", "sentinel-cf-worker");

        const upstreamRes = await fetch(targetUrl, {
          method: request.method,
          headers: proxyHeaders,
          body: request.method !== "GET" && request.method !== "HEAD" ? request.body : undefined,
          redirect: "manual",
        });

        const resHeaders = new Headers(upstreamRes.headers);
        resHeaders.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
        resHeaders.set("X-Content-Type-Options", "nosniff");
        resHeaders.set("X-Frame-Options", "DENY");

        return new Response(upstreamRes.body, {
          status: upstreamRes.status,
          statusText: upstreamRes.statusText,
          headers: resHeaders,
        });
      }

      return new Response("Edge Gateway Operational", { status: 200, headers: corsHeaders });
    } catch (error: any) {
      return new Response(JSON.stringify({ error: error.message || "Internal Edge Exception" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },

  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    const firestore = new FirestoreClient(
      env.FIREBASE_PROJECT_ID,
      env.FIREBASE_CLIENT_EMAIL,
      env.FIREBASE_PRIVATE_KEY,
      env.FIRESTORE_DATABASE_ID
    );

    ctx.waitUntil(
      (async () => {
        console.log(`Starting automated platform run at timestamp: ${event.scheduledTime}`);
        try {
          const activeLedger = await firestore.getDocument("vaults", "ledger_105");
          if (activeLedger) {
            console.log("Successfully verified current state mapping for reporting aggregates.");
          }
        } catch (err) {
          console.error("Automated background routine encountered an edge exception:", err);
        }
      })()
    );
  },
};
