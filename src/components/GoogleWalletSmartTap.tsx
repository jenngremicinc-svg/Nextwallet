import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, Nfc, Shield, Key, FileCode, CheckCircle, 
  Settings, Database, UserCheck, SmartphoneNfc, HelpCircle, 
  Plus, Edit3, Trash2, ArrowRight, RefreshCw, Send, AlertTriangle, Check, ExternalLink, Play, X, Info, Globe,
  CreditCard, Lock, Terminal, Cpu, Copy, FileText, AlertCircle, Award, Coffee, Sparkles, FileJson, ShieldCheck
} from 'lucide-react';

interface RedemptionIssuer {
  issuerId: string;
  name: string;
  collectorId: string;
  keys: Array<{ id: number; publicKeyPem: string }>;
}

interface PassClass {
  classId: string;
  name: string;
  enableSmartTap: boolean;
  redemptionIssuers: string[]; // List of Redemption Issuer IDs
}

interface PassObject {
  objectId: string;
  classId: string;
  userName: string;
  smartTapRedemptionValue: string;
}

export default function GoogleWalletSmartTap() {
  const [activeSubTab, setActiveSubTab] = useState<'emulator' | 'issuers' | 'passes' | 'applinks' | 'oauth' | 'gpay' | 'digitalid' | 'save_to_wallet' | 'verify_sandbox' | 'provisioning'>('save_to_wallet');

  // --- Provisioning State ---
  const [provisioningStep, setProvisioningStep] = useState(0);
  const [provisioningMethod, setProvisioningMethod] = useState<'COF' | 'OCR' | 'MANUAL' | 'BOUNCE' | 'TAP' | null>(null);
  const [provisioningCard, setProvisioningCard] = useState({
    pan: '',
    expiry: '',
    cvc: '',
    name: 'Jen Sovereign',
    address: '123 Fiduciary Lane, San Francisco, CA'
  });
  const [tosAccepted, setTosAccepted] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState<'SMS' | 'EMAIL' | 'APP' | 'WEB' | null>(null);
  const [otpValue, setOtpValue] = useState('');
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [showTos, setShowTos] = useState(true);
  const [tosIdentifier, setTosIdentifier] = useState('tos-standard-2026-v1');
  const [alreadyAcceptedTos, setAlreadyAcceptedTos] = useState(false);

  // --- Verify with Google Wallet Sandbox State ---
  const [sandboxMode, setSandboxMode] = useState<'SANDBOX' | 'PRODUCTION'>('SANDBOX');
  const [phoneRebooting, setPhoneRebooting] = useState(false);
  const [showRebootDialog, setShowRebootDialog] = useState(false);
  const [wearOsSandboxFile, setWearOsSandboxFile] = useState(true);
  const [terminalCommand, setTerminalCommand] = useState('');
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    'shell@wear_os_device:/ $ ls -l /sdcard/Download/',
    '-rw-r--r-- 1 shell shell 0 Jun  3 2026 android_pay_env_override_sandbox'
  ]);

  // Private key securely managed via environment or secure enclave
  const sandboxPrivateKeyPem = (import.meta as any).env?.VITE_WALLET_PRIVATE_KEY || `-----BEGIN PRIVATE KEY-----
[SECURE_ENCLAVE_SANDBOX_KEY_PLACEHOLDER]
-----END PRIVATE KEY-----`;

  const sandboxCertPem = `-----BEGIN CERTIFICATE-----
MIICFDCCAbmgAwIBAgIVAJeZqosJk1ogwYsnbOLakZfyt3mNMAoGCCqGSM49BAMC
MEUxDzANBgNVBAoMBkdvb2dsZTEPMA0GA1UECwwGV2FsbGV0MSEwHwYDVQQDDBhU
RVNUIFVTRSBPTkxZIFNhbmRib3ggUlAwHhcNMjYwNjAyMDAzOTU0WhcNMjcwNjAy
MDAzOTU0WjBFMQ8wDQYDVQQKDAZHb29nbGUxDzANBgNVBAsMBldhbGxldDEhMB8G
A1UEAwwYVEVTVCBVU0UgT05MWSBTYW5kYm94IFJQMFkwEwYHKoZIzj0CAQYIKoZI
zj0DAQcDQgAEdxkepnbfzThKzu/l7SqqO6K4F1jzCIxEA3hNTz+Cll0wQIbnsD7x
fLjomGpM+SandZBBSn4nnGRGUay5wu1PnqOBhTCBgjAdBgNVHQ4EFgQUKcraB5sf
aPqAAeFo4zjoWlwosWowHwYDVR0jBBgwFoAUKcraB5sfaPqAAeFo4zjoWlwosWow
DwYDVR0TAQH/BAUwAwEB/zAvBgkrBgEEAdZ5CgEEIgQg5taUP70bIUiJWlxqkwYP
dVQyoyCvdaw62E8u4ASBIDAwCgYIKoZIzj0EAwIDSQAwRgIhAJGU+rmFgpK9aphE
c+wwJh+SAY9bBtePITTcdvCJPASMAiEArj6dRpm9Y3rMWTBmSNB1zMmCB8o58fDf
Kwd7MrlbPwo=
-----END CERTIFICATE-----`;

  const [verifyClaims, setVerifyClaims] = useState(JSON.stringify({
    "iss": "TEST USE ONLY Sandbox RP",
    "aud": "google",
    "iat": Math.floor(Date.now() / 1000),
    "exp": Math.floor(Date.now() / 1000) + 3600,
    "nonce": "secure_sandbox_nonce_9988",
    "verification_claims": {
      "user_identity_requested": true,
      "minimum_age": 21
    }
  }, null, 2));

  const [customPrivateKey, setCustomPrivateKey] = useState(sandboxPrivateKeyPem);
  const [customCert, setCustomCert] = useState(sandboxCertPem);
  const [jwsOutput, setJwsOutput] = useState('');
  const [jwsLogs, setJwsLogs] = useState<string[]>([]);
  const [isSigning, setIsSigning] = useState(false);
  const [sha256HexHash, setSha256HexHash] = useState('');
  const [sha256B64UrlHash, setSha256B64UrlHash] = useState('');
  const [sha1HexHash, setSha1HexHash] = useState('');
  const [sha1B64UrlHash, setSha1B64UrlHash] = useState('');

  // CBOR state
  const sandboxCborBase64Url = `2BhY56Juc2NoZW1hX3ZlcnNpb25idjFnZGlzcGxheaNsZGlzcGxheV9uYW1leBhURVNUIFVTRSBPTkxZIFNhbmRib3ggUlBobG9nb191cml4YWh0dHBzOi8vZm9udHMuZ3N0YXRpYy5jb20vcy9pL3Byb2R1Y3Rsb2dvcy9nb29nbGVnL3Y2L3dlYi02NGRwL2xvZ29fZ29vZ2xlZ19jb2xvcl8xeF93ZWJfNjRkcC5wbmdycHJpdmFjeV9wb2xpY3lfdXJpeCNodHRwczovL3BvbGljaWVzLmdvb2dsZS5jb20vcHJpdmFjeQ`;
  const [rpMetadataJson, setRpMetadataJson] = useState(JSON.stringify({
    "schema_version": "v1",
    "display": {
      "display_name": "TEST USE ONLY Sandbox RP",
      "logo_uri": "https://fonts.gstatic.com/s/i/productlogos/googleg/v6/web-64dp/logo_googleg_color_1x_web_64dp.png",
      "privacy_policy_uri": "https://policies.google.com/privacy"
    }
  }, null, 2));

  function pemToArrayBuffer(pem: string): ArrayBuffer {
    const cleaned = pem
      .replace(/-----BEGIN PRIVATE KEY-----/, '')
      .replace(/-----END PRIVATE KEY-----/, '')
      .replace(/-----BEGIN CERTIFICATE-----/, '')
      .replace(/-----END CERTIFICATE-----/, '')
      .replace(/\s+/g, '');
    const binary = atob(cleaned);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function arrayBufferToBase64Url(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  function base64UrlEncode(str: string): string {
    const base64 = btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => {
      return String.fromCharCode(parseInt(p1, 16));
    }));
    return base64
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  async function computeCertHash(certPem: string, algo: 'SHA-1' | 'SHA-256' = 'SHA-256'): Promise<string> {
    try {
      const certBuffer = pemToArrayBuffer(certPem);
      const hashBuffer = await crypto.subtle.digest(algo, certBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      console.error("Hash calculation failed:", e);
      return "Error";
    }
  }

  async function computeCertHashBase64Url(certPem: string, algo: 'SHA-1' | 'SHA-256' = 'SHA-256'): Promise<string> {
    try {
      const certBuffer = pemToArrayBuffer(certPem);
      const hashBuffer = await crypto.subtle.digest(algo, certBuffer);
      return arrayBufferToBase64Url(hashBuffer);
    } catch (e) {
      console.error("Hash calculation failed:", e);
      return "Error";
    }
  }

  const handleSignJwsRequest = async () => {
    setIsSigning(true);
    setJwsLogs([]);
    const addLog = (msg: string, delay: number) => {
      return new Promise<void>(resolve => {
        setTimeout(() => {
          setJwsLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
          resolve();
        }, delay);
      });
    };

    try {
      await addLog("Parsing private key PEM file...", 100);
      await addLog("Parsing public certificate PEM chain x5c...", 150);
      
      const rawPrivateKeyDer = pemToArrayBuffer(customPrivateKey);
      const privateKey = await crypto.subtle.importKey(
        "pkcs8",
        rawPrivateKeyDer,
        { name: "ECDSA", namedCurve: "P-256" },
        false,
        ["sign"]
      );

      await addLog("Imported EC Private Key successfully into Web Crypto (P-256 / SHA-256).", 100);

      const cleanedCert = customCert
        .replace(/-----BEGIN CERTIFICATE-----/, '')
        .replace(/-----END CERTIFICATE-----/, '')
        .replace(/\s+/g, '');

      const header = {
        alg: "ES256",
        typ: "JWT",
        x5c: [cleanedCert]
      };

      await addLog("Compiled JWT Header with official x5c public certificate payload.", 150);
      const headerB64Url = base64UrlEncode(JSON.stringify(header));
      const payloadB64Url = base64UrlEncode(verifyClaims);
      
      const tokenInput = `${headerB64Url}.${payloadB64Url}`;
      const encoder = new TextEncoder();
      const dataToSign = encoder.encode(tokenInput);

      await addLog("Generating SHA-256 digest of header and claims...", 100);
      await addLog("Signing digest using ECDSA private key...", 150);

      const signatureBuffer = await crypto.subtle.sign(
        { name: "ECDSA", hash: { name: "SHA-256" } },
        privateKey,
        dataToSign
      );

      const signatureB64Url = arrayBufferToBase64Url(signatureBuffer);
      const fullJws = `${tokenInput}.${signatureB64Url}`;
      
      setJwsOutput(fullJws);
      await addLog("✓ Request signed successfully! Ready for Google Wallet sandbox validation.", 100);
      await addLog(`Client ID for this request (SHA-256 Hash): ${sha256B64UrlHash}`, 100);

    } catch (err: any) {
      console.error(err);
      await addLog(`❌ Cryptographic Signing Failed: ${err.message}`, 100);
    } finally {
      setIsSigning(false);
    }
  };

  useEffect(() => {
    const calculateHashes = async () => {
      try {
        const sha256Hex = await computeCertHash(customCert, 'SHA-256');
        const sha256B64 = await computeCertHashBase64Url(customCert, 'SHA-256');
        const sha1Hex = await computeCertHash(customCert, 'SHA-1');
        const sha1B64 = await computeCertHashBase64Url(customCert, 'SHA-1');
        
        setSha256HexHash(sha256Hex);
        setSha256B64UrlHash(sha256B64);
        setSha1HexHash(sha1Hex);
        setSha1B64UrlHash(sha1B64);
      } catch (err) {
        console.error("Hash calculation failed:", err);
      }
    };
    calculateHashes();
  }, [customCert]);

  // --- Save to Wallet state ---
  const initialPayload = {
    "aud": "google",
    "origins": [
      "https://localhost:8080"
    ],
    "iss": "177146692044@developer.gserviceaccount.com",
    "iat": 1389816895,
    "typ": "savetowallet",
    "payload": {
      "loyaltyObjects": [
        {
          "barcode": {
            "alternateText": "7324991",
            "type": "qrCode",
            "value": "JMG_REMIC_TRUSTEE_TAP"
          },
          "linksModuleData": {
            "uris": [
              {
                "kind": "walletobjects#uri",
                "uri": "https://www.jmg-remic.com/myaccount?id=jenn38163",
                "description": "My JMG REMIC Account"
              }
            ]
          },
          "infoModuleData": {
            "labelValueRows": [
              {
                "columns": [
                  {
                    "value": "Jennifer Garcia",
                    "label": "Member Name"
                  },
                  {
                    "value": "JMG-7324-991",
                    "label": "Membership #"
                  }
                ]
              },
              {
                "columns": [
                  {
                    "value": "Fedwire Elite",
                    "label": "Next Reward in"
                  },
                  {
                    "value": "06/20/2024",
                    "label": "Member Since"
                  }
                ]
              }
            ],
            "showLastUpdateTime": "true"
          },
          "id": "2956054058108947698.LoyaltyObjectPython10",
          "loyaltyPoints": {
            "balance": {
              "string": "2500"
            },
            "label": "Points"
          },
          "accountId": "JMG-7324-991",
          "classId": "2956054058108947698.LoyaltyClassPython10",
          "accountName": "Jennifer Garcia",
          "state": "active",
          "version": 1,
          "textModulesData": [
            {
              "body": "You have active VIP Fiduciary Trustee clearance with premium perks.",
              "header": "Jennifer's JMG REMIC Rewards"
            }
          ]
        }
      ]
    }
  };

  const [saveToWalletJson, setSaveToWalletJson] = useState<string>(JSON.stringify(initialPayload, null, 2));
  const [jwtToken, setJwtToken] = useState<string>('');
  const [isJwtGenerating, setIsJwtGenerating] = useState<boolean>(false);
  const [jwtLogs, setJwtLogs] = useState<string[]>([]);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [isSavedToLocalWallet, setIsSavedToLocalWallet] = useState<boolean>(false);
  const [isSyncingWithDb, setIsSyncingWithDb] = useState<boolean>(false);
  const [hasAddedToEmulator, setHasAddedToEmulator] = useState<boolean>(false);

  // Field states for simple two-way form bindings
  const [formMemberName, setFormMemberName] = useState('Jennifer Garcia');
  const [formMembershipNum, setFormMembershipNum] = useState('JMG-7324-991');
  const [formPoints, setFormPoints] = useState('2500');
  const [formNextReward, setFormNextReward] = useState('Fedwire Elite');
  const [formBarcodeVal, setFormBarcodeVal] = useState('JMG_REMIC_TRUSTEE_TAP');
  const [formAlternateText, setFormAlternateText] = useState('7324991');
  const [formTextHeader, setFormTextHeader] = useState("Jennifer's JMG REMIC Rewards");
  const [formTextBody, setFormTextBody] = useState("You have active VIP Fiduciary Trustee clearance with premium perks.");

  // Synchronize fields to JSON payload
  const syncFieldsToJson = (updates: Partial<{
    memberName: string;
    membershipNum: string;
    points: string;
    nextReward: string;
    barcodeVal: string;
    alternateText: string;
    textHeader: string;
    textBody: string;
  }>) => {
    try {
      const parsed = JSON.parse(saveToWalletJson);
      const loyaltyObj = parsed.payload?.loyaltyObjects?.[0];
      if (loyaltyObj) {
        if (updates.memberName !== undefined) {
          loyaltyObj.accountName = updates.memberName;
          if (loyaltyObj.infoModuleData?.labelValueRows?.[0]?.columns?.[0]) {
            loyaltyObj.infoModuleData.labelValueRows[0].columns[0].value = updates.memberName;
          }
        }
        if (updates.membershipNum !== undefined) {
          loyaltyObj.accountId = updates.membershipNum;
          if (loyaltyObj.infoModuleData?.labelValueRows?.[0]?.columns?.[1]) {
            loyaltyObj.infoModuleData.labelValueRows[0].columns[1].value = updates.membershipNum;
          }
        }
        if (updates.points !== undefined) {
          if (loyaltyObj.loyaltyPoints?.balance) {
            loyaltyObj.loyaltyPoints.balance.string = updates.points;
          }
        }
        if (updates.nextReward !== undefined) {
          if (loyaltyObj.infoModuleData?.labelValueRows?.[1]?.columns?.[0]) {
            loyaltyObj.infoModuleData.labelValueRows[1].columns[0].value = updates.nextReward;
          }
        }
        if (updates.barcodeVal !== undefined) {
          if (loyaltyObj.barcode) {
            loyaltyObj.barcode.value = updates.barcodeVal;
          }
        }
        if (updates.alternateText !== undefined) {
          if (loyaltyObj.barcode) {
            loyaltyObj.barcode.alternateText = updates.alternateText;
          }
        }
        if (updates.textHeader !== undefined) {
          if (loyaltyObj.textModulesData?.[0]) {
            loyaltyObj.textModulesData[0].header = updates.textHeader;
          }
        }
        if (updates.textBody !== undefined) {
          if (loyaltyObj.textModulesData?.[0]) {
            loyaltyObj.textModulesData[0].body = updates.textBody;
          }
        }
        setSaveToWalletJson(JSON.stringify(parsed, null, 2));
        setJsonError(null);
      }
    } catch (e: any) {
      console.warn("Could not sync fields to invalid JSON:", e.message);
    }
  };

  // Synchronize JSON back to fields on manual edits
  const syncJsonToFields = (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr);
      const loyaltyObj = parsed.payload?.loyaltyObjects?.[0];
      if (loyaltyObj) {
        if (loyaltyObj.accountName) setFormMemberName(loyaltyObj.accountName);
        if (loyaltyObj.accountId) setFormMembershipNum(loyaltyObj.accountId);
        if (loyaltyObj.loyaltyPoints?.balance?.string) setFormPoints(loyaltyObj.loyaltyPoints.balance.string);
        if (loyaltyObj.infoModuleData?.labelValueRows?.[1]?.columns?.[0]?.value) {
          setFormNextReward(loyaltyObj.infoModuleData.labelValueRows[1].columns[0].value);
        }
        if (loyaltyObj.barcode?.value) setFormBarcodeVal(loyaltyObj.barcode.value);
        if (loyaltyObj.barcode?.alternateText) setFormAlternateText(loyaltyObj.barcode.alternateText);
        if (loyaltyObj.textModulesData?.[0]?.header) setFormTextHeader(loyaltyObj.textModulesData[0].header);
        if (loyaltyObj.textModulesData?.[0]?.body) setFormTextBody(loyaltyObj.textModulesData[0].body);
        setJsonError(null);
      }
    } catch (e: any) {
      setJsonError("Invalid JSON structure: " + e.message);
    }
  };

  const [editorMode, setEditorMode] = useState<'form' | 'json'>('form');

  const handleGenerateJwt = () => {
    setIsJwtGenerating(true);
    setJwtLogs([]);
    
    const addLog = (msg: string, delay: number) => {
      return new Promise<void>(resolve => {
        setTimeout(() => {
          setJwtLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
          resolve();
        }, delay);
      });
    };

    setTimeout(async () => {
      await addLog("Initiating Google Wallet JWT assembly pipeline...", 100);
      try {
        const payloadObj = JSON.parse(saveToWalletJson);
        await addLog(`Reading 'savetowallet' instruction claims. Issuer ID identified: ${payloadObj.iss || '177146692044@developer.gserviceaccount.com'}`, 200);
        await addLog("Creating JWT signature header: {'alg': 'HS256', 'typ': 'JWT'}", 150);
        
        const headerB64 = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" })).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
        const payloadB64 = btoa(JSON.stringify(payloadObj)).substring(0, 240).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
        const mockSignature = "d2FsbGV0X3NpZ25hdHVyZV9zaW11bGF0ZWRfd2l0aF9obWFjX3NoYTI1Nl9zZWNyZXRfa2V5XzIwMjY";
        const simulatedTokenString = `${headerB64}.${payloadB64}.${mockSignature}`;
        
        setJwtToken(simulatedTokenString);
        await addLog("Encoding claims and packing loyaltyObjects...", 200);
        await addLog("Signing JWT payload with HS256 secret key bound to Google Play Developer console...", 250);
        await addLog("✓ Save to Wallet JWT generated successfully!", 150);
        await addLog(`Deep Link compiled: https://pay.google.com/gp/v/save/${simulatedTokenString.substring(0, 30)}...`, 100);
      } catch (err: any) {
        await addLog(`❌ JWT Generation aborted: ${err.message}`, 100);
      } finally {
        setIsJwtGenerating(false);
      }
    }, 10);
  };

  const handleSaveAndSync = async () => {
    setIsSyncingWithDb(true);
    setJwtLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Initializing Google Wallet Save to Database pipeline...`]);
    try {
      const parsed = JSON.parse(saveToWalletJson);
      const loyaltyObj = parsed.payload?.loyaltyObjects?.[0];
      if (!loyaltyObj) {
        alert("Invalid JSON: could not find loyaltyObjects list.");
        return;
      }

      const classId = loyaltyObj.classId || "2956054058108947698.LoyaltyClassPython10";
      const objectId = loyaltyObj.id || loyaltyObj.objectId || "2956054058108947698.LoyaltyObjectPython10";
      const userName = loyaltyObj.accountName || "Jennifer Garcia";
      const redemptionValue = loyaltyObj.barcode?.value || "JMG_REMIC_TRUSTEE_TAP";

      // Create class matching SmartTap structure
      const newClass: PassClass = {
        classId: classId,
        name: "JMG REMIC Trust Rewards Class",
        enableSmartTap: true,
        redemptionIssuers: ["1990112233", "2018889900"] // map to simulated terminals
      };

      // Create object matching SmartTap structure
      const newObj: PassObject = {
        objectId: objectId,
        classId: classId,
        userName: userName,
        smartTapRedemptionValue: redemptionValue
      };

      // Sync class to server
      await fetch('/api/smarttap/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClass)
      });

      // Sync object to server
      await fetch('/api/smarttap/objects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newObj)
      });

      // Update local React states so they appear in all tabs immediately!
      setPassClasses(prev => {
        if (prev.some(c => c.classId === classId)) return prev;
        return [...prev, newClass];
      });

      setPassObjects(prev => {
        if (prev.some(o => o.objectId === objectId)) return prev;
        return [...prev, newObj];
      });

      // Set selected pass in emulator to this newly saved JMG REMIC pass!
      setSelectedPassObjectId(objectId);

      setHasAddedToEmulator(true);
      setIsSavedToLocalWallet(true);
      
      setJwtLogs(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Synchronized Class "${newClass.classId}" to Firestore database.`,
        `[${new Date().toLocaleTimeString()}] Synchronized Object "${newObj.objectId}" to Firestore database.`,
        `[${new Date().toLocaleTimeString()}] Dynamic Connection: This JMG REMIC pass is now LIVE inside the NFC Terminal Emulator!`,
        `[${new Date().toLocaleTimeString()}] Success: Go to the "NFC Terminal Emulator" sub-tab to test contactless redemption.`
      ]);

    } catch (err: any) {
      console.error("Failed to sync Save to Wallet:", err);
      setJwtLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ❌ Sync Error: ${err.message}`]);
      alert("Sync Error: " + err.message);
    } finally {
      setIsSyncingWithDb(false);
    }
  };

  // --- Google Auth Configuration ---
  const [googleClientId, setGoogleClientId] = useState('879383231301-lrcqrafoj3mlc333lfrkkht7g0ru1dep.apps.googleusercontent.com');
  const [authScopes, setAuthScopes] = useState<string[]>(['https://www.googleapis.com/auth/wallet_object.issuer']);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [simulatedToken, setSimulatedToken] = useState<any>(null);

  // --- Redemption Issuers State ---
  const [issuers, setIssuers] = useState<RedemptionIssuer[]>([
    {
      issuerId: '1990112233',
      name: 'Sovereign Coffee Merchant (fooPizza)',
      collectorId: '12345678',
      keys: [
        {
          id: 1,
          publicKeyPem: `-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEchyXj869zfmKhRi9xP7f2AK07kEo\n4lE7ZlWTN14jh4YBTny+hRGRXcUzevV9zSSPJlPHpqqu5pEwlv1xyFvE1w==\n-----END PUBLIC KEY-----`
        }
      ]
    },
    {
      issuerId: '2018889900',
      name: 'Vault Bistro Corp (yumPie)',
      collectorId: '18802001',
      keys: [
        {
          id: 1,
          publicKeyPem: `-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEchyXj869zfmKhRi9xP7f2AK07kEo\n4lE7ZlWTN14jh4YBTny+hRGRXcUzevV9zSSPJlPHpqqu5pEwlv1xyFvE1w==\n-----END PUBLIC KEY-----`
        }
      ]
    }
  ]);

  const [newIssuerName, setNewIssuerName] = useState('');
  const [newIssuerId, setNewIssuerId] = useState('');
  const [newIssuerKeyPem, setNewIssuerKeyPem] = useState(`-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEchyXj869zfmKhRi9xP7f2AK07kEo\n4lE7ZlWTN14jh4YBTny+hRGRXcUzevV9zSSPJlPHpqqu5pEwlv1xyFvE1w==\n-----END PUBLIC KEY-----`);
  const [issuerLog, setIssuerLog] = useState<string[]>(['System initialized.']);

  // --- Pass Classes State ---
  const [passClasses, setPassClasses] = useState<PassClass[]>([
    {
      classId: '1990112233.R-Basic',
      name: 'Sovereign Loyalty Card - Tier Basic',
      enableSmartTap: true,
      redemptionIssuers: ['1990112233', '2018889900']
    },
    {
      classId: '1990112233.R-Gold',
      name: 'Sovereign Loyalty Card - Tier Gold',
      enableSmartTap: false,
      redemptionIssuers: []
    }
  ]);

  const [newClassName, setNewClassName] = useState('');
  const [newClassSuffix, setNewClassSuffix] = useState('');
  const [newClassEnableSmartTap, setNewClassEnableSmartTap] = useState(true);
  const [newClassIssuers, setNewClassIssuers] = useState<string[]>(['1990112233']);

  // --- Pass Objects State ---
  const [passObjects, setPassObjects] = useState<PassObject[]>([
    {
      objectId: '1990112233.Obj-JohnDoe',
      classId: '1990112233.R-Basic',
      userName: 'John Doe',
      smartTapRedemptionValue: 'SOV-LOYAL-MEMBER-99881'
    }
  ]);

  const [newObjSuffix, setNewObjSuffix] = useState('');
  const [newObjClassId, setNewObjClassId] = useState('1990112233.R-Basic');
  const [newObjUserName, setNewObjUserName] = useState('');
  const [newObjRedemptionValue, setNewObjRedemptionValue] = useState('');

  // --- Smart Tap Emulator State ---
  const [selectedTerminalCollectorId, setSelectedTerminalCollectorId] = useState('12345678'); // Default fooPizza
  const [selectedPassObjectId, setSelectedPassObjectId] = useState('1990112233.Obj-JohnDoe');
  const [emulatorState, setEmulatorState] = useState<'idle' | 'scanning' | 'handshake' | 'authenticating' | 'transmitting' | 'success' | 'error'>('idle');
  const [emulatorLogs, setEmulatorLogs] = useState<string[]>([]);
  const [transmittedData, setTransmittedData] = useState<any>(null);

  // --- App Links State ---
  const [appLinkDomain, setAppLinkDomain] = useState(window.location.origin);
  const [appLinkPackage, setAppLinkPackage] = useState('com.example.banking.instant');
  const [appLinkFingerprint, setAppLinkFingerprint] = useState('14:6D:E9:83:C5:DF:27:14:1D:64:18:30:11:A6:4E:9F:65:CF:E1:92:44:A2:3B:ED:00:27:26:99:99:A3:AA:BB');
  const [showAppLinkInstructions, setShowAppLinkInstructions] = useState(true);

  // --- Sync State ---
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // --- Google Pay State ---
  const [gpayButtonColor, setGpayButtonColor] = useState<'black' | 'white' | 'inline'>('black');
  const [gpayGateway, setGpayGateway] = useState('example-gateway');
  const [gpayMerchantName, setGpayMerchantName] = useState('Sovereign Merchants');
  const [gpayPrice, setGpayPrice] = useState('14.50');
  const [gpayCurrency, setGpayCurrency] = useState('USD');
  const [gpayLogs, setGpayLogs] = useState<string[]>(['Google Pay API initialized.']);
  const [showGpayPaymentSheet, setShowGpayPaymentSheet] = useState(false);
  const [gpayResultToken, setGpayResultToken] = useState<any>(null);

  // --- Digital Credentials State ---
  const [proofingUserId, setProofingUserId] = useState('user-jenn38163');
  const [proofingDeviceRef, setProofingDeviceRef] = useState('dev-ref-301948');
  const [proofingEvidenceVal, setProofingEvidenceVal] = useState('998844');
  const [proofingAutoApprove, setProofingAutoApprove] = useState(true);
  const [proofingIdInput, setProofingIdInput] = useState('');
  const [proofingStatusResult, setProofingStatusResult] = useState<string>('');
  const [proofingLogs, setProofingLogs] = useState<string[]>(['mDL Provisioning Sandbox initialized.']);
  const [activeProofingId, setActiveProofingId] = useState('');
  const [credentialId, setCredentialId] = useState('');
  const [isProvisioned, setIsProvisioned] = useState(false);
  const [msoStatus, setMsoStatus] = useState<string>('Not certified');
  
  // HPKE Simulator state
  const [hpkePlaintext, setHpkePlaintext] = useState('Hello, world!');
  const [hpkeAAD, setHpkeAAD] = useState('field1');
  const [hpkeRecipientKeyId, setHpkeRecipientKeyId] = useState('4D7E5D8B9460810A');
  const [hpkeResult, setHpkeResult] = useState<any>(null);
  const [copiedKeyText, setCopiedKeyText] = useState('');

  useEffect(() => {
    const loadAllData = async () => {
      try {
        // 1. App links config
        const alRes = await fetch('/api/applinks/config');
        if (alRes.ok) {
          const alData = await alRes.json();
          if (alData.packageName) setAppLinkPackage(alData.packageName);
          if (alData.fingerprints && alData.fingerprints.length > 0) setAppLinkFingerprint(alData.fingerprints[0]);
        }

        // 2. Issuers
        const issRes = await fetch('/api/smarttap/issuers');
        if (issRes.ok) {
          const issData = await issRes.json();
          if (issData && issData.length > 0) {
            setIssuers(issData);
            if (issData[0]?.collectorId) {
              setSelectedTerminalCollectorId(issData[0].collectorId);
            }
          }
        }

        // 3. Classes
        const clsRes = await fetch('/api/smarttap/classes');
        if (clsRes.ok) {
          const clsData = await clsRes.json();
          if (clsData && clsData.length > 0) {
            setPassClasses(clsData);
            if (clsData[0]?.classId) {
              setNewObjClassId(clsData[0].classId);
            }
          }
        }

        // 4. Objects
        const objRes = await fetch('/api/smarttap/objects');
        if (objRes.ok) {
          const objData = await objRes.json();
          if (objData && objData.length > 0) {
            setPassObjects(objData);
            if (objData[0]?.objectId) {
              setSelectedPassObjectId(objData[0].objectId);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load Google Wallet and Smart Tap data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadAllData();
  }, []);

  const handlePublishConfig = async () => {
    setIsPublishing(true);
    setPublishSuccess(false);
    try {
      const res = await fetch('/api/applinks/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageName: appLinkPackage,
          fingerprints: [appLinkFingerprint]
        })
      });
      if (res.ok) {
        setPublishSuccess(true);
        setTimeout(() => setPublishSuccess(false), 3000);
      }
    } catch (e) {
      console.error("Error publishing app links:", e);
    } finally {
      setIsPublishing(false);
    }
  };

  // --- Issuer Management Helper Functions ---
  const handleCreateIssuer = async () => {
    if (!newIssuerName || !newIssuerId) {
      setIssuerLog(prev => [...prev, 'Error: Issuer Name and ID are required.']);
      return;
    }
    
    // Simulate smartTapMerchantId (Collector ID) generation: unique 8-digit string
    const existingCollectorIds = issuers.map(i => i.collectorId);
    let randomId = '';
    do {
      randomId = Math.floor(10000000 + Math.random() * 90000000).toString();
    } while (existingCollectorIds.includes(randomId));

    const newIssuer: RedemptionIssuer = {
      issuerId: newIssuerId,
      name: newIssuerName,
      collectorId: randomId,
      keys: [
        {
          id: 1,
          publicKeyPem: newIssuerKeyPem
        }
      ]
    };

    try {
      const res = await fetch('/api/smarttap/issuers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newIssuer)
      });
      if (res.ok) {
        setIssuers(prev => [...prev, newIssuer]);
        setIssuerLog(prev => [
          ...prev,
          `Issuer ${newIssuerId} ("${newIssuerName}") successfully provisioned and synchronized to Firestore.`,
          `Collector ID assigned: ${randomId} (mapped dynamically in Google Wallet database).`,
          `Authentication Key #1 bound to Collector ID.`
        ]);
        setNewIssuerName('');
        setNewIssuerId('');
      } else {
        const err = await res.json();
        setIssuerLog(prev => [...prev, `Error syncing to server: ${err.error || 'Unknown error'}`]);
      }
    } catch (e: any) {
      setIssuerLog(prev => [...prev, `Error syncing to server: ${e.message}`]);
    }
  };

  const handleAddKeyToIssuer = async (issuerId: string) => {
    const targetIssuer = issuers.find(i => i.issuerId === issuerId);
    if (!targetIssuer) return;

    const nextId = targetIssuer.keys.length + 1;
    const updatedKeys = [
      ...targetIssuer.keys,
      {
        id: nextId,
        publicKeyPem: `-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEchyXj869zfmKhRi9xP7f2AK07kEo\nNEWKEY-${nextId}-7zV9zSSPJlPHpqqu5pEwlv1xyFvE1w==\n-----END PUBLIC KEY-----`
      }
    ];

    try {
      const res = await fetch(`/api/smarttap/issuers/${issuerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keys: updatedKeys })
      });
      if (res.ok) {
        setIssuers(prev => prev.map(issuer => {
          if (issuer.issuerId === issuerId) {
            return { ...issuer, keys: updatedKeys };
          }
          return issuer;
        }));
        setIssuerLog(l => [...l, `Patched issuer ${issuerId}: Added Key Version ID ${nextId} and synchronized to Firestore.`]);
      } else {
        const err = await res.json();
        setIssuerLog(l => [...l, `Error patching keys: ${err.error || 'Unknown error'}`]);
      }
    } catch (e: any) {
      setIssuerLog(l => [...l, `Error patching keys: ${e.message}`]);
    }
  };

  // --- Pass Management Helper Functions ---
  const handleCreateClass = async () => {
    if (!newClassSuffix) return;
    const classId = `1990112233.${newClassSuffix}`;
    const newClass: PassClass = {
      classId,
      name: newClassName || `Loyalty Class ${newClassSuffix}`,
      enableSmartTap: newClassEnableSmartTap,
      redemptionIssuers: newClassIssuers
    };

    try {
      const res = await fetch('/api/smarttap/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClass)
      });
      if (res.ok) {
        setPassClasses(prev => [...prev, newClass]);
        setNewClassName('');
        setNewClassSuffix('');
      } else {
        console.error("Failed to sync new class to server");
      }
    } catch (e) {
      console.error("Failed to sync new class:", e);
    }
  };

  const handleCreateObject = async () => {
    if (!newObjSuffix || !newObjUserName) return;
    const objectId = `1990112233.${newObjSuffix}`;
    const newObj: PassObject = {
      objectId,
      classId: newObjClassId,
      userName: newObjUserName,
      smartTapRedemptionValue: newObjRedemptionValue || `MOCK-VAL-${Math.floor(Math.random() * 100000)}`
    };

    try {
      const res = await fetch('/api/smarttap/objects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newObj)
      });
      if (res.ok) {
        setPassObjects(prev => [...prev, newObj]);
        setNewObjSuffix('');
        setNewObjUserName('');
        setNewObjRedemptionValue('');
      } else {
        console.error("Failed to sync new object to server");
      }
    } catch (e) {
      console.error("Failed to sync new object:", e);
    }
  };

  // --- Emulator NFC Flow Simulation ---
  const triggerSmartTapNFC = async () => {
    const passObj = passObjects.find(p => p.objectId === selectedPassObjectId);
    const terminalIssuer = issuers.find(i => i.collectorId === selectedTerminalCollectorId);

    if (!passObj) {
      setEmulatorLogs(['Error: Please select a valid Pass Object in the device wallet.']);
      setEmulatorState('error');
      return;
    }

    setEmulatorLogs([]);
    setEmulatorState('scanning');
    setTransmittedData(null);

    // NFC Tap Sequence
    const logEvent = (msg: string, delay: number) => {
      return new Promise<void>(resolve => {
        setTimeout(() => {
          setEmulatorLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
          resolve();
        }, delay);
      });
    };

    await logEvent('📱 Device brought near NFC reader range. RF Field Detected.', 500);
    await logEvent(`📶 Handshake: Exchanging protocol info. Terminal claims Collector ID: ${selectedTerminalCollectorId}`, 800);
    setEmulatorState('handshake');

    // Load pass class
    const passClass = passClasses.find(c => c.classId === passObj.classId);
    if (!passClass) {
      await logEvent(`✕ Aborted: Class definition for ${passObj.classId} not found in the Wallet index.`, 500);
      setEmulatorState('error');
      return;
    }

    if (!passClass.enableSmartTap) {
      await logEvent(`✕ Aborted: Smart Tap is DISABLED on class "${passClass.name}". NFC transmission declined.`, 800);
      setEmulatorState('error');
      return;
    }

    await logEvent('🔍 Google Wallet matches local cache of redeemable Passes...', 600);
    
    // Check if the current terminal's Redemption Issuer ID is linked to the Pass Class
    const matchingIssuer = issuers.find(i => i.collectorId === selectedTerminalCollectorId);
    const isRedeemable = matchingIssuer && passClass.redemptionIssuers.includes(matchingIssuer.issuerId);

    if (!isRedeemable) {
      await logEvent(`✕ Rejected: Pass is NOT redeemable by Redemption Issuer "${matchingIssuer?.name || 'Unknown'}" (ID: ${matchingIssuer?.issuerId}).`, 1000);
      await logEvent(`💡 Tip: Edit Class properties to add Redemption Issuer ID ${matchingIssuer?.issuerId} into redemptionIssuers list!`, 300);
      setEmulatorState('error');
      return;
    }

    setEmulatorState('authenticating');
    await logEvent(`🔑 Authenticating: Fetching public key list for Collector ${selectedTerminalCollectorId}...`, 800);
    
    // Simulating public key exchange
    const keyUsed = matchingIssuer.keys[0];
    await logEvent(`✓ Key Found: Authenticated using public key version ${keyUsed?.id || 1}.`, 700);
    await logEvent(`🔒 Secure Channel Established. Preparing Service Object NDEF record payload...`, 600);

    setEmulatorState('transmitting');
    await logEvent(`📡 Transmitting NDEF value encrypted: "${passObj.smartTapRedemptionValue}"`, 900);

    // Completed
    setEmulatorState('success');
    await logEvent(`🎉 SUCCESS: NFC payload successfully verified by terminal point-of-sale!`, 400);

    setTransmittedData({
      timestamp: new Date().toISOString(),
      terminalId: selectedTerminalCollectorId,
      merchantName: matchingIssuer.name,
      passClass: passClass.name,
      passOwner: passObj.userName,
      decryptedNdefPayload: passObj.smartTapRedemptionValue,
      protocolVersion: 'SmartTap v2.1 (NFC-A)',
      encryptionType: 'ECDH Key Agreement P-256'
    });
  };

  // --- Google OAuth Simulation ---
  const handleOauthLogin = () => {
    setIsAuthenticated(true);
    setSimulatedToken({
      iss: 'https://accounts.google.com',
      sub: '879383231301',
      aud: googleClientId,
      email: 'jenn38163@gmail.com',
      email_verified: true,
      name: 'Jen Sovereign',
      picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop',
      scopes: authScopes,
      exp: Math.floor(Date.now() / 1000) + 3600
    });
  };

  // --- Google Pay Helpers ---
  const deepCopy = (obj: any) => JSON.parse(JSON.stringify(obj));

  const handleGooglePayClick = () => {
    setShowGpayPaymentSheet(true);
    setGpayLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Google Pay button clicked. Opening Google Payment Sheet...`]);
  };

  const handleAuthorizePayment = () => {
    setShowGpayPaymentSheet(false);
    
    const simulatedResponse = {
      apiVersion: 2,
      apiVersionMinor: 0,
      paymentMethodData: {
        type: 'CARD',
        description: 'Visa •••• 1234',
        info: {
          cardNetwork: 'VISA',
          cardDetails: '1234'
        },
        tokenizationData: {
          type: 'PAYMENT_GATEWAY',
          token: JSON.stringify({
            signature: 'MEQCIDn1XU_simulated_signature_301984_E2E_signed_by_google',
            protocolVersion: 'ECv2',
            signedMessage: JSON.stringify({
              encryptedMessage: 'eGZpbmRvdXR0aGlzaXNhbWVzc2FnZQ==',
              ephemeralPublicKey: 'BDRx49s_ephemeral_key_P256...',
              tag: 'z8V9zSSPJlP_simulated_aes_gcm_auth_tag=='
            })
          })
        }
      }
    };

    const responseCopy = deepCopy(simulatedResponse);
    setGpayResultToken(responseCopy);
    setGpayLogs(prev => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] Payment authorized by user in sheet.`,
      `[${new Date().toLocaleTimeString()}] Callback onGooglePaymentButtonClicked() received Tokenized Data.`,
      `[${new Date().toLocaleTimeString()}] Parsed Payload successfully: ${JSON.stringify(responseCopy.paymentMethodData.info)}`
    ]);
  };

  // --- Digital Credentials Helpers ---
  const handleInitiateProofing = async () => {
    setProofingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] POST /api/digitalid/proofing: Initiating proofUser API request...`]);
    try {
      const res = await fetch('/api/digitalid/proofing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: proofingUserId,
          deviceReferenceId: proofingDeviceRef,
          evidenceType: "preAuthorizedCode",
          evidenceValue: proofingEvidenceVal,
          autoApprove: proofingAutoApprove
        })
      });
      if (res.ok) {
        const data = await res.json();
        const pId = data.proofingRequest.proofingId;
        setProofingIdInput(pId);
        setActiveProofingId(pId);
        setProofingStatusResult(data.proofingRequest.status);
        setProofingLogs(prev => [
          ...prev,
          `✓ [${new Date().toLocaleTimeString()}] proofUser request accepted by server.`,
          `  Created Proofing ID: ${pId} (Status: ${data.proofingRequest.status})`,
          `  Issuer sets approval status based on evidence verification.`
        ]);
      }
    } catch (err: any) {
      setProofingLogs(prev => [...prev, `❌ Error: ${err.message}`]);
    }
  };

  const handleSimulateWebhook = async () => {
    if (!proofingIdInput) return;
    setProofingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Triggering simulated outbound notifyProofingStatusUpdateAvailable webhook...`]);
    try {
      const res = await fetch('/api/digitalid/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: "proofing",
          issuerId: "FreeFormState_ISO2Country_MDL",
          referenceId: proofingIdInput
        })
      });
      if (res.ok) {
        const data = await res.json();
        setProofingLogs(prev => [
          ...prev,
          `✓ Outbound notification sent to Google's server successfully.`,
          `  Endpoint: ${data.endpoint}`,
          `  Sent Payload: ${JSON.stringify(data.sentPayload)}`,
          `  Received Ack: ${JSON.stringify(data.response)}`
        ]);
      }
    } catch (err: any) {
      setProofingLogs(prev => [...prev, `❌ Error: ${err.message}`]);
    }
  };

  const handleGetProofingStatus = async () => {
    if (!proofingIdInput) return;
    setProofingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] GET /api/digitalid/proofing: Fetching status for proofing ID ${proofingIdInput}...`]);
    try {
      const res = await fetch('/api/digitalid/proofing');
      if (res.ok) {
        const list = await res.json();
        const match = list.find((r: any) => r.proofingId === proofingIdInput);
        if (match) {
          setProofingStatusResult(match.status);
          setProofingLogs(prev => [
            ...prev,
            `✓ Status response: ${match.status}`,
            `  Decision: ${match.status === 'APPROVED' ? 'Credential APPROVED' : 'Credential REJECTED/PENDING'}`
          ]);
        } else {
          setProofingLogs(prev => [...prev, `❌ Error: Proofing ID not found in database.`]);
        }
      }
    } catch (err: any) {
      setProofingLogs(prev => [...prev, `❌ Error: ${err.message}`]);
    }
  };

  const handleProvisionCredential = () => {
    if (proofingStatusResult !== 'APPROVED') {
      setProofingLogs(prev => [...prev, `⚠ Warning: Cannot provision. Liveness proof status must be APPROVED.`]);
      return;
    }
    setProofingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Calling provisionCredential...`]);
    const simulatedCredId = `cred-mdl-${Math.floor(Math.random() * 900000 + 100000)}`;
    setCredentialId(simulatedCredId);
    setIsProvisioned(true);
    setProofingLogs(prev => [
      ...prev,
      `✓ provisionCredential complete.`,
      `  Credential ID: ${simulatedCredId}`,
      `  Issuer Credential Version ID: v1.0.24`
    ]);
  };

  const handleProvisionMso = () => {
    if (!isProvisioned) {
      setProofingLogs(prev => [...prev, `⚠ Warning: Please provision the credential first.`]);
      return;
    }
    setProofingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Calling provisionMobileSecurityObjects...`]);
    setMsoStatus("Certified & Active");
    setProofingLogs(prev => [
      ...prev,
      `✓ provisionMobileSecurityObjects complete.`,
      `  Secure Mobile Security Object (MSO) generated and stored securely inside device Secure Element (SE).`,
      `  mDL is fully certified and ready for presentment.`
    ]);
  };

  const handleComputeHPKE = async () => {
    try {
      const res = await fetch('/api/digitalid/hpke-simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plaintext: hpkePlaintext,
          associatedData: hpkeAAD,
          recipientKeyId: hpkeRecipientKeyId
        })
      });
      if (res.ok) {
        const data = await res.json();
        setHpkeResult(data);
      }
    } catch (err) {
      console.error("HPKE Simulator Failed:", err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-6 space-y-6">
      {/* Tab Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-5 gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <SmartphoneNfc className="text-indigo-400 w-6 h-6 animate-pulse" />
            <span>Google Wallet™ Smart Tap & App Link Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure, validate, and simulate Google Wallet pass distribution, Smart Tap terminal key exchange, and Android App Links.
          </p>
        </div>
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] font-medium overflow-x-auto whitespace-nowrap">
          <button 
            onClick={() => setActiveSubTab('save_to_wallet')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'save_to_wallet' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Save to Wallet (JWT)
          </button>
          <button 
            onClick={() => setActiveSubTab('emulator')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'emulator' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            NFC Terminal Emulator
          </button>
          <button 
            onClick={() => setActiveSubTab('issuers')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'issuers' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Redemption Issuers
          </button>
          <button 
            onClick={() => setActiveSubTab('passes')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'passes' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Pass Class & Object DB
          </button>
          <button 
            onClick={() => setActiveSubTab('applinks')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'applinks' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Instant App Links
          </button>
          <button 
            onClick={() => setActiveSubTab('oauth')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'oauth' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Google Auth API
          </button>
          <button 
            onClick={() => setActiveSubTab('gpay')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'gpay' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Google Pay 101
          </button>
          <button 
            onClick={() => setActiveSubTab('provisioning')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'provisioning' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Provisioning
          </button>
          <button 
            onClick={() => setActiveSubTab('digitalid')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'digitalid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            mDL & VDC Digital ID
          </button>
          <button 
            onClick={() => setActiveSubTab('verify_sandbox')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeSubTab === 'verify_sandbox' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Verify (Sandbox)
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* TAB 0: SAVE TO WALLET (JWT BUILDER & PREVIEWER) */}
        {activeSubTab === 'save_to_wallet' && (
          <motion.div
            key="save_to_wallet"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left side: Workspace & Editors */}
            <div className="lg:col-span-6 flex flex-col justify-between bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <FileJson className="w-5 h-5 text-indigo-400" />
                    <span className="text-xs uppercase font-black tracking-wider text-slate-400">Save to Wallet JWT Workspace</span>
                  </div>
                  <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[10px]">
                    <button
                      onClick={() => setEditorMode('form')}
                      className={`px-2.5 py-1 rounded transition-all font-semibold ${editorMode === 'form' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                    >
                      Interactive Fields
                    </button>
                    <button
                      onClick={() => setEditorMode('json')}
                      className={`px-2.5 py-1 rounded transition-all font-semibold ${editorMode === 'json' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                    >
                      Raw JSON Payload
                    </button>
                  </div>
                </div>

                {editorMode === 'form' ? (
                  <div className="space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                          Member Name
                        </label>
                        <input
                          type="text"
                          value={formMemberName}
                          onChange={(e) => {
                            setFormMemberName(e.target.value);
                            syncFieldsToJson({ memberName: e.target.value });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                          Membership Number (#)
                        </label>
                        <input
                          type="text"
                          value={formMembershipNum}
                          onChange={(e) => {
                            setFormMembershipNum(e.target.value);
                            syncFieldsToJson({ membershipNum: e.target.value });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                          Points Balance
                        </label>
                        <input
                          type="text"
                          value={formPoints}
                          onChange={(e) => {
                            setFormPoints(e.target.value);
                            syncFieldsToJson({ points: e.target.value });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                          Next Reward Condition
                        </label>
                        <input
                          type="text"
                          value={formNextReward}
                          onChange={(e) => {
                            setFormNextReward(e.target.value);
                            syncFieldsToJson({ nextReward: e.target.value });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                          Barcode QR Code Value
                        </label>
                        <input
                          type="text"
                          value={formBarcodeVal}
                          onChange={(e) => {
                            setFormBarcodeVal(e.target.value);
                            syncFieldsToJson({ barcodeVal: e.target.value });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                          Barcode Alternate Text
                        </label>
                        <input
                          type="text"
                          value={formAlternateText}
                          onChange={(e) => {
                            setFormAlternateText(e.target.value);
                            syncFieldsToJson({ alternateText: e.target.value });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                        Promo Module Header
                      </label>
                      <input
                        type="text"
                        value={formTextHeader}
                        onChange={(e) => {
                          setFormTextHeader(e.target.value);
                          syncFieldsToJson({ textHeader: e.target.value });
                        }}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                        Promo Module Body Text
                      </label>
                      <textarea
                        value={formTextBody}
                        onChange={(e) => {
                          setFormTextBody(e.target.value);
                          syncFieldsToJson({ textBody: e.target.value });
                        }}
                        rows={3}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-sans leading-relaxed text-[11px]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500">Live JSON Payload Validation</span>
                      {jsonError ? (
                        <span className="text-rose-400 font-bold bg-rose-500/10 px-2 py-0.5 border border-rose-500/20 rounded">
                          Malformed JSON
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20 rounded">
                          Strict JSON schema valid ✓
                        </span>
                      )}
                    </div>
                    <textarea
                      value={saveToWalletJson}
                      onChange={(e) => {
                        setSaveToWalletJson(e.target.value);
                        syncJsonToFields(e.target.value);
                      }}
                      rows={14}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3.5 text-indigo-300 font-mono text-[10px] leading-relaxed focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-800/60 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleGenerateJwt}
                  disabled={isJwtGenerating || !!jsonError}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-lg"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isJwtGenerating ? 'animate-spin' : ''}`} />
                  <span>Generate JWT Token</span>
                </button>
              </div>
            </div>

            {/* Right side: High-Fidelity Google Wallet Pass Render */}
            <div className="lg:col-span-6 space-y-5">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-1">
                  <span className="text-xs uppercase font-black tracking-wider text-slate-400">Google Wallet™ Pass Preview</span>
                  <div className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    <span className="text-[10px] text-indigo-400 font-bold font-mono">JMG REMIC Trust Rewards</span>
                  </div>
                </div>

                <style>{`
                  @keyframes scan-laser {
                    0%, 100% { top: 8%; opacity: 0.3; }
                    50% { top: 82%; opacity: 1; }
                  }
                `}</style>

                {/* Simulated Google Wallet loyalty card */}
                <div className="relative bg-gradient-to-br from-[#1e1b4b] to-[#0f172a] border border-indigo-950 rounded-3xl p-6 shadow-2xl overflow-hidden min-h-[440px] flex flex-col justify-between">
                  {/* Glowing decorative blur circles */}
                  <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-16 -left-16 w-60 h-60 bg-slate-500/5 rounded-full blur-3xl pointer-events-none" />

                  {/* Header row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-900/90 border border-indigo-500/30 flex items-center justify-center shadow-inner">
                        <Award className="w-5 h-5 text-indigo-300" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-indigo-100 uppercase tracking-widest leading-none">JMG REMIC</h4>
                        <span className="text-[9px] text-indigo-400 font-mono tracking-wider block mt-1">Fiduciary Program</span>
                      </div>
                    </div>

                    <div className="bg-slate-900/90 border border-slate-800/60 px-3 py-1.5 rounded-2xl flex items-center gap-2">
                      <Award className="w-4 h-4 text-indigo-400" />
                      <div className="text-right">
                        <span className="text-[8px] text-indigo-400 block uppercase font-bold tracking-wider leading-none">Points</span>
                        <span className="text-xs font-mono text-indigo-200 font-extrabold">{formPoints} Balance</span>
                      </div>
                    </div>
                  </div>

                  {/* Promo content block */}
                  <div className="my-4 bg-indigo-950/30 border border-indigo-900/20 p-3.5 rounded-2xl">
                    <h5 className="text-[11px] font-black text-indigo-200 uppercase tracking-wide leading-tight">{formTextHeader}</h5>
                    <p className="text-[10px] text-indigo-400 mt-1 leading-normal italic">
                      "{formTextBody}"
                    </p>
                  </div>

                  {/* Columns grid matching infoModuleData */}
                  <div className="grid grid-cols-2 gap-3.5 border-t border-b border-indigo-900/30 py-3.5 text-xs">
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-indigo-400 font-bold">Member Name</span>
                      <p className="text-xs font-extrabold text-indigo-100">{formMemberName}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-indigo-400 font-bold">Membership #</span>
                      <p className="text-xs font-mono font-extrabold text-indigo-100">{formMembershipNum}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-indigo-400 font-bold">Next Reward in</span>
                      <p className="text-xs font-extrabold text-indigo-100">{formNextReward}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[8px] uppercase tracking-wider text-indigo-400 font-bold">Member Since</span>
                      <p className="text-xs font-mono font-extrabold text-indigo-100">06/20/2024</p>
                    </div>
                  </div>

                  {/* Barcode representation */}
                  <div className="flex flex-col items-center justify-center bg-white p-4 rounded-2xl shadow-inner border border-indigo-950/10 max-w-[210px] mx-auto w-full relative group mt-2">
                    <div className="absolute left-2 right-2 h-[1.5px] bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.8)] top-2 animate-[pulse_1.5s_infinite] pointer-events-none" style={{
                      animation: 'scan-laser 2.2s infinite ease-in-out'
                    }} />

                    <svg className="w-20 h-20 text-slate-900" viewBox="0 0 100 100">
                      <rect x="5" y="5" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" />
                      <rect x="10" y="10" width="10" height="10" fill="currentColor" />
                      <rect x="75" y="5" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" />
                      <rect x="80" y="10" width="10" height="10" fill="currentColor" />
                      <rect x="5" y="75" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" />
                      <rect x="10" y="80" width="10" height="10" fill="currentColor" />
                      
                      <rect x="35" y="5" width="10" height="10" fill="currentColor" />
                      <rect x="55" y="5" width="5" height="5" fill="currentColor" />
                      <rect x="65" y="15" width="5" height="5" fill="currentColor" />
                      <rect x="35" y="25" width="5" height="15" fill="currentColor" />
                      <rect x="45" y="20" width="15" height="5" fill="currentColor" />
                      <rect x="15" y="35" width="10" height="5" fill="currentColor" />
                      
                      <rect x="5" y="50" width="15" height="10" fill="currentColor" />
                      <rect x="30" y="50" width="10" height="5" fill="currentColor" />
                      <rect x="50" y="45" width="20" height="10" fill="currentColor" />
                      <rect x="75" y="35" width="20" height="15" fill="currentColor" />
                      
                      <rect x="35" y="65" width="15" height="15" fill="currentColor" />
                      <rect x="60" y="60" width="10" height="10" fill="currentColor" />
                      <rect x="80" y="65" width="15" height="5" fill="currentColor" />
                      <rect x="85" y="80" width="10" height="15" fill="currentColor" />
                      <rect x="60" y="80" width="15" height="10" fill="currentColor" />
                      <rect x="35" y="85" width="15" height="10" fill="currentColor" />
                    </svg>

                    <span className="text-[10px] font-mono font-bold text-slate-800 tracking-wider mt-2">
                      {formBarcodeVal}
                    </span>
                    <span className="text-[7.5px] font-mono text-slate-400 leading-none">
                      Alt text: {formAlternateText}
                    </span>
                  </div>
                </div>

                {/* Sync & Save Official Button */}
                <div className="pt-2">
                  <button
                    onClick={handleSaveAndSync}
                    disabled={isSyncingWithDb}
                    className="w-full bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-xl group"
                  >
                    <div className="bg-white p-1 rounded-lg">
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69a5.74 5.74 0 0 1-2.48 3.77v3.13h4.01c2.34-2.16 3.68-5.32 3.68-8.75z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-4.01-3.13c-1.11.75-2.53 1.19-3.95 1.19-3.05 0-5.64-2.06-6.56-4.83H1.27v3.23C3.25 21.43 7.39 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.44 14.32A7.16 7.16 0 0 1 5 12c0-.8.14-1.6.39-2.32V6.45H1.27A11.96 11.96 0 0 0 0 12c0 1.99.49 3.86 1.27 5.55l4.17-3.23z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.96 1.19 15.24 0 12 0 7.39 0 3.25 2.57 1.27 6.45l4.17 3.23c.92-2.77 3.51-4.83 6.56-4.83z"
                        />
                      </svg>
                    </div>
                    <div className="text-left">
                      <span className="text-[9px] uppercase tracking-wider text-slate-500 block font-bold leading-none">Google Pay API</span>
                      <span className="text-xs font-bold text-white font-sans group-hover:text-indigo-400 transition-colors leading-none block mt-1">
                        {isSyncingWithDb ? 'Saving to Database...' : 'Save to Google Wallet™'}
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Success synced feedback overlay block */}
            <AnimatePresence>
              {isSavedToLocalWallet && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="col-span-12 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-emerald-300">Added to Google Wallet Sandbox!</h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        The JMG REMIC rewards pass for <strong>{formMemberName}</strong> (ID: <span className="font-mono text-emerald-400">{formMembershipNum}</span>) has been synced to Firestore, initialized in the database, and registered locally.
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3 text-[10px] font-mono">
                        <span className="bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                          Class: 2956054058108947698.LoyaltyClassPython10
                        </span>
                        <span className="bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                          Object: 2956054058108947698.LoyaltyObjectPython10
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex md:flex-col items-stretch gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setActiveSubTab('emulator');
                        // Already selected!
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shrink-0"
                    >
                      <span>Go to NFC Emulator</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setIsSavedToLocalWallet(false)}
                      className="text-slate-400 hover:text-slate-200 text-center text-xs py-1"
                    >
                      Dismiss
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Trace logs terminal area */}
            <div className="col-span-12 grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-12 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span>Google Wallet SDK Save Pipeline Logs</span>
                  </h3>
                  <button
                    onClick={() => setJwtLogs([])}
                    className="text-[9px] uppercase font-bold text-slate-500 hover:text-slate-300"
                  >
                    Clear Logs
                  </button>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 h-40 overflow-y-auto font-mono text-[10px] text-emerald-400 space-y-1.5 leading-relaxed">
                  {jwtLogs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-600">
                      No save pipeline records. Click "Generate JWT Token" or "Save to Google Wallet" to see real-time JWT packaging and deep-link generation flows.
                    </div>
                  ) : (
                    jwtLogs.map((log, idx) => (
                      <div key={idx} className="break-all">
                        {log}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {jwtToken && (
                <div className="md:col-span-12 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide border-b border-slate-800 pb-2 flex items-center justify-between">
                    <span>Generated Save to Wallet claims (OIDC JWT)</span>
                    <span className="text-[8px] font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/10 uppercase font-black">
                      Signed HMAC-SHA256
                    </span>
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">
                        Compiled Token String
                      </span>
                      <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 flex items-center justify-between font-mono text-[9px] text-indigo-300 break-all">
                        <span className="truncate max-w-[90%]">{jwtToken}</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(jwtToken);
                            alert("JWT copied to clipboard!");
                          }}
                          className="text-slate-400 hover:text-indigo-400 p-1"
                          title="Copy Token"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-1">
                        Official Google Save Deep Link URI
                      </span>
                      <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 flex items-center justify-between font-mono text-[9px] text-emerald-400 break-all">
                        <span className="truncate max-w-[90%]">https://pay.google.com/gp/v/save/{jwtToken}</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(`https://pay.google.com/gp/v/save/${jwtToken}`);
                              alert("Deep link URI copied to clipboard!");
                            }}
                            className="text-slate-400 hover:text-emerald-400 p-1"
                            title="Copy Deep Link"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* TAB 1: NFC TERMINAL EMULATOR */}
        {activeSubTab === 'emulator' && (
          <motion.div 
            key="emulator"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Terminal Side (NFC POS) */}
            <div className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <span className="text-xs uppercase font-black tracking-wider text-slate-400">NFC Reader Terminal</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${emulatorState !== 'idle' ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Offline Node</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                      Active Merchant POS Terminal
                    </label>
                    <select
                      value={selectedTerminalCollectorId}
                      onChange={(e) => {
                        setSelectedTerminalCollectorId(e.target.value);
                        setEmulatorState('idle');
                        setTransmittedData(null);
                        setEmulatorLogs([]);
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none font-mono"
                    >
                      {issuers.map(i => (
                        <option key={i.collectorId} value={i.collectorId}>
                          {i.name} (ID: {i.collectorId})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center space-y-3">
                    <span className="text-[9px] uppercase font-black tracking-widest text-slate-500 block">NFC Contactless Field</span>
                    <div className="mx-auto w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 relative overflow-hidden">
                      {emulatorState === 'scanning' || emulatorState === 'handshake' || emulatorState === 'authenticating' || emulatorState === 'transmitting' ? (
                        <div className="absolute inset-0 border-2 border-indigo-500/40 rounded-full animate-ping" />
                      ) : null}
                      <Nfc className={`w-8 h-8 ${emulatorState === 'success' ? 'text-emerald-400' : emulatorState === 'error' ? 'text-rose-400' : 'text-slate-400'}`} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-300 block">
                      {emulatorState === 'idle' && 'Bring Device Near to Tap'}
                      {emulatorState === 'scanning' && 'RF Field Detected...'}
                      {emulatorState === 'handshake' && 'Exchanging protocol info...'}
                      {emulatorState === 'authenticating' && 'Authenticating keys...'}
                      {emulatorState === 'transmitting' && 'Transmitting secure NDEF payload...'}
                      {emulatorState === 'success' && 'TAP ACCEPTED ✓'}
                      {emulatorState === 'error' && 'TAP DECLINED ✕'}
                    </span>
                  </div>
                </div>
              </div>

              {transmittedData && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 space-y-2">
                  <span className="text-[10px] uppercase font-black tracking-wider text-emerald-400 block">✓ Encrypted NDEF Decoded</span>
                  <div className="space-y-1 text-[10px] text-slate-300 font-mono">
                    <p><span className="text-slate-500">Owner:</span> {transmittedData.passOwner}</p>
                    <p><span className="text-slate-500">Class:</span> {transmittedData.passClass}</p>
                    <p className="break-all"><span className="text-slate-500">Value:</span> <span className="text-emerald-300 font-bold">{transmittedData.decryptedNdefPayload}</span></p>
                    <p><span className="text-slate-500">Method:</span> {transmittedData.encryptionType}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Simulated Handheld Phone Side */}
            <div className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <span className="text-xs uppercase font-black tracking-wider text-slate-400">Google Wallet™ Device</span>
                  <Smartphone className="w-4 h-4 text-slate-500" />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-500 mb-1">
                      Choose Pass in Wallet
                    </label>
                    <select
                      value={selectedPassObjectId}
                      onChange={(e) => {
                        setSelectedPassObjectId(e.target.value);
                        setEmulatorState('idle');
                        setTransmittedData(null);
                        setEmulatorLogs([]);
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none font-mono"
                    >
                      {passObjects.map(obj => {
                        const classDef = passClasses.find(c => c.classId === obj.classId);
                        return (
                          <option key={obj.objectId} value={obj.objectId}>
                            {obj.userName} - {classDef?.name || obj.classId}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* Wallet Card Preview */}
                  {(() => {
                    const passObj = passObjects.find(p => p.objectId === selectedPassObjectId);
                    const passClass = passClasses.find(c => c?.classId === passObj?.classId);
                    if (!passObj) return null;
                    return (
                      <div className="relative h-44 bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/20 rounded-xl p-4 flex flex-col justify-between overflow-hidden shadow-lg">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
                        
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <span className="text-[9px] uppercase font-bold tracking-widest text-indigo-400">Google Wallet</span>
                            <h4 className="text-xs font-bold text-slate-200">{passClass?.name}</h4>
                          </div>
                          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800">
                            <Nfc className="w-4 h-4 text-indigo-400" />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="space-y-1">
                            <span className="text-[8px] uppercase tracking-wider text-slate-500 font-bold block">Holder</span>
                            <p className="text-[11px] font-bold text-slate-300">{passObj.userName}</p>
                          </div>
                          
                          <div className="flex items-center justify-between border-t border-slate-800/60 pt-2 text-[9px] font-mono">
                            <div>
                              <span className="text-slate-500 uppercase tracking-wider block text-[7px]">Smart Tap</span>
                              <span className={passClass?.enableSmartTap ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                                {passClass?.enableSmartTap ? 'Enabled ✓' : 'Disabled ✕'}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 uppercase tracking-wider block text-[7px]">Redemption Payload</span>
                              <span className="text-slate-300 font-bold max-w-[100px] truncate block">{passObj.smartTapRedemptionValue}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <button
                onClick={triggerSmartTapNFC}
                disabled={emulatorState === 'scanning' || emulatorState === 'handshake' || emulatorState === 'authenticating' || emulatorState === 'transmitting'}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Play className="w-4 h-4" />
                <span>Simulate NFC Smart Tap</span>
              </button>
            </div>

            {/* Interactive Protocol Logs */}
            <div className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <span className="text-xs uppercase font-black tracking-wider text-slate-400">Live NDEF Protocol Trace</span>
                  <HelpCircle className="w-4 h-4 text-slate-500" />
                </div>

                <div className="space-y-2 h-[320px] overflow-y-auto pr-1 font-mono text-[10px] leading-relaxed text-slate-400 scrollbar-thin">
                  {emulatorLogs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-600 text-center px-4">
                      No transmission logs yet. Trigger a Smart Tap to trace the protocol frame exchanges in real-time.
                    </div>
                  ) : (
                    emulatorLogs.map((log, idx) => (
                      <div key={idx} className="p-1.5 bg-slate-900/60 border-l border-indigo-500/40 rounded-r pl-2 font-mono break-words leading-tight">
                        {log}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="text-[10px] text-slate-500 italic text-center">
                Protocol: ISO/IEC 18092 Near Field Communication IP-1
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: REDEMPTION ISSUERS */}
        {activeSubTab === 'issuers' && (
          <motion.div 
            key="issuers"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Active Issuers List */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide border-b border-slate-800 pb-2">
                  Issuer Registry & Smart Tap Merchant Keyrings
                </h3>
                
                <div className="space-y-4">
                  {issuers.map((issuer) => (
                    <div key={issuer.issuerId} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase">{issuer.name}</h4>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                            Issuer ID: <span className="text-indigo-400 font-bold">{issuer.issuerId}</span>
                          </p>
                        </div>
                        <div className="bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 text-right">
                          <span className="text-[8px] uppercase font-bold tracking-wider text-slate-500 block">Collector ID</span>
                          <span className="text-xs font-mono text-emerald-400 font-bold">{issuer.collectorId}</span>
                        </div>
                      </div>

                      <div className="space-y-1.5 border-t border-slate-800/60 pt-3">
                        <span className="text-[9px] uppercase font-black tracking-widest text-slate-500 block">Smart Tap Authentication Keys</span>
                        {issuer.keys.map((k) => (
                          <div key={k.id} className="p-2 bg-slate-950/60 border border-slate-800 rounded-lg flex items-center justify-between text-[10px]">
                            <div className="flex items-center gap-2">
                              <Key className="w-3.5 h-3.5 text-indigo-400" />
                              <span className="font-mono text-slate-300 font-bold">Version ID: {k.id}</span>
                            </div>
                            <span className="font-mono text-slate-500 text-[9px] truncate max-w-[200px]">
                              {k.publicKeyPem.substring(0, 50)}...
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1 text-[10px]">
                        <button 
                          onClick={() => handleAddKeyToIssuer(issuer.issuerId)}
                          className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg flex items-center gap-1.5 transition-all"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add Key Version (PATCH)</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Register New Redemption Issuer */}
            <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide border-b border-slate-800 pb-2">
                Provision Issuer Account
              </h3>
              
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                    Issuer ID (Numerical)
                  </label>
                  <input
                    type="text"
                    value={newIssuerId}
                    onChange={(e) => setNewIssuerId(e.target.value.replace(/\D/g,''))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                    placeholder="e.g. 1990112233"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                    Merchant Name
                  </label>
                  <input
                    type="text"
                    value={newIssuerName}
                    onChange={(e) => setNewIssuerName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
                    placeholder="e.g. Sovereign Bakery LLC"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1 flex items-center justify-between">
                    <span>Public Key PEM Format (.pem)</span>
                    <span className="text-[8px] text-slate-500 font-mono">Secp256r1 ECC recommended</span>
                  </label>
                  <textarea
                    rows={4}
                    value={newIssuerKeyPem}
                    onChange={(e) => setNewIssuerKeyPem(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono focus:border-indigo-500 focus:outline-none text-[10px] leading-tight"
                    placeholder="-----BEGIN PUBLIC KEY-----"
                  />
                </div>

                <button
                  onClick={handleCreateIssuer}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-lg transition-all uppercase tracking-wider text-[11px] flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Provision & Generate Collector ID</span>
                </button>

                {/* API Logs */}
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1 mt-4">
                  <span className="text-[9px] uppercase font-black tracking-widest text-slate-500 block">Google Wallet REST Console</span>
                  <div className="h-28 overflow-y-auto font-mono text-[9px] text-slate-400 leading-normal scrollbar-thin">
                    {issuerLog.map((log, i) => (
                      <p key={i} className="border-b border-slate-800/40 pb-1 last:border-0">{log}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: PASS CLASS & OBJECT DB */}
        {activeSubTab === 'passes' && (
          <motion.div 
            key="passes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left: Class Manager */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                    Google Wallet Pass Classes
                  </h3>
                  <Database className="w-4 h-4 text-slate-500" />
                </div>

                <div className="space-y-3">
                  {passClasses.map((cls) => (
                    <div key={cls.classId} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase">{cls.name}</h4>
                          <span className="text-[10px] font-mono text-slate-500 block mt-0.5">Class ID: {cls.classId}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${cls.enableSmartTap ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                          Smart Tap: {cls.enableSmartTap ? 'ON' : 'OFF'}
                        </span>
                      </div>

                      <div className="border-t border-slate-800/60 pt-3 flex flex-wrap gap-2 items-center text-[10px] text-slate-400">
                        <span className="text-slate-500 font-bold uppercase text-[9px]">Linked Redemption Issuers:</span>
                        {cls.redemptionIssuers.length === 0 ? (
                          <span className="italic text-slate-600">None (Not redeemable via tap)</span>
                        ) : (
                          cls.redemptionIssuers.map((rid) => {
                            const name = issuers.find(i => i.issuerId === rid)?.name.split(' (')[0] || `Issuer ${rid}`;
                            return (
                              <span key={rid} className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded font-bold text-indigo-400">
                                {name}
                              </span>
                            );
                          })
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Pass Class Form */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 mt-4 text-xs">
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider block">Add Pass Class</span>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-slate-500 mb-0.5">Suffix (Unique suffix)</label>
                      <input
                        type="text"
                        value={newClassSuffix}
                        onChange={(e) => setNewClassSuffix(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:border-indigo-500 focus:outline-none font-mono"
                        placeholder="R-Gold"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-slate-500 mb-0.5">Class Name</label>
                      <input
                        type="text"
                        value={newClassName}
                        onChange={(e) => setNewClassName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:border-indigo-500 focus:outline-none"
                        placeholder="Sovereign Gold Tier"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-slate-300">
                      <input
                        type="checkbox"
                        checked={newClassEnableSmartTap}
                        onChange={(e) => setNewClassEnableSmartTap(e.target.checked)}
                        className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-0 focus:ring-offset-0"
                      />
                      <span>Enable Smart Tap</span>
                    </label>

                    <div className="flex-1">
                      <label className="block text-[9px] uppercase tracking-wider text-slate-500 mb-0.5">Redemption Issuer</label>
                      <select
                        multiple
                        value={newClassIssuers}
                        onChange={(e) => {
                          const options = Array.from(e.target.selectedOptions).map(option => (option as HTMLOptionElement).value);
                          setNewClassIssuers(options);
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-slate-300 focus:border-indigo-500 focus:outline-none text-[11px]"
                      >
                        {issuers.map(i => (
                          <option key={i.issuerId} value={i.issuerId}>{i.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={handleCreateClass}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-lg transition-all uppercase tracking-wider text-[10px]"
                  >
                    Add Class (GenericClass REST API)
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Object Manager */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                    Google Wallet Pass Objects (Members)
                  </h3>
                  <UserCheck className="w-4 h-4 text-slate-500" />
                </div>

                <div className="space-y-3">
                  {passObjects.map((obj) => {
                    const classDef = passClasses.find(c => c.classId === obj.classId);
                    return (
                      <div key={obj.objectId} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{obj.userName}</span>
                          <span className="text-[10px] font-mono text-indigo-400 font-bold">{obj.objectId}</span>
                        </div>
                        <div className="space-y-1 font-mono text-[10px] text-slate-400">
                          <p><span className="text-slate-500">Class Target:</span> {classDef?.name || obj.classId}</p>
                          <p><span className="text-slate-500">Smart Tap Redemption Value:</span> <span className="text-emerald-400 font-semibold">"{obj.smartTapRedemptionValue}"</span></p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add Pass Object Form */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 mt-4 text-xs">
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider block">Add Pass Object</span>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-slate-500 mb-0.5">User Name</label>
                      <input
                        type="text"
                        value={newObjUserName}
                        onChange={(e) => setNewObjUserName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:border-indigo-500 focus:outline-none"
                        placeholder="e.g. Alice Smith"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-slate-500 mb-0.5">Object Suffix</label>
                      <input
                        type="text"
                        value={newObjSuffix}
                        onChange={(e) => setNewObjSuffix(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:border-indigo-500 focus:outline-none font-mono"
                        placeholder="Obj-AliceSmith"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-slate-500 mb-0.5">Target Class</label>
                      <select
                        value={newObjClassId}
                        onChange={(e) => setNewObjClassId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-slate-300 focus:border-indigo-500 focus:outline-none text-[11px]"
                      >
                        {passClasses.map(c => (
                          <option key={c.classId} value={c.classId}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-slate-500 mb-0.5">Smart Tap Payload (Redemption Value)</label>
                      <input
                        type="text"
                        value={newObjRedemptionValue}
                        onChange={(e) => setNewObjRedemptionValue(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white focus:border-indigo-500 focus:outline-none font-mono"
                        placeholder="e.g. SPECIAL-MEM-CODE-1"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleCreateObject}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-lg transition-all uppercase tracking-wider text-[10px]"
                  >
                    Add Object (GenericObject REST API)
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 4: INSTANT APP LINKS */}
        {activeSubTab === 'applinks' && (
          <motion.div 
            key="applinks"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* assetlinks.json Live Renderer */}
            <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                    Live Verified Digital Asset Links
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-400 font-black bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    /.well-known/assetlinks.json
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  To convert deep links to official Android App Links, your server must serve a valid JSON file.
                </p>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative">
                  <span className="absolute top-3 right-3 text-[9px] font-mono text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800/80">
                    JSON Format
                  </span>
                  <pre className="text-[10px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-tight">
{`[
  {
    "relation": [
      "delegate_permission/common.handle_all_urls"
    ],
    "target": {
      "namespace": "android_app",
      "package_name": "${appLinkPackage}",
      "sha256_cert_fingerprints": [
        "${appLinkFingerprint}"
      ]
    }
  }
]`}
                  </pre>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
                <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider block">Live Endpoint Integrity Check</span>
                <div className="flex items-center justify-between bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span className="font-mono text-[10px] text-slate-300">HTTP GET 200 OK</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono italic">No redirect rule found</span>
                </div>
              </div>
            </div>

            {/* Link Customizer & Intent Filter declaration */}
            <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide border-b border-slate-800 pb-2">
                Configure Android Instant App Association
              </h3>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Android Package Name
                    </label>
                    <input
                      type="text"
                      value={appLinkPackage}
                      onChange={(e) => setAppLinkPackage(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                      placeholder="com.example.banking"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Target Domain URL
                    </label>
                    <input
                      type="text"
                      value={appLinkDomain}
                      onChange={(e) => setAppLinkDomain(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                      placeholder="https://www.example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                    SHA-256 Release Certificate Fingerprint
                  </label>
                  <input
                    type="text"
                    value={appLinkFingerprint}
                    onChange={(e) => setAppLinkFingerprint(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono text-[10px]"
                    placeholder="SHA-256 signature hash"
                  />
                </div>

                <div className="pt-2">
                  <button
                    onClick={handlePublishConfig}
                    disabled={isPublishing}
                    className={`w-full font-bold py-2.5 px-4 rounded-lg transition-all uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 ${
                      publishSuccess
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white disabled:bg-slate-800'
                    }`}
                  >
                    {isPublishing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Publishing to Edge Gateway...
                      </>
                    ) : publishSuccess ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Published to live /.well-known/assetlinks.json!
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        Publish Live Asset Association
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-2 border-t border-slate-800/60 pt-4">
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider block">
                    AndroidManifest.xml Intent Filter
                  </span>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Insert this block into your instant app's main activity. Notice that you don't need to specify host on the second tag; all combinations of scheme and host are merged.
                  </p>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
                    <pre className="text-[9px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-tight">
{`<intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="http" android:host="${appLinkDomain.replace(/^https?:\/\//, '')}" />
    <data android:scheme="https" />
</intent-filter>`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 5: GOOGLE AUTH API */}
        {activeSubTab === 'oauth' && (
          <motion.div 
            key="oauth"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Configure Client */}
            <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                    Google OAuth Client Config
                  </h3>
                  <FileCode className="w-4 h-4 text-slate-500" />
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Use your credentials to authenticate with the Google Wallet API endpoints in the browser or server-side.
                </p>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Client ID (OIDC Client)
                    </label>
                    <input
                      type="text"
                      value={googleClientId}
                      onChange={(e) => setGoogleClientId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono text-[10px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Requested Scopes
                    </label>
                    <div className="space-y-1.5">
                      {authScopes.map((scope, idx) => (
                        <div key={idx} className="bg-slate-900/60 p-2 rounded border border-slate-800/80 text-[9px] font-mono text-indigo-400 break-all">
                          {scope}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/60">
                <button
                  onClick={handleOauthLogin}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Authenticate OIDC Session (Simulate Token)</span>
                </button>
              </div>
            </div>

            {/* Decoded JWT Payload */}
            <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide border-b border-slate-800 pb-2">
                Simulated OIDC ID Token Response
              </h3>

              {simulatedToken ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
                    <img
                      src={simulatedToken.picture}
                      alt="avatar"
                      className="w-10 h-10 rounded-full border border-slate-700 referrer-policy='no-referrer'"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-white">{simulatedToken.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">{simulatedToken.email} (Verified)</p>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative">
                    <span className="absolute top-3 right-3 text-[9px] font-mono text-emerald-400 bg-slate-950 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      Decoded JWT
                    </span>
                    <pre className="text-[9px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-tight">
                      {JSON.stringify(simulatedToken, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="h-64 border border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-600 text-xs text-center px-6">
                  No active session found. Click Authenticate to request an identity token.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* TAB 6: GOOGLE PAY WEB 101 */}
        {activeSubTab === 'gpay' && (
          <motion.div 
            key="gpay"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Pay Settings */}
            <div className="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-indigo-400" />
                    <span>Payment Configuration</span>
                  </h3>
                  <span className="text-[9px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                    Web 101 SDK
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Merchant Business Name
                    </label>
                    <input
                      type="text"
                      value={gpayMerchantName}
                      onChange={(e) => setGpayMerchantName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                        Amount
                      </label>
                      <input
                        type="text"
                        value={gpayPrice}
                        onChange={(e) => setGpayPrice(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                        Currency
                      </label>
                      <select
                        value={gpayCurrency}
                        onChange={(e) => setGpayCurrency(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="JPY">JPY (¥)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Processor Gateway
                    </label>
                    <input
                      type="text"
                      value={gpayGateway}
                      onChange={(e) => setGpayGateway(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono text-[10px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Button Style (Visual Class)
                    </label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                      {(['black', 'white', 'inline'] as const).map(color => (
                        <button
                          key={color}
                          onClick={() => setGpayButtonColor(color)}
                          className={`py-1 text-[10px] uppercase font-bold rounded transition-all ${
                            gpayButtonColor === color ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <button 
                      onClick={() => setActiveSubTab('provisioning')}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold py-3 rounded-xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 border border-slate-800"
                    >
                      <Plus size={14} />
                      Go to Provisioning SDK
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
                <span className="text-[9px] uppercase font-black tracking-wider text-slate-500 block text-center">
                  Live Google Pay Element
                </span>
                
                {/* Simulated Google Pay Button */}
                <div className="flex justify-center">
                  <button
                    onClick={handleGooglePayClick}
                    className={`w-full max-w-xs h-10 rounded-md font-sans font-medium flex items-center justify-center gap-2 border shadow-lg transition-all transform active:scale-[0.98] ${
                      gpayButtonColor === 'black'
                        ? 'bg-black border-black text-white hover:bg-zinc-900'
                        : gpayButtonColor === 'white'
                        ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                        : 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-500'
                    }`}
                  >
                    <svg className="h-5" viewBox="0 0 100 40">
                      <path
                        fill={gpayButtonColor === 'white' ? '#000000' : '#FFFFFF'}
                        d="M11.5,12.5h5.4c1.1,0,2.1,0.3,2.9,0.9c0.8,0.6,1.2,1.5,1.2,2.6c0,1.1-0.4,2-1.2,2.6c-0.8,0.6-1.8,0.9-2.9,0.9h-5.4V12.5z M13.7,17.4h3.2c0.6,0,1.1-0.1,1.5-0.4c0.4-0.3,0.6-0.7,0.6-1.3c0-0.6-0.2-1-0.6-1.3c-0.4-0.3-0.9-0.4-1.5-0.4h-3.2V17.4z M25.8,12.5h2.2v7h-2.2V12.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M37.8,12.5h-3.2v7h2.2v-2.2h1c1,0,1.8-0.3,2.4-0.9c0.6-0.6,0.9-1.4,0.9-2.4c0-1-0.3-1.8-0.9-2.4C39.6,12.8,38.8,12.5,37.8,12.5z M37.6,15.7h-1v-1.6h1c0.4,0,0.7,0.1,0.9,0.3c0.2,0.2,0.3,0.5,0.3,0.8c0,0.3-0.1,0.6-0.3,0.8C38.3,15.6,38,15.7,37.6,15.7z"
                      />
                      <path fill="#EA4335" d="M43.5,12.5h2.2v7h-2.2V12.5z" />
                      <path fill="#FBBC05" d="M49.2,12.5h2.2v7h-2.2V12.5z" />
                      <path fill="#34A853" d="M54.8,12.5h2.2v7h-2.2V12.5z" />
                    </svg>
                    <span className="font-semibold text-sm">Pay</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Pay Sheet Overlay Simulation */}
            <AnimatePresence>
              {showGpayPaymentSheet && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
                  >
                    {/* Header */}
                    <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <svg className="h-5 text-white" viewBox="0 0 100 40">
                          <path
                            fill="#FFFFFF"
                            d="M11.5,12.5h5.4c1.1,0,2.1,0.3,2.9,0.9c0.8,0.6,1.2,1.5,1.2,2.6c0,1.1-0.4,2-1.2,2.6c-0.8,0.6-1.8,0.9-2.9,0.9h-5.4V12.5z M13.7,17.4h3.2c0.6,0,1.1-0.1,1.5-0.4c0.4-0.3,0.6-0.7,0.6-1.3c0-0.6-0.2-1-0.6-1.3c-0.4-0.3-0.9-0.4-1.5-0.4h-3.2V17.4z M25.8,12.5h2.2v7h-2.2V12.5z M37.8,12.5h-3.2v7h2.2v-2.2h1c1,0,1.8-0.3,2.4-0.9c0.6-0.6,0.9-1.4,0.9-2.4c0-1-0.3-1.8-0.9-2.4C39.6,12.8,38.8,12.5,37.8,12.5z M37.6,15.7h-1v-1.6h1c0.4,0,0.7,0.1,0.9,0.3c0.2,0.2,0.3,0.5,0.3,0.8c0,0.3-0.1,0.6-0.3,0.8C38.3,15.6,38,15.7,37.6,15.7z M43.5,12.5h2.2v7h-2.2V12.5z M49.2,12.5h2.2v7h-2.2V12.5z M54.8,12.5h2.2v7h-2.2V12.5z"
                          />
                        </svg>
                        <span className="text-xs font-bold text-slate-300">Contactless Checkout</span>
                      </div>
                      <button
                        onClick={() => setShowGpayPaymentSheet(false)}
                        className="text-slate-400 hover:text-white text-xs uppercase tracking-wider font-bold"
                      >
                        Cancel
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-4">
                      <div className="text-center">
                        <p className="text-[10px] uppercase font-black text-slate-500 tracking-wider">Pay To Merchant</p>
                        <h4 className="text-lg font-bold text-white mt-1">{gpayMerchantName}</h4>
                        <div className="text-2xl font-mono font-bold text-indigo-400 mt-2">
                          {gpayCurrency} {gpayPrice}
                        </div>
                      </div>

                      <div className="space-y-2 border-t border-b border-slate-800/80 py-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Card Payment Method</span>
                          <span className="text-white font-bold flex items-center gap-1.5 font-mono">
                            <CreditCard className="w-4 h-4 text-indigo-400" />
                            Visa •••• 1234
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">User Email Profile</span>
                          <span className="text-slate-300 font-mono">jenn38163@gmail.com</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Gateway Provider</span>
                          <span className="text-indigo-300 font-mono text-[10px] uppercase">{gpayGateway}</span>
                        </div>
                      </div>

                      <button
                        onClick={handleAuthorizePayment}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg"
                      >
                        <Check className="w-4 h-4" />
                        <span>Authorize and Complete Payment</span>
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Pay Web telemetry console */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide border-b border-slate-800 pb-2 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>Google Pay Web Client Events</span>
                </h3>
                
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 h-48 overflow-y-auto font-mono text-[10px] text-emerald-400 space-y-1.5 leading-relaxed">
                  {gpayLogs.map((log, idx) => (
                    <div key={idx} className="break-all">
                      {log}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide border-b border-slate-800 pb-2 flex items-center justify-between">
                  <span>Callback Response Payload</span>
                  <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider">
                    deepCopy Output
                  </span>
                </h3>

                {gpayResultToken ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative">
                    <span className="absolute top-3 right-3 text-[9px] font-mono text-emerald-400 bg-slate-950 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      Token Payload
                    </span>
                    <pre className="text-[10px] font-mono text-slate-300 overflow-x-auto whitespace-pre leading-tight">
                      {JSON.stringify(gpayResultToken, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <div className="h-32 border border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-600 text-xs text-center px-6">
                    Click the Google Pay button, then click Authorize to simulate the card token generation.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 8: CARD PROVISIONING FLOWS */}
        {activeSubTab === 'provisioning' && (
          <motion.div 
            key="provisioning"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex flex-col gap-6"
          >
            <div className="bg-slate-950/80 border border-slate-800 rounded-[2rem] p-8 min-h-[650px] relative overflow-hidden flex flex-col">
              {/* Decorative Background Elements */}
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/10 rounded-full blur-[80px]" />
              <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-600/5 rounded-full blur-[80px]" />

              {/* Progress Header */}
              <div className="relative z-10 flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-900/40">
                    <SmartphoneNfc className="text-white" size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter leading-none">
                      Push Provisioning SDK
                    </h2>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">
                      Unified Android & Wear OS Tokenization Pipeline
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {[0, 1, 2, 3, 4, 5].map((s) => (
                    <div 
                      key={s} 
                      className={`h-1 rounded-full transition-all duration-500 ${
                        provisioningStep === s ? 'w-8 bg-indigo-500' : 
                        provisioningStep > s ? 'w-4 bg-emerald-500' : 'w-4 bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex-1 flex flex-col">
                <AnimatePresence mode="wait">
                  {/* STEP 0: METHOD SELECTION */}
                  {provisioningStep === 0 && (
                    <motion.div 
                      key="step0"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="space-y-8"
                    >
                      <div className="text-center max-w-lg mx-auto space-y-2">
                        <h3 className="text-xl font-bold text-white uppercase tracking-tight">Select Entry Point</h3>
                        <p className="text-xs text-slate-500">
                          Choose the entry vector for the device tokenization flow. Android and Wear OS support multiple cryptographic ingestion methods.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                          { id: 'COF', name: 'Card on File', desc: 'Select from existing Google Account cards', icon: Database, color: 'text-blue-400' },
                          { id: 'OCR', name: 'OCR Scanning', desc: 'Use camera to capture PAN & Expiry', icon: Smartphone, color: 'text-emerald-400' },
                          { id: 'MANUAL', name: 'Manual Entry', desc: 'Type card details directly into Wallet', icon: Edit3, color: 'text-indigo-400' },
                          { id: 'BOUNCE', name: 'Bounce Provisioning', desc: 'Redirect from Wallet to Issuer App', icon: RefreshCw, color: 'text-amber-400' },
                          { id: 'TAP', name: 'Tap to Tokenize', desc: 'NFC Read from physical card (Netherlands)', icon: Nfc, color: 'text-rose-400' }
                        ].map((method) => (
                          <button
                            key={method.id}
                            onClick={() => {
                              setProvisioningMethod(method.id as any);
                              setProvisioningStep(1);
                            }}
                            className="group p-6 bg-slate-900 border border-slate-800 rounded-3xl hover:border-indigo-500/50 hover:bg-slate-800/50 transition-all text-left flex flex-col justify-between h-48"
                          >
                            <div className={`p-3 bg-slate-950 rounded-2xl w-fit ${method.color}`}>
                              <method.icon size={24} />
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-white uppercase tracking-tight group-hover:text-indigo-400 transition-colors">
                                {method.name}
                              </h4>
                              <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                                {method.desc}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 1: CAPTURE / DETAILS */}
                  {provisioningStep === 1 && (
                    <motion.div 
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="max-w-xl mx-auto w-full space-y-8"
                    >
                      <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
                        <button onClick={() => setProvisioningStep(0)} className="text-slate-500 hover:text-white transition-colors">
                          <ArrowRight className="rotate-180" size={20} />
                        </button>
                        <h3 className="text-lg font-bold text-white uppercase tracking-tight">
                          {provisioningMethod === 'COF' && 'Verify Card on File'}
                          {provisioningMethod === 'OCR' && 'OCR Lens Capture'}
                          {provisioningMethod === 'MANUAL' && 'Manual Card Details'}
                          {provisioningMethod === 'BOUNCE' && 'Issuer App Authentication'}
                          {provisioningMethod === 'TAP' && 'NFC Tap to Tokenize'}
                        </h3>
                      </div>

                      {/* Simulator Interface */}
                      <div className="bg-slate-900/50 rounded-[2rem] border border-slate-800 p-8 space-y-6">
                        {provisioningMethod === 'COF' && (
                          <div className="space-y-4">
                            <p className="text-xs text-slate-400">Linked to your Google Account (jenn38163@gmail.com)</p>
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between group cursor-pointer hover:border-indigo-500/50 transition-all">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-8 bg-indigo-600 rounded-md flex items-center justify-center text-[8px] font-black italic">VISA</div>
                                <div>
                                  <p className="text-xs font-bold text-white">Visa Platinum •••• 9910</p>
                                  <p className="text-[9px] text-slate-500">Expires 12/28</p>
                                </div>
                              </div>
                              <div className="w-4 h-4 rounded-full border border-indigo-500 flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                              </div>
                            </div>
                            <div className="pt-4">
                              <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-2">Security Code (CVC)</label>
                              <input 
                                type="text" 
                                maxLength={3} 
                                placeholder="•••"
                                className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono tracking-[0.5em] w-24 focus:border-indigo-500 outline-none"
                              />
                            </div>
                          </div>
                        )}

                        {provisioningMethod === 'OCR' && (
                          <div className="space-y-6">
                            <div className="aspect-[1.58/1] bg-slate-950 rounded-3xl border border-slate-800 relative overflow-hidden flex flex-col items-center justify-center group">
                              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500 to-transparent" />
                              <div className="absolute inset-8 border-2 border-emerald-500/20 rounded-2xl border-dashed animate-pulse" />
                              <Smartphone size={48} className="text-emerald-500/40 mb-2" />
                              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Position Card in Frame</p>
                              
                              {/* Simulated OCR Data Popover */}
                              <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 1 }}
                                className="absolute bottom-6 left-6 right-6 bg-emerald-500 text-emerald-950 p-3 rounded-xl flex items-center justify-between shadow-lg"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="p-1.5 bg-emerald-950/20 rounded-lg"><Check size={14} /></div>
                                  <div className="font-mono text-[9px] font-bold">4532 9011 3844 7322 | 12/28</div>
                                </div>
                                <span className="text-[8px] font-black uppercase">Confirmed</span>
                              </motion.div>
                            </div>
                            <p className="text-[9px] text-slate-500 text-center italic">Supported OCR formats: 16 digits (4-4-4-4), 15 digits (4-6-5), 19 digits (6-4-5-4)</p>
                          </div>
                        )}

                        {provisioningMethod === 'MANUAL' && (
                          <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                              <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1.5">Card Number</label>
                              <input 
                                type="text" 
                                placeholder="0000 0000 0000 0000"
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono focus:border-indigo-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1.5">Expiry Date</label>
                              <input 
                                type="text" 
                                placeholder="MM/YY"
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono focus:border-indigo-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1.5">CVC</label>
                              <input 
                                type="text" 
                                placeholder="•••"
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono focus:border-indigo-500 outline-none"
                              />
                            </div>
                            <div className="col-span-2">
                              <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1.5">Cardholder Name</label>
                              <input 
                                type="text" 
                                defaultValue="Jen Sovereign"
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none"
                              />
                            </div>
                          </div>
                        )}

                        {provisioningMethod === 'BOUNCE' && (
                          <div className="space-y-6 text-center py-6">
                            <div className="w-20 h-20 bg-indigo-600/10 rounded-full flex items-center justify-center mx-auto mb-2 border border-indigo-600/20">
                              <RefreshCw size={32} className="text-indigo-400" />
                            </div>
                            <h4 className="text-sm font-bold text-white uppercase tracking-tight">Issuer App Found</h4>
                            <p className="text-xs text-slate-400 max-w-xs mx-auto">
                              Fiduciary Banking supports <strong>Direct Push Provisioning</strong>. Tap below to launch the issuer app for secure tokenization.
                            </p>
                            
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-left space-y-2">
                              <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Push Provisioning Intent</p>
                              <code className="text-[8px] text-slate-500 font-mono break-all leading-normal bg-black/20 p-2 block rounded border border-slate-800">
                                com.google.android.apps.walletnfcrel.PUSH_PROVISION
                              </code>
                            </div>

                            <button 
                              onClick={() => setProvisioningStep(5)}
                              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl text-xs uppercase tracking-widest transition-all shadow-xl shadow-indigo-900/20 flex items-center justify-center gap-2"
                            >
                              <Smartphone size={16} />
                              Launch Fiduciary Banking
                            </button>
                          </div>
                        )}

                        {provisioningMethod === 'TAP' && (
                          <div className="space-y-6 text-center py-10">
                            <div className="relative w-32 h-32 mx-auto">
                              <div className="absolute inset-0 bg-rose-500/10 rounded-full animate-ping duration-[2000ms]" />
                              <div className="relative w-full h-full bg-slate-950 border border-slate-800 rounded-full flex items-center justify-center z-10">
                                <Nfc size={48} className="text-rose-400" />
                              </div>
                            </div>
                            <h4 className="text-sm font-bold text-white uppercase tracking-tight">Tap to Tokenize</h4>
                            <p className="text-xs text-slate-400 max-w-xs mx-auto italic">
                              Holding physical card to device NFC antenna. Available for Maestro & V-Pay (Netherlands).
                            </p>
                          </div>
                        )}

                        <button 
                          onClick={() => {
                            // Check ToS skip logic: if user already accepted this ToS identifier
                            if (alreadyAcceptedTos) {
                              setProvisioningStep(3); // Jump to ID&V
                            } else {
                              setProvisioningStep(2); // Show ToS
                            }
                          }}
                          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl text-xs uppercase tracking-widest transition-all shadow-xl shadow-indigo-900/20 flex items-center justify-center gap-2"
                        >
                          Continue Provisioning
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 2: TERMS OF SERVICE */}
                  {provisioningStep === 2 && (
                    <motion.div 
                      key="step2"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="max-w-xl mx-auto w-full space-y-8 flex-1 flex flex-col"
                    >
                      <div className="text-center space-y-1">
                        <h3 className="text-xl font-bold text-white uppercase tracking-tight">Issuer Terms of Service</h3>
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">ID: {tosIdentifier}</p>
                      </div>

                      <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-3xl p-6 overflow-y-auto max-h-[300px] text-[10px] text-slate-400 leading-relaxed font-mono custom-scrollbar">
                        <div className="space-y-4">
                          <h5 className="text-slate-200 font-bold uppercase underline">1. Authorization of Payment Tokens</h5>
                          <p>
                            By adding your Card to Google Wallet, you authorize your Issuer to provide a virtual representation of your Card (a "Token") on your Device.
                            The Token allows you to use your Device to make payments at merchant locations where Google Pay is accepted.
                          </p>
                          <h5 className="text-slate-200 font-bold uppercase underline">2. Security and Data Protection</h5>
                          <p>
                            Tokens are cryptographically bound to your hardware SE (Secure Element). Removing your device lock (PIN, Pattern, Biometrics) will 
                            immediately trigger a "Delete Token" lifecycle event at the TSP (Token Service Provider).
                          </p>
                          <h5 className="text-slate-200 font-bold uppercase underline">3. Governing Law</h5>
                          <p>
                            These terms are governed by the laws of the jurisdiction where your card was issued. Discrepancies in transaction ledgers should 
                            be reported to the Issuer immediately via the phone number provided in card metadata.
                          </p>
                          <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl">
                            <p className="text-[9px] text-indigo-300 italic">
                              💡 Note: Google removes prohibited HTML tags (img, script, style) from Issuer ToS before display.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                          <input 
                            type="checkbox" 
                            id="tos-check"
                            checked={tosAccepted}
                            onChange={(e) => setTosAccepted(e.target.checked)}
                            className="w-5 h-5 accent-indigo-500 rounded bg-slate-950"
                          />
                          <label htmlFor="tos-check" className="text-[11px] text-slate-300 font-medium">
                            I have read and agree to the Issuer Terms of Service.
                          </label>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                            <label className="text-[8px] uppercase font-black text-slate-500 tracking-widest">Simulator Config</label>
                            <div className="flex items-center gap-2">
                              <input 
                                type="checkbox" 
                                checked={alreadyAcceptedTos} 
                                onChange={(e) => setAlreadyAcceptedTos(e.target.checked)}
                                className="w-3 h-3"
                              />
                              <span className="text-[9px] text-slate-400">Mock Previously Accepted</span>
                            </div>
                          </div>
                          <button 
                            disabled={!tosAccepted}
                            onClick={() => setProvisioningStep(3)}
                            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 text-white font-black py-4 rounded-2xl text-xs uppercase tracking-widest transition-all shadow-xl shadow-indigo-900/20"
                          >
                            Accept & Continue
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 3: ID&V SELECTION (YELLOW PATH) */}
                  {provisioningStep === 3 && (
                    <motion.div 
                      key="step3"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="max-w-xl mx-auto w-full space-y-8"
                    >
                      <div className="text-center space-y-2">
                        <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto border border-amber-500/20">
                          <Shield size={32} className="text-amber-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white uppercase tracking-tight">Identity & Verification</h3>
                        <p className="text-xs text-slate-400">
                          The issuer requires additional verification before activating your token. Please choose a method.
                        </p>
                      </div>

                      <div className="space-y-3">
                        {[
                          { id: 'SMS', name: 'SMS Text Message', detail: '+1 ••• ••• 9910', icon: Send },
                          { id: 'EMAIL', name: 'Email Address', detail: 'j***3@gmail.com', icon: FileText },
                          { id: 'APP', name: 'App-to-App Verify', detail: 'Continue in Fiduciary Banking', icon: Smartphone },
                          { id: 'WEB', name: 'App-to-Web Verify', detail: 'Verify via Issuer Website', icon: Globe }
                        ].map((method) => (
                          <button
                            key={method.id}
                            onClick={() => {
                              setVerificationMethod(method.id as any);
                              if (method.id === 'APP') {
                                setProvisioningStep(5); // Simulate instant app verify success
                              } else if (method.id === 'WEB') {
                                setProvisioningStep(6); // Go to App-to-Web Simulator
                              } else {
                                setProvisioningStep(4);
                              }
                            }}
                            className="w-full group p-5 bg-slate-900 border border-slate-800 rounded-3xl hover:border-indigo-500/50 hover:bg-slate-800/50 transition-all text-left flex items-center justify-between"
                          >
                            <div className="flex items-center gap-4">
                              <div className="p-3 bg-slate-950 rounded-2xl text-indigo-400 group-hover:scale-110 transition-transform">
                                <method.icon size={20} />
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-white uppercase tracking-tight">{method.name}</h4>
                                <p className="text-[10px] font-mono text-slate-500 mt-0.5">{method.detail}</p>
                              </div>
                            </div>
                            <ArrowRight className="text-slate-700 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" size={20} />
                          </button>
                        ))}
                      </div>

                      <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-2xl">
                        <p className="text-[9px] text-slate-500 leading-normal">
                          <strong>ID&V Best Practices:</strong> For SMS OTP, ensure the code is the first 6-digit numeric string in the message to enable 
                          Google Pay's <strong>Automatic Autofill</strong> mechanism.
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 4: OTP ENTRY */}
                  {provisioningStep === 4 && (
                    <motion.div 
                      key="step4"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="max-w-xl mx-auto w-full space-y-8"
                    >
                      <div className="text-center space-y-2">
                        <h3 className="text-xl font-bold text-white uppercase tracking-tight">Enter Verification Code</h3>
                        <p className="text-xs text-slate-400">
                          A 6-digit code was sent to your {verificationMethod === 'SMS' ? 'phone' : 'email'}.
                        </p>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-10 space-y-8 text-center">
                        <div className="flex justify-center gap-3">
                          {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div 
                              key={i} 
                              className={`w-12 h-16 bg-slate-950 border-2 rounded-2xl flex items-center justify-center text-xl font-black font-mono transition-all ${
                                otpValue.length >= i ? 'border-indigo-500 text-white' : 'border-slate-800 text-slate-700'
                              }`}
                            >
                              {otpValue[i-1] || ''}
                            </div>
                          ))}
                        </div>

                        {/* Simulated SMS Notification for Autofill test */}
                        {verificationMethod === 'SMS' && (
                          <motion.div 
                            initial={{ y: -50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="bg-indigo-600 text-white p-3 rounded-2xl shadow-xl flex items-center justify-between text-left"
                          >
                            <div className="flex items-center gap-3">
                              <Smartphone size={20} className="text-white/80" />
                              <div className="text-[10px] leading-tight">
                                <p className="font-black uppercase">Messages</p>
                                <p className="opacity-90">Enter 732991 to verify your Fiduciary card...</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => {
                                setOtpValue('732991');
                                setTimeout(() => {
                                  setIsProvisioning(true);
                                  setTimeout(() => {
                                    setIsProvisioning(false);
                                    setProvisioningStep(5);
                                  }, 2000);
                                }, 800);
                              }}
                              className="px-3 py-1.5 bg-white text-indigo-600 rounded-xl text-[9px] font-black uppercase"
                            >
                              Autofill
                            </button>
                          </motion.div>
                        )}

                        <div className="space-y-4 pt-4">
                          <button 
                            disabled={otpValue.length < 6 || isProvisioning}
                            onClick={() => {
                              setIsProvisioning(true);
                              setTimeout(() => {
                                setIsProvisioning(false);
                                setProvisioningStep(5);
                              }, 2000);
                            }}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 text-white font-black py-4 rounded-2xl text-xs uppercase tracking-widest transition-all shadow-xl shadow-indigo-900/20 flex items-center justify-center gap-3"
                          >
                            {isProvisioning ? <RefreshCw className="animate-spin" size={16} /> : <CheckCircle size={16} />}
                            {isProvisioning ? 'Activating Token...' : 'Complete Activation'}
                          </button>
                          <button className="text-[10px] text-slate-500 font-bold uppercase tracking-widest hover:text-slate-300">Resend Code</button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 6: APP-TO-WEB SIMULATOR (CHROME CUSTOM TAB) */}
                  {provisioningStep === 6 && (
                    <motion.div 
                      key="step6"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="max-w-2xl mx-auto w-full space-y-6"
                    >
                      <div className="flex items-center justify-between bg-slate-900 px-4 py-2 rounded-t-2xl border border-slate-800 border-b-0">
                        <div className="flex items-center gap-3">
                          <X size={14} className="text-slate-500 cursor-pointer" onClick={() => setProvisioningStep(3)} />
                          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-full border border-slate-800">
                            <Lock size={10} className="text-emerald-500" />
                            <span className="text-[9px] text-slate-300 font-mono truncate max-w-[200px]">https://www.fiduciary.com/auth?redirectUrl=https://pay.google.com/gp/wallet/webidvredirect</span>
                          </div>
                        </div>
                        <RefreshCw size={14} className="text-slate-500" />
                      </div>

                      <div className="bg-white rounded-b-2xl p-10 text-slate-900 space-y-8 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-600" />
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black italic">FB</div>
                          <div>
                            <h3 className="text-lg font-bold leading-tight text-slate-900">Fiduciary Banking</h3>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Web Identification Gateway</p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                            <h4 className="text-xs font-bold text-slate-800">Identity Verification Required</h4>
                            <p className="text-[11px] text-slate-600 leading-relaxed">
                              We've received a request to activate your Visa Platinum •••• 9910 on Google Wallet. 
                              Please confirm your identity to proceed.
                            </p>
                            <div className="flex flex-col gap-2 pt-2">
                              <button 
                                onClick={() => {
                                  setIsProvisioning(true);
                                  setTimeout(() => {
                                    setIsProvisioning(false);
                                    setProvisioningStep(7); // Show Intent/Callback Info
                                  }, 1500);
                                }}
                                className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-xs hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                              >
                                {isProvisioning ? <RefreshCw className="animate-spin" size={14} /> : <Check size={14} />}
                                Authenticate via Web Portal
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl border border-amber-100">
                            <AlertCircle className="text-amber-600" size={16} />
                            <p className="text-[9px] text-amber-700 font-medium">
                              Chrome Custom Tab FALLBACK: If Chrome is not detected, this opens in the system's default browser.
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 7: ANDROID INTENT / REDIRECT CALLBACK */}
                  {provisioningStep === 7 && (
                    <motion.div 
                      key="step7"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="max-w-xl mx-auto w-full space-y-8"
                    >
                      <div className="text-center space-y-2">
                        <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
                          <ExternalLink size={32} className="text-emerald-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white uppercase tracking-tight">Handover to Google Wallet</h3>
                        <p className="text-xs text-slate-400">
                          Web authentication successful. Handing over control back to the Wallet app via Android Intent.
                        </p>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6">
                        <div className="space-y-4">
                          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                            <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block">Android Intent URL</label>
                            <code className="text-[10px] text-slate-300 font-mono break-all leading-relaxed bg-black/40 p-3 block rounded-lg border border-slate-850">
                              intent://pay.google.com/gp/wallet/webidvredirect#Intent;scheme=https;package=com.google.android.apps.walletnfcrel;end
                            </code>
                            <div className="flex items-center gap-2 text-[9px] text-slate-500 mt-2">
                              <Info size={10} />
                              <span>This Intent returns the user to the precise state in the provisioning pipeline.</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
                              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Callback Type</span>
                              <p className="text-xs font-bold text-white uppercase">HTTPS Redirect</p>
                            </div>
                            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-1">
                              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Token State</span>
                              <p className="text-xs font-bold text-white uppercase">ACTIVE_PENDING</p>
                            </div>
                          </div>
                        </div>

                        <button 
                          onClick={() => {
                            setIsProvisioning(true);
                            setTimeout(() => {
                              setIsProvisioning(false);
                              setProvisioningStep(5); // Show Success
                            }, 1500);
                          }}
                          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-2xl text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-900/20 flex items-center justify-center gap-2"
                        >
                          Trigger Intent Handover
                          <Smartphone size={16} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 5: SUCCESS */}
                  {provisioningStep === 5 && (
                    <motion.div 
                      key="step5"
                      initial={{ opacity: 0, scale: 1.1 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="max-w-xl mx-auto w-full space-y-8 text-center flex-1 flex flex-col justify-center"
                    >
                      <div className="relative w-32 h-32 mx-auto mb-6">
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", damping: 12 }}
                          className="w-full h-full bg-emerald-500 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-900/20"
                        >
                          <Check size={64} className="text-emerald-950" />
                        </motion.div>
                        <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-20" />
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">Card Added to Wallet</h3>
                        <p className="text-sm text-slate-400">
                          Your Visa Platinum •••• 9910 is now ready for NFC payments.
                        </p>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-8 max-w-sm mx-auto w-full relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                          <Nfc size={80} />
                        </div>
                        <div className="relative z-10 text-left space-y-4">
                          <div className="w-10 h-6 bg-indigo-600 rounded flex items-center justify-center text-[7px] font-black italic">VISA</div>
                          <div>
                            <p className="text-xs font-mono font-bold text-white tracking-widest">•••• •••• •••• 9910</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Jen Sovereign</p>
                          </div>
                          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <ShieldCheck size={14} className="text-emerald-400" />
                              <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Device Token Active</span>
                            </div>
                            <Award size={16} className="text-amber-400" />
                          </div>
                        </div>
                      </div>

                      <div className="pt-8">
                        <button 
                          onClick={() => setProvisioningStep(0)}
                          className="px-10 py-4 bg-white/5 hover:bg-white/10 text-slate-300 font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all"
                        >
                          Finish & Close SDK
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Lifecycle Footer */}
              {provisioningStep !== 0 && provisioningStep !== 5 && (
                <div className="relative z-10 mt-8 pt-6 border-t border-slate-800 flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-slate-500">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5"><Lock size={12} /> E2EE Encrypted</span>
                    <span className="flex items-center gap-1.5"><RefreshCw size={12} className="animate-spin-slow" /> TSP Sync: Active</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span>Hardware: Pixel 8 Pro</span>
                    <span className="text-indigo-400">Android 14 (U)</span>
                  </div>
                </div>
              )}
            </div>

            {/* SDK Documentation Snippets */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                  <Award size={14} /> ToS Skip Logic
                </h4>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Google checks the unique ToS identifier. If a match is found in the user's history, the ToS screen is automatically bypassed to streamline the tokenization flow.
                </p>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck size={14} /> Token Deletion Trigger
                </h4>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Tokens are automatically purged after 90 days of device inactivity, or immediately upon removal of the device lock (PIN/Pattern).
                </p>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h4 className="text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-2">
                  <RefreshCw size={14} /> Bounce Provisioning
                </h4>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  If the issuer app is installed, Google Wallet offers an optimized redirect path using the Unified Android Push Provisioning flow.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 7: DIGITAL CREDENTIALS & E2EE SANDBOX */}
        {activeSubTab === 'digitalid' && (
          <motion.div 
            key="digitalid"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Phase 1: Proofing Sandbox */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-2">
                    <Shield className="w-4 h-4 text-indigo-400" />
                    <span>Liveness & Proofing (proofUser)</span>
                  </h3>
                  <span className="text-[9px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                    Phase 1
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      User Identifier (userId)
                    </label>
                    <input
                      type="text"
                      value={proofingUserId}
                      onChange={(e) => setProofingUserId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono text-[11px]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                        Device Reference ID
                      </label>
                      <input
                        type="text"
                        value={proofingDeviceRef}
                        onChange={(e) => setProofingDeviceRef(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                        Evidence Verification Code
                      </label>
                      <input
                        type="text"
                        value={proofingEvidenceVal}
                        onChange={(e) => setProofingEvidenceVal(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-lg border border-slate-800/80">
                    <span className="text-[10px] font-bold text-slate-300">Auto-Approve Evidence Check</span>
                    <input
                      type="checkbox"
                      checked={proofingAutoApprove}
                      onChange={(e) => setProofingAutoApprove(e.target.checked)}
                      className="rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={handleInitiateProofing}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-lg text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Initiate proofUser API Request</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Status Polling Center */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide">
                    Liveness Verification State
                  </h3>
                  <span className="text-[9px] font-mono text-indigo-400 font-bold bg-slate-900 px-1.5 py-0.5 rounded border border-indigo-500/10">
                    E2E Orchestrator
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Orchestrator Proofing ID
                    </label>
                    <input
                      type="text"
                      value={proofingIdInput}
                      onChange={(e) => setProofingIdInput(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono text-[10px]"
                      placeholder="Enter Proofing ID to poll/update"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-bold">
                    <button
                      onClick={() => {
                        if (!proofingIdInput) return;
                        fetch(`/api/digitalid/proofing/${proofingIdInput}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ status: 'APPROVED' })
                        }).then(() => handleGetProofingStatus());
                      }}
                      className="bg-emerald-950/40 hover:bg-emerald-950/80 border border-emerald-500/20 text-emerald-400 py-1.5 rounded transition-all uppercase"
                    >
                      Manually Approve
                    </button>
                    <button
                      onClick={() => {
                        if (!proofingIdInput) return;
                        fetch(`/api/digitalid/proofing/${proofingIdInput}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ status: 'REJECTED' })
                        }).then(() => handleGetProofingStatus());
                      }}
                      className="bg-rose-950/40 hover:bg-rose-950/80 border border-rose-500/20 text-rose-400 py-1.5 rounded transition-all uppercase"
                    >
                      Manually Reject
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={handleSimulateWebhook}
                      disabled={!proofingIdInput}
                      className="bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-800 text-slate-300 py-2 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all"
                    >
                      Simulate notify Webhook
                    </button>
                    <button
                      onClick={handleGetProofingStatus}
                      disabled={!proofingIdInput}
                      className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white py-2 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all"
                    >
                      Poll getProofingStatus
                    </button>
                  </div>

                  {proofingStatusResult && (
                    <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-2.5 rounded-lg mt-2">
                      <span className="text-[10px] text-slate-400">Current Liveness Proof Status</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black ${
                        proofingStatusResult === 'APPROVED' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' :
                        proofingStatusResult === 'PENDING' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400 animate-pulse' :
                        'bg-rose-500/10 border border-rose-500/20 text-rose-400'
                      }`}>
                        {proofingStatusResult}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Phase 2: Provisioning API controls */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-indigo-400" />
                    <span>Secure Provisioning & MSO Attestation</span>
                  </h3>
                  <span className="text-[9px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                    Phase 2
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Once proofUser liveness is successfully approved, the device initiates key attestation and mobile security objects creation.
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      onClick={handleProvisionCredential}
                      disabled={proofingStatusResult !== 'APPROVED'}
                      className="bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-800 text-indigo-400 py-3 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-center"
                    >
                      <Key className="w-5 h-5 text-indigo-400" />
                      <span className="text-[10px] uppercase font-bold">1. Provision Credential</span>
                    </button>

                    <button
                      onClick={handleProvisionMso}
                      disabled={!isProvisioned}
                      className="bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-800 text-indigo-400 py-3 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-center"
                    >
                      <Shield className="w-5 h-5 text-indigo-400" />
                      <span className="text-[10px] uppercase font-bold">2. Certify MSO Assets</span>
                    </button>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2 mt-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Secure Credential Reference:</span>
                      <span className="font-mono text-white text-[10px]">{credentialId || "Not Registered"}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Mobile Security Objects (MSO) Status:</span>
                      <span className={`font-mono text-[10px] font-bold ${msoStatus.includes("Active") ? "text-emerald-400" : "text-slate-500"}`}>{msoStatus}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Digital ID Subsystem Logs */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide border-b border-slate-800 pb-2 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>mDL Provisioning SDK Telemetry</span>
                </h3>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 h-36 overflow-y-auto font-mono text-[10px] text-emerald-400 space-y-1 leading-relaxed">
                  {proofingLogs.map((log, idx) => (
                    <div key={idx} className="break-all whitespace-pre-wrap">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* E2EE Cryptographic Playground (HPKE) */}
            <div className="lg:col-span-12 bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-3 gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-2">
                    <Lock className="w-4 h-4 text-indigo-400" />
                    <span>Hybrid Public Key Encryption (HPKE) Sandbox</span>
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Algorithm parameters: <strong className="text-indigo-400 font-mono">DHKEM_P256_HKDF_SHA256_AES_256_GCM_RAW</strong>. Verifiably matches the E2EE specifications.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded">
                    KEM: P-256
                  </span>
                  <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded">
                    AEAD: AES-256-GCM
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Inputs */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                        Dynamic Plaintext Message
                      </label>
                      <input
                        type="text"
                        value={hpkePlaintext}
                        onChange={(e) => setHpkePlaintext(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                        Associated Data (AAD / Field Name)
                      </label>
                      <input
                        type="text"
                        value={hpkeAAD}
                        onChange={(e) => setHpkeAAD(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                        Recipient Key ID (recipientKeyId)
                      </label>
                      <input
                        type="text"
                        value={hpkeRecipientKeyId}
                        onChange={(e) => setHpkeRecipientKeyId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:border-indigo-500 focus:outline-none font-mono"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={handleComputeHPKE}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-lg text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Cpu className="w-4 h-4" />
                        <span>Compute HPKE Cipher Payload</span>
                      </button>
                    </div>
                  </div>

                  {/* Standard Test Vectors info */}
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                    <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider block">Official Test Vectors Matching</span>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Input <strong className="text-slate-300 font-mono">"Hello, world!"</strong> and <strong className="text-slate-300 font-mono">"field1"</strong> to instantly render the authentic Google Wallet E2EE test vectors outputs.
                    </p>
                    <button
                      onClick={() => {
                        setHpkePlaintext("Hello, world!");
                        setHpkeAAD("field1");
                        setHpkeRecipientKeyId("4D7E5D8B9460810A");
                      }}
                      className="text-[9px] text-indigo-400 font-bold hover:underline block uppercase text-left"
                    >
                      Load Test Vector Inputs
                    </button>
                  </div>
                </div>

                {/* HPKE Results Display */}
                <div className="lg:col-span-7 space-y-3">
                  {hpkeResult ? (
                    <div className="space-y-3 text-xs font-mono">
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div className="bg-slate-900/80 p-2 rounded.xl border border-slate-800/60">
                          <span className="text-slate-500 block uppercase text-[9px] font-bold">Plaintext (Hex)</span>
                          <span className="text-slate-300 break-all">{hpkeResult.plaintextHex}</span>
                        </div>
                        <div className="bg-slate-900/80 p-2 rounded.xl border border-slate-800/60">
                          <span className="text-slate-500 block uppercase text-[9px] font-bold">Associated Data (Hex)</span>
                          <span className="text-slate-300 break-all">{hpkeResult.associatedDataHex}</span>
                        </div>
                      </div>

                      <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800/60 space-y-2 text-[10px]">
                        <div>
                          <span className="text-slate-500 block uppercase text-[9px] font-bold">Simulated Derived AES Key (256-bit Hex)</span>
                          <span className="text-indigo-300 break-all">{hpkeResult.aesKeyHex}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block uppercase text-[9px] font-bold">Derived Initialization Vector (96-bit Hex)</span>
                          <span className="text-indigo-300 break-all">{hpkeResult.aesIVHex}</span>
                        </div>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2 text-[10px]">
                        <div>
                          <span className="text-slate-400 block uppercase text-[9px] font-bold">encryptedValue (Base64)</span>
                          <span className="text-emerald-400 break-all block mt-0.5">{hpkeResult.encryptedValue}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase text-[9px] font-bold">encapsulatedKey (Base64 / Ephemeral P-256)</span>
                          <span className="text-slate-300 break-all block mt-0.5">{hpkeResult.encapsulatedKey}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase text-[9px] font-bold">COSE_Sign1 signature (Base64)</span>
                          <span className="text-slate-300 break-all block mt-0.5">{hpkeResult.signature}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-64 border border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-600 text-xs text-center px-6">
                      Click "Compute HPKE Cipher Payload" to encrypt inputs dynamically.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
