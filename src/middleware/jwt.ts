import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";

// Augment express request type
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString("hex");

function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("CRITICAL: JWT_SECRET environment variable must be configured in production.");
  }
  return EPHEMERAL_FALLBACK_SECRET;
}

export function verifyJWT(req: Request, res: Response, next: NextFunction) {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Missing token" });

  try {
    req.user = jwt.verify(token, getJwtSecret());
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}
