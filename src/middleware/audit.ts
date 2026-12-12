import { v4 as uuidv4 } from "uuid";

export function audit(action: string, actor: string, ticker: string, payload: any = {}) {
  return {
    id: uuidv4(),
    action,
    actor,
    ticker,
    payload,
    timestamp: new Date().toISOString()
  };
}
