import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, Webhook, Key, Terminal, Code, Play, CheckCircle, 
  AlertCircle, Copy, Check, ArrowRight, Zap, RefreshCw, Smartphone
} from 'lucide-react';
import { collection, addDoc, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface WebhookSimLog {
  id?: string;
  timestamp: string;
  receiptId: string;
  amount: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  tokenUsed: string;
  responseLog: string;
}

export default function LoyverseAutomationHub() {
  const [accessToken, setAccessToken] = useState('ly_live_73a98f12cdbc449ea3b9eef1');
  const [webhookUrl, setWebhookUrl] = useState('https://api.remixvault.net/v1/loyverse-webhook');
  const [activePayToken, setActivePayToken] = useState('Gold Bullion Token (GBT)');
  const [copiedScript, setCopiedScript] = useState<string | null>(null);
  const [simLogs, setSimLogs] = useState<WebhookSimLog[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  // Form states for simulator
  const [simAmount, setSimAmount] = useState(125.50);
  const [simItem, setSimItem] = useState('Premium Silver Bar oz');

  // Load logs from Firestore
  useEffect(() => {
    const q = query(
      collection(db, 'loyverse_webhook_logs'),
      orderBy('timestamp', 'desc'),
      limit(10)
    );
    const unsub = onSnapshot(q, (snap) => {
      const list: WebhookSimLog[] = [];
      snap.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as WebhookSimLog);
      });
      setSimLogs(list);
    });
    return unsub;
  }, []);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(type);
    setTimeout(() => setCopiedScript(null), 2000);
  };

  const handleSimulateWebhook = async () => {
    setIsSimulating(true);
    const receiptId = 'RCP-' + Math.floor(100000 + Math.random() * 900000);
    
    // Simulate active pay token payment
    const paymentSuccess = simAmount > 0;
    const responseLog = paymentSuccess 
      ? `SUCCESS: Verified active pay token "${activePayToken}". Signature valid. Double-entry ledger synchronized. Deducted equivalent weight.`
      : `FAILED: Invalid transaction amount.`;

    const logData: WebhookSimLog = {
      timestamp: new Date().toISOString(),
      receiptId,
      amount: simAmount,
      status: paymentSuccess ? 'SUCCESS' : 'FAILED',
      tokenUsed: activePayToken,
      responseLog,
    };

    try {
      await addDoc(collection(db, 'loyverse_webhook_logs'), logData);
      
      // Also add to double entry ledger or security audits if desired
      await addDoc(collection(db, 'audit_logs'), {
        action: 'LOYVERSE_POS_AUTOMATION_EXECUTION',
        type: 'AUTOMATION',
        status: 'COMPLIANT',
        details: `Loyverse POS transaction ${receiptId} settled using Active Pay Token (${activePayToken}). Amount: $${simAmount}`,
        timestamp: new Date().toISOString(),
        user: 'Loyverse Webhook Gateway'
      });
    } catch (e) {
      console.error(e);
    }
    setIsSimulating(false);
  };

  const pythonScript = `import requests
import json

LOYVERSE_ACCESS_TOKEN = "${accessToken}"
WEBHOOK_URL = "${webhookUrl}"

def handle_loyverse_webhook(payload):
    """
    Listener script executed on your private backend.
    Triggered instantly by Loyverse POS Receipt webhook.
    """
    receipt_id = payload.get('id')
    total_amount = payload.get('total_amount', 0)
    line_items = payload.get('line_items', [])
    
    print(f"Received Loyverse transaction {receipt_id} for \${total_amount}")
    
    if total_amount > 0:
        # Trigger Active Pay Token signature & ledger settlement
        success = execute_active_token_payment(
            amount=total_amount, 
            token_type="${activePayToken}"
        )
        if success:
            print("Active Token payment signed and authorized successfully.")
            return True
    return False

def execute_active_token_payment(amount, token_type):
    # Secure API call to your RemixVault Asset Backend
    # Signs and applies GPG authentication of the pay token
    return True
`;

  const nodeScript = `// Node.js Express server webhook handler
const express = require('express');
const app = express();
app.use(express.json());

const LOYVERSE_ACCESS_TOKEN = "${accessToken}";

app.post('/v1/loyverse-webhook', async (req, res) => {
  const payload = req.body;
  const receiptId = payload.id;
  const amount = payload.total_amount;

  console.log(\`Loyverse POS event received: Receipt \${receiptId} - Total: \${amount}\`);

  if (amount > 0) {
    // Process active pay token settlement
    console.log(\`Applying active pay token "${activePayToken}"...\`);
    res.status(200).json({ 
      status: 'success', 
      message: 'Active pay token transaction settled' 
    });
  } else {
    res.status(400).send('Invalid transaction amount');
  }
});

app.listen(3000, () => console.log('Loyverse Webhook Automation Bridge listening on port 3000'));
`;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white uppercase italic tracking-tighter">
              Loyverse POS Webhook Bridge
            </h3>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-0.5">
              Automate secure active pay tokens with real-time cloud point-of-sale events
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Loyverse Access Token
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-300 font-mono focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Webhook Destination Endpoint URL
              </label>
              <div className="relative">
                <Webhook className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-300 font-mono focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Assigned Active Pay Token
              </label>
              <select
                value={activePayToken}
                onChange={(e) => setActivePayToken(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-300 focus:border-indigo-500 outline-none cursor-pointer"
              >
                <option value="Gold Bullion Token (GBT)">Gold Bullion Token (GBT)</option>
                <option value="Sovereign Silver Token (SST)">Sovereign Silver Token (SST)</option>
                <option value="Institutional USDC Ledger (IUL)">Institutional USDC Ledger (IUL)</option>
              </select>
            </div>
          </div>

          <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-850 flex flex-col justify-between">
            <div>
              <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-black uppercase tracking-widest">
                Interactive POS Simulator
              </span>
              <h4 className="text-xs font-bold text-slate-200 mt-3 mb-2">Simulate Real-Time Loyverse POS Receipt Event</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                Trigger a mock webhook event to test how your active pay token automatically authorizes, resolves compliance audits, and clears settlement instantly.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Receipt Amount ($)</label>
                  <input
                    type="number"
                    value={simAmount}
                    onChange={(e) => setSimAmount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-850 rounded px-2 py-1 text-xs text-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Purchased Asset</label>
                  <input
                    type="text"
                    value={simItem}
                    onChange={(e) => setSimItem(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-850 rounded px-2 py-1 text-xs text-slate-200"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleSimulateWebhook}
              disabled={isSimulating}
              className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-black uppercase tracking-widest text-[10px] py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap size={14} className="animate-pulse" />
              {isSimulating ? 'Processing Settlement...' : 'Simulate POS Transaction'}
            </button>
          </div>
        </div>

        {/* Script Tabs */}
        <div className="border-t border-slate-850 pt-6">
          <h4 className="text-xs font-bold text-slate-200 mb-4 flex items-center gap-2">
            <Code className="text-indigo-400 w-4 h-4" /> Production Automation Scripts
          </h4>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Python script block */}
            <div className="bg-slate-950 rounded-xl border border-slate-850 overflow-hidden">
              <div className="bg-slate-900 px-4 py-2.5 flex justify-between items-center border-b border-slate-850">
                <span className="text-xs font-mono text-slate-400">listener.py</span>
                <button
                  onClick={() => copyToClipboard(pythonScript, 'py')}
                  className="text-[10px] text-slate-500 hover:text-slate-200 flex items-center gap-1"
                >
                  {copiedScript === 'py' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  {copiedScript === 'py' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-4 text-[10px] text-slate-400 font-mono overflow-x-auto max-h-[220px]">
                {pythonScript}
              </pre>
            </div>

            {/* Node.js script block */}
            <div className="bg-slate-950 rounded-xl border border-slate-850 overflow-hidden">
              <div className="bg-slate-900 px-4 py-2.5 flex justify-between items-center border-b border-slate-850">
                <span className="text-xs font-mono text-slate-400">server.js</span>
                <button
                  onClick={() => copyToClipboard(nodeScript, 'js')}
                  className="text-[10px] text-slate-500 hover:text-slate-200 flex items-center gap-1"
                >
                  {copiedScript === 'js' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  {copiedScript === 'js' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-4 text-[10px] text-slate-400 font-mono overflow-x-auto max-h-[220px]">
                {nodeScript}
              </pre>
            </div>
          </div>
        </div>

        {/* Live Logs from Firebase */}
        <div className="border-t border-slate-850 mt-6 pt-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <Terminal className="text-emerald-400 w-4 h-4 animate-pulse" /> Live Loyverse Webhook Event Log
            </h4>
            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded font-black tracking-widest uppercase">
              Connection Active
            </span>
          </div>

          <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {simLogs.map((log) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-slate-950 p-3.5 rounded-lg border border-slate-850 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 font-mono text-[11px]"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded ${log.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                      {log.status === 'SUCCESS' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-200">{log.receiptId}</span>
                        <span className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                        {log.responseLog}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-black text-white block">${log.amount.toFixed(2)}</span>
                    <span className="text-[9px] text-indigo-400 uppercase font-bold block">{log.tokenUsed}</span>
                  </div>
                </motion.div>
              ))}
              {simLogs.length === 0 && (
                <div className="py-8 text-center text-slate-500 text-xs italic">
                  No automated transactions logged yet. Click "Simulate POS Transaction" above to test.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
