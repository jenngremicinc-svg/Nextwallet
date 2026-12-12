
import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  ChevronDown,
  Maximize2,
  Minimize2,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { sprint4Api } from '../lib/api';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const TrustCopilot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeMode, setActiveMode] = useState<'CHAT' | 'DECISIONS'>('CHAT');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I am your Sovereign Trust Copilot. How can I assist you with platform operations, trust administration, or asset management today?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      // In a real app, we would collect relevant page context (e.g., current trust ID, user role)
      const context = {
        page: window.location.pathname,
        timestamp: new Date().toISOString(),
        platformVersion: '2.0.0-sprint3'
      };

      const response = await sprint4Api.aiCopilot(input, context);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Copilot error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error connecting to the intelligence engine. Please try again in a moment.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              height: isMinimized ? '80px' : '600px',
              width: '400px'
            }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white border border-slate-200 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col pointer-events-auto mb-6"
          >
            {/* Header */}
            <div className="bg-slate-900 p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-2">
                    Trust Copilot
                    <span className="px-1.5 py-0.5 bg-indigo-500/20 text-indigo-400 text-[8px] font-black rounded uppercase">v2.1</span>
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Active Intelligence</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                  {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Tabs */}
                <div className="flex bg-slate-900 px-6 pb-2 border-t border-white/5">
                   {['CHAT', 'DECISIONS'].map((mode) => (
                     <button
                        key={mode}
                        onClick={() => setActiveMode(mode as any)}
                        className={`flex-1 py-3 text-[9px] font-black uppercase tracking-widest transition-all border-b-2 ${
                          activeMode === mode ? 'text-indigo-400 border-indigo-400' : 'text-slate-500 border-transparent hover:text-slate-300'
                        }`}
                     >
                        {mode}
                     </button>
                   ))}
                </div>

                {activeMode === 'CHAT' ? (
                  <>
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-slate-50">
                  {messages.map((m) => (
                    <div 
                      key={m.id}
                      className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border shadow-sm ${
                          m.role === 'user' ? 'bg-white text-slate-900 border-slate-100' : 'bg-slate-900 text-white border-slate-800'
                        }`}>
                          {m.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                        </div>
                        <div className={`p-4 rounded-2xl text-[11px] font-medium leading-relaxed shadow-sm ${
                          m.role === 'user' 
                            ? 'bg-indigo-600 text-white' 
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}>
                          {m.content}
                          <div className={`text-[8px] font-bold mt-2 uppercase tracking-widest ${
                            m.role === 'user' ? 'text-indigo-200 text-right' : 'text-slate-400'
                          }`}>
                            {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center border border-slate-800 shadow-sm">
                          <Bot size={14} />
                        </div>
                        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm flex items-center gap-1">
                          <div className="w-1 h-1 bg-slate-300 rounded-full animate-bounce"></div>
                          <div className="w-1 h-1 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                          <div className="w-1 h-1 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
                </>
                ) : (
                  <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50 custom-scrollbar">
                     <div className="p-5 bg-indigo-600 rounded-3xl text-white shadow-lg mb-4">
                        <div className="flex items-center gap-2 mb-3">
                           <ShieldCheck size={16} />
                           <span className="text-[10px] font-black uppercase tracking-widest">Active Recommendations</span>
                        </div>
                        <p className="text-[11px] font-bold leading-tight italic">AI is monitoring 4 institutional workflows for optimization opportunities.</p>
                     </div>
                     
                     {[
                       { title: "Liquidity Rebalancing", type: "OPTIMIZATION", status: "PENDING", confidence: "94%" },
                       { title: "Risk Exposure Alert", type: "THREAT", status: "CRITICAL", confidence: "98%" },
                       { title: "Governance Timeout", type: "POLICY", status: "WARNING", confidence: "89%" }
                     ].map((rec, i) => (
                       <div key={i} className="p-5 bg-white border border-slate-200 rounded-[2rem] shadow-sm">
                          <div className="flex justify-between items-start mb-4">
                             <div>
                                <p className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-1">{rec.type}</p>
                                <h4 className="text-[11px] font-black text-slate-900 uppercase">{rec.title}</h4>
                             </div>
                             <div className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${
                               rec.status === 'CRITICAL' ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white'
                             }`}>{rec.status}</div>
                          </div>
                          <div className="flex items-center justify-between mt-6">
                             <span className="text-[9px] font-bold text-slate-400 uppercase">Confidence: {rec.confidence}</span>
                             <button className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[8px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all">
                                Review Decision
                             </button>
                          </div>
                       </div>
                     ))}
                  </div>
                )}

                {/* Quick Actions */}
                <div className="px-6 py-3 bg-white border-t border-slate-100 flex gap-2 overflow-x-auto no-scrollbar">
                  {[
                    "Summarize activity",
                    "Explain workflow",
                    "Asset risk?",
                    "Audit check"
                  ].map((action, i) => (
                    <button 
                      key={i}
                      onClick={() => setInput(action)}
                      className="px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-500 hover:border-indigo-200 hover:text-indigo-600 transition-all whitespace-nowrap"
                    >
                      {action}
                    </button>
                  ))}
                </div>

                {/* Input */}
                <div className="p-6 bg-white border-t border-slate-100">
                  <div className="relative">
                    <input 
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Ask the Trust Copilot..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-6 pr-12 text-xs font-bold text-slate-900 outline-none focus:border-indigo-500 transition-all"
                    />
                    <button 
                      onClick={handleSend}
                      disabled={!input.trim() || isTyping}
                      className="absolute right-2 top-2 bottom-2 w-10 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-all"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                         <ShieldCheck size={10} className="text-emerald-500" /> Grounded Context
                       </span>
                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                         <Zap size={10} className="text-indigo-500" /> low-latency
                       </span>
                    </div>
                    <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest italic">Decision Support Mode</span>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setIsOpen(!isOpen);
          if (isMinimized) setIsMinimized(false);
        }}
        className="pointer-events-auto w-16 h-16 bg-slate-900 rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl group relative"
      >
        <div className="absolute inset-0 bg-indigo-600 rounded-[1.5rem] opacity-0 group-hover:opacity-20 transition-opacity"></div>
        {isOpen ? <ChevronDown size={28} /> : <Sparkles size={28} className="text-indigo-400" />}
        {!isOpen && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-600 rounded-full border-4 border-slate-50 flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></div>
          </div>
        )}
      </motion.button>
    </div>
  );
};

export default TrustCopilot;
