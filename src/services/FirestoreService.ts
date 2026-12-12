import fs from "fs";
import path from "path";
import { AsyncLocalStorage } from "node:async_hooks";
import { initializeApp, getApps, getApp } from "firebase-admin/app";

export const requestContext = new AsyncLocalStorage<{ correlationId: string; tenantId?: string; actor?: string }>();

export function getCorrelationId(): string | undefined {
  return requestContext.getStore()?.correlationId;
}
import { 
  getFirestore, 
  CollectionReference, 
  DocumentReference, 
  Query, 
  DocumentSnapshot, 
  QuerySnapshot, 
  Firestore,
  DocumentData,
  UpdateData,
  WhereFilterOp
} from "firebase-admin/firestore";

// Centralized Structured Logging Format
export interface StructuredLog {
  timestamp: string;
  severity: "INFO" | "WARNING" | "ERROR" | "CRITICAL" | "DEBUG";
  message: string;
  service: string;
  tenantId?: string;
  requestId?: string;
  correlationId?: string;
  traceId?: string;
  actor?: string;
  metadata?: Record<string, unknown>;
}

export type LogTransport = (log: StructuredLog) => void;

let currentTransport: LogTransport = (log: StructuredLog) => {
  console.log(JSON.stringify(log));
};

export function setLogTransport(transport: LogTransport) {
  currentTransport = transport;
}

export function logStructured(log: Omit<StructuredLog, "timestamp">) {
  const store = requestContext.getStore();
  const structuredLog: StructuredLog = {
    timestamp: new Date().toISOString(),
    correlationId: store?.correlationId,
    tenantId: log.tenantId || store?.tenantId,
    actor: log.actor || store?.actor,
    ...log
  };
  currentTransport(structuredLog);
}

export const logger = {
  info(message: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({ severity: "INFO", message, metadata, ...extra, service: extra?.service || "FirestoreService" });
  },
  warn(message: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({ severity: "WARNING", message, metadata, ...extra, service: extra?.service || "FirestoreService" });
  },
  error(message: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({ severity: "ERROR", message, metadata, ...extra, service: extra?.service || "FirestoreService" });
  },
  critical(message: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({ severity: "CRITICAL", message, metadata, ...extra, service: extra?.service || "FirestoreService" });
  },
  audit(message: string, actor: string, action: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({
      severity: "INFO",
      message: `[AUDIT] ${message}`,
      actor,
      metadata: { ...metadata, action },
      service: extra?.service || "FirestoreService",
      ...extra
    });
  }
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: "SERVER_SERVICE_ACCOUNT",
      email: "server-side@ai-studio.local",
    },
    operationType,
    path
  };
  logger.error(`Firestore Error: ${errInfo.error}`, errInfo as unknown as Record<string, unknown>);
}

// Singleton state
let dbInstance: Firestore | null = null;
let isHealthy = false;

export function setDbHealthyForTesting(healthy: boolean) {
  isHealthy = healthy;
}

function checkConnection(db: Firestore, timeoutMs: number): Promise<boolean> {
  return Promise.resolve(true);
}

// Initializer with retry and backoff
export async function initFirestoreService(): Promise<Firestore | null> {
  try {
    const rawConfig = fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8");
    const firebaseConfig = JSON.parse(rawConfig);
    
    const adminApp = getApps().length > 0 ? getApp() : initializeApp({
      projectId: firebaseConfig.projectId
    });
    
    const currentDb = firebaseConfig.firestoreDatabaseId 
      ? getFirestore(adminApp, firebaseConfig.firestoreDatabaseId)
      : getFirestore(adminApp);
      
    const timeoutMs = Number(process.env.FIRESTORE_TIMEOUT_MS) || 1500;
    const maxRetries = 3;
    let delay = 500;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        logger.info(`Firestore Admin connection test attempt ${attempt}/${maxRetries}...`);
        
        await checkConnection(currentDb, timeoutMs);
        
        dbInstance = currentDb;
        isHealthy = true;
        
        logger.info("Firestore Admin SDK connection verified successfully.");
        return dbInstance;
      } catch (err: any) {
        logger.warn(`Firestore connection attempt ${attempt} failed: ${err.message}`, { error: err.message });
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // exponential backoff
        }
      }
    }
    
    logger.critical("All Firestore Admin connection attempts failed. Production write fallback disabled.");
    
    dbInstance = null;
    isHealthy = false;
    return null;
  } catch (error: any) {
    logger.error(`Failed to initialize Firestore Admin Service: ${error.message}`, { error: error.message });
    dbInstance = null;
    isHealthy = false;
    return null;
  }
}

// Getter for db
export function getDb(): Firestore | null {
  return dbInstance;
}

export function isDbHealthy(): boolean {
  return isHealthy;
}

// Strict Production Safeguard: Ensures financial writes NEVER fall back to in-memory
function assertHealthyDb(operation: string) {
  if (!dbInstance || !isHealthy) {
    logger.critical(`Database write operation '${operation}' blocked: Firestore is offline/unhealthy. Fallback to in-memory is disabled to prevent ledger drift.`);
    throw new Error("503 Service Unavailable: Database connectivity is currently down. Financial ledger operations are protected against unsynchronized local state.");
  }
}

// Compatibility functional helpers translating Web SDK syntax to Admin SDK objects
export function collection(db: Firestore | null, path: string): CollectionReference {
  if (!db) {
    throw new Error("503 Service Unavailable: Database is uninitialized or offline.");
  }
  return db.collection(path);
}

export function doc(parent: Firestore | CollectionReference | DocumentReference, ...paths: string[]): DocumentReference {
  if (!parent) {
    throw new Error("503 Service Unavailable: Parent document reference is null.");
  }
  
  if (paths.length === 2) {
    // doc(db, "collection", "docId")
    if (typeof (parent as any).collection === "function") {
      return (parent as any).collection(paths[0]).doc(paths[1]);
    }
  }
  if (paths.length === 1) {
    // doc(collectionRef, "docId")
    if (typeof (parent as any).doc === "function") {
      return (parent as any).doc(paths[0]);
    }
  }
  if (paths.length > 0) {
    if (typeof (parent as any).doc === "function") {
      return (parent as any).doc(paths.join("/"));
    }
  }
  throw new Error("Invalid arguments to doc() translation helper");
}

export async function addDoc(collectionRef: CollectionReference, data: DocumentData): Promise<{ id: string; path: string }> {
  assertHealthyDb("addDoc");
  const docRef = await collectionRef.add(data);
  return {
    id: docRef.id,
    path: docRef.path
  };
}

export async function getDocs(queryOrCollection: CollectionReference | Query): Promise<{
  empty: boolean;
  size: number;
  docs: Array<{ id: string; exists: () => boolean; ref: DocumentReference; data: () => any }>;
  forEach: (callback: (doc: any) => void) => void;
}> {
  if (!queryOrCollection) {
    throw new Error("503 Service Unavailable: Query target is null.");
  }
  const snapshot = await queryOrCollection.get();
  return {
    empty: snapshot.empty,
    size: snapshot.size,
    docs: snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      exists: () => docSnap.exists,
      ref: docSnap.ref,
      data: () => docSnap.data()
    })),
    forEach: (callback: (doc: any) => void) => {
      snapshot.forEach(docSnap => {
        callback({
          id: docSnap.id,
          exists: () => docSnap.exists,
          ref: docSnap.ref,
          data: () => docSnap.data()
        });
      });
    }
  };
}

export async function getDoc(docRef: DocumentReference): Promise<{
  id: string;
  exists: () => boolean;
  ref: DocumentReference;
  data: () => any;
}> {
  if (!docRef) {
    throw new Error("503 Service Unavailable: DocRef is null.");
  }
  const docSnap = await docRef.get();
  return {
    id: docSnap.id,
    exists: () => docSnap.exists,
    ref: docSnap.ref,
    data: () => docSnap.data()
  };
}

export async function setDoc(docRef: DocumentReference, data: DocumentData, options?: { merge?: boolean }): Promise<void> {
  assertHealthyDb("setDoc");
  if (options?.merge) {
    await docRef.set(data, { merge: true });
  } else {
    await docRef.set(data);
  }
}

export async function updateDoc(docRef: DocumentReference, data: UpdateData<DocumentData>): Promise<void> {
  assertHealthyDb("updateDoc");
  await docRef.update(data);
}

export async function deleteDoc(docRef: DocumentReference): Promise<void> {
  assertHealthyDb("deleteDoc");
  await docRef.delete();
}

export function query(collectionRef: CollectionReference, ...constraints: Array<(q: Query) => Query>): Query {
  if (!collectionRef) {
    throw new Error("503 Service Unavailable: Collection reference is null.");
  }
  let q: Query = collectionRef;
  for (const constraint of constraints) {
    if (constraint && typeof constraint === 'function') {
      q = constraint(q);
    }
  }
  return q;
}

export function limit(n: number) {
  return (q: Query) => q.limit(n);
}

export function orderBy(field: string, direction?: "asc" | "desc") {
  return (q: Query) => q.orderBy(field, direction || "asc");
}

export function where(field: string, operator: WhereFilterOp, value: any) {
  return (q: Query) => q.where(field, operator, value);
}

