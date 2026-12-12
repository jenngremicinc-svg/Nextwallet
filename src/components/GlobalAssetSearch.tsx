import React, { useState, useEffect, useRef } from 'react';
import { Search, Clock, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { validateGiai } from '../lib/gs1';

interface GlobalAssetSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
}

interface SearchHistoryItem {
  term: string;
  count: number;
  lastSearched: number;
}

export default function GlobalAssetSearch({ searchTerm, setSearchTerm, inputRef }: GlobalAssetSearchProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isValidGiai, setIsValidGiai] = useState<boolean | null>(null);

  useEffect(() => {
    if (searchTerm.startsWith('urn:epc:id:giai:')) {
      const validation = validateGiai(searchTerm);
      setIsValidGiai(validation.isValid);
    } else {
      setIsValidGiai(null);
    }
  }, [searchTerm]);

  useEffect(() => {
    const saved = localStorage.getItem('treasury_search_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse search history', e);
      }
    }
    
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (!term.trim()) return;

    setHistory(prev => {
      const existingIdx = prev.findIndex(item => item.term.toLowerCase() === term.toLowerCase());
      let newHistory;
      if (existingIdx >= 0) {
        newHistory = [...prev];
        newHistory[existingIdx] = {
          ...newHistory[existingIdx],
          count: newHistory[existingIdx].count + 1,
          lastSearched: Date.now()
        };
      } else {
        newHistory = [{ term, count: 1, lastSearched: Date.now() }, ...prev];
      }
      
      // Sort by last searched for recent, but keep all for top searches
      newHistory.sort((a, b) => b.lastSearched - a.lastSearched);
      
      localStorage.setItem('treasury_search_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch(searchTerm);
      setIsFocused(false);
    }
  };

  const handleSelect = (term: string) => {
    setSearchTerm(term);
    handleSearch(term);
    setIsFocused(false);
  };

  const recentQueries = history.slice(0, 5);
  const topSearches = [...history].sort((a, b) => b.count - a.count).slice(0, 5);

  const chartData = topSearches.map(item => ({
    name: item.term.length > 10 ? item.term.substring(0, 10) + '...' : item.term,
    frequency: item.count,
    fullTerm: item.term
  }));

  return (
    <div className="relative group z-50" ref={containerRef}>
      <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${
        isValidGiai === false ? 'text-rose-500' : 
        isFocused ? 'text-emerald-500' : 'text-slate-500'
      }`} />
      <input 
        ref={inputRef}
        type="text"
        placeholder="SEARCH TREASURY (ASSET ID / GIAI)..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onKeyDown={handleKeyDown}
        className={`bg-slate-950 border rounded-xl pl-10 pr-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-300 outline-none w-64 transition-all ${
          isValidGiai === false ? 'border-rose-500/50 focus:border-rose-500' : 
          'border-slate-800 focus:border-emerald-500/50'
        }`}
      />

      <AnimatePresence>
        {isFocused && (history.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full left-0 mt-2 w-80 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="p-3 border-b border-slate-800">
              <div className="flex items-center gap-2 mb-2 text-slate-400">
                <Clock size={12} />
                <span className="text-[9px] font-black uppercase tracking-widest">Recent Queries</span>
              </div>
              <div className="space-y-1">
                {recentQueries.map((item, i) => (
                  <div 
                    key={`recent-${i}`}
                    onClick={() => handleSelect(item.term)}
                    className="px-2 py-1.5 hover:bg-slate-800 rounded cursor-pointer text-xs font-mono text-slate-300 flex items-center justify-between group/item"
                  >
                    <span>{item.term}</span>
                    <span className="text-[9px] text-slate-600 opacity-0 group-hover/item:opacity-100 transition-opacity">Select ↵</span>
                  </div>
                ))}
              </div>
            </div>

            {chartData.length > 0 && (
              <div className="p-3 bg-slate-950">
                <div className="flex items-center gap-2 mb-4 text-slate-400">
                  <TrendingUp size={12} />
                  <span className="text-[9px] font-black uppercase tracking-widest">Top Searches (Frequency)</span>
                </div>
                <div className="h-24 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <XAxis dataKey="name" hide />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '10px', color: '#94a3b8' }}
                        itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                        cursor={{ fill: '#1e293b' }}
                      />
                      <Bar dataKey="frequency" fill="#10b981" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-between mt-2">
                  {chartData.map((d, i) => (
                    <div key={i} className="text-[8px] font-mono text-slate-500 w-1/5 text-center truncate px-1" title={d.fullTerm}>
                      {d.name}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
