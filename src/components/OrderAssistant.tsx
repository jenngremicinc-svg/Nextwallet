import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Send, X, Loader2, Package, User, MapPin, CreditCard, History, Info } from 'lucide-react';
import { Order } from '../types';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  data?: any;
}

export const OrderAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      text: 'Hello! I am your AI Order Assistant. I have the required "order" permissions to help you fetch transactions and manage your order pipeline. How can I assist you today?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/orders/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', text: data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Protocol Error: Could not establish a secure handshake with the Orders API.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTransactions = async () => {
    setIsLoading(true);
    setMessages(prev => [...prev, { role: 'user', text: 'Fetch all transactions' }]);
    try {
      const response = await fetch('/api/orders/fetch-all-transactions');
      const data = await response.json();
      if (data.success && data.orders) {
        const orderSummary = data.orders.map((o: Order) => `• ${o.orderId}: ${o.buyer.name} - $${o.totalCost.toLocaleString()} (${o.status})`).join('\n');
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          text: `Retrieved ${data.orders.length} transactions from the Orders API:\n\n${orderSummary}`,
          data: data.orders
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Failed to fetch transaction ledger.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-4 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-96 h-[500px] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 bg-slate-950 border-b border-slate-800 flex justify-between items-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-emerald-500" />
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/10 rounded-xl">
                  <ShoppingBag size={18} className="text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">AI Order Assistant</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Order Permission Active</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4 custom-scrollbar">
              {messages.map((m, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: m.role === 'user' ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${
                    m.role === 'user' 
                      ? 'bg-indigo-600 text-white font-medium shadow-lg shadow-indigo-600/10' 
                      : 'bg-slate-800 text-slate-200 border border-slate-700 shadow-sm'
                  }`}>
                    <div className="whitespace-pre-wrap">{m.text}</div>
                    
                    {m.role === 'assistant' && i === 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button 
                          onClick={fetchTransactions}
                          className="px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border border-indigo-500/20 flex items-center gap-1.5"
                        >
                          <History size={12} />
                          Fetch Transactions
                        </button>
                        <button 
                          onClick={() => setMessages(prev => [...prev, { role: 'user', text: 'How do I place a new order?' }])}
                          className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border border-emerald-500/20 flex items-center gap-1.5"
                        >
                          <Package size={12} />
                          Order Guidelines
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 p-3 rounded-2xl border border-slate-700">
                    <Loader2 className="animate-spin text-indigo-400" size={16} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 bg-slate-950 border-t border-slate-800">
              <div className="relative flex items-center">
                <input 
                  value={input} 
                  onChange={e => setInput(e.target.value)} 
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl py-3 pl-4 pr-12 text-xs focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600"
                  placeholder="Query Orders API..."
                />
                <button 
                  type="submit" 
                  disabled={isLoading || !input.trim()}
                  className="absolute right-2 p-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-lg transition-all"
                >
                  <Send size={16} />
                </button>
              </div>
              <div className="flex items-center gap-3 mt-3 text-[9px] text-slate-500 uppercase font-black tracking-widest">
                <div className="flex items-center gap-1">
                  <Info size={10} className="text-indigo-400" />
                  ID: orders-v1.0.4
                </div>
                <div className="flex items-center gap-1">
                  <CreditCard size={10} className="text-emerald-400" />
                  PCI-DSS SECURE
                </div>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-2xl relative group ${
          isOpen ? 'bg-slate-800 text-white rotate-90' : 'bg-indigo-600 text-white hover:scale-110 active:scale-95'
        }`}
      >
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-950 rounded-full z-10" />
        {isOpen ? <X size={24} /> : <ShoppingBag size={24} />}
        
        {!isOpen && (
          <div className="absolute right-full mr-4 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-[10px] font-black uppercase text-white tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            Order Assistant
          </div>
        )}
      </button>
    </div>
  );
};
