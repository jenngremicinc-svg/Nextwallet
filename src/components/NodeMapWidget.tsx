import React from 'react';
import { motion } from 'motion/react';
import { Globe, MapPin } from 'lucide-react';

interface Node {
  id: string;
  status: string;
  latency: string;
}

interface NodeMapWidgetProps {
  nodes: Node[];
}

const LOCATION_MAP: Record<string, { x: number; y: number; label: string }> = {
  'RENO': { x: 15, y: 35, label: 'Reno, USA' },
  'FRK': { x: 48, y: 30, label: 'Frankfurt, DE' },
  'LDN': { x: 46, y: 28, label: 'London, UK' },
  'SGP': { x: 82, y: 65, label: 'Singapore, SG' },
  'TKY': { x: 88, y: 38, label: 'Tokyo, JP' },
};

export const NodeMapWidget: React.FC<NodeMapWidgetProps> = ({ nodes }) => {
  const activeNodes = nodes.map(node => {
    const prefix = node.id.split('_')[0];
    return {
      ...node,
      location: LOCATION_MAP[prefix] || { x: 50, y: 50, label: 'Unknown' }
    };
  });

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xs font-black text-white uppercase tracking-wider font-mono flex items-center gap-2">
          <Globe size={16} className="text-indigo-400" /> Geographic Node Distribution
        </h3>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Global Mesh Active</span>
        </div>
      </div>

      <div className="relative flex-1 bg-slate-950/50 rounded-2xl border border-white/5 overflow-hidden group">
        {/* Simple SVG World Map (Stylized) */}
        <svg viewBox="0 0 100 70" className="w-full h-full opacity-20 stroke-slate-700 fill-none">
          <path d="M10,25 Q15,20 20,22 T30,20 T40,25 T50,22 T60,25 T70,22 T80,25 T90,20" strokeWidth="0.5" />
          <path d="M5,40 Q15,35 25,38 T45,35 T65,40 T85,35" strokeWidth="0.5" />
          <path d="M10,55 Q20,50 30,52 T50,50 T70,55 T90,50" strokeWidth="0.5" />
          {/* Abstract landmasses */}
          <rect x="10" y="20" width="20" height="15" rx="5" />
          <rect x="40" y="15" width="25" height="20" rx="8" />
          <rect x="75" y="25" width="15" height="25" rx="6" />
          <rect x="20" y="45" width="15" height="15" rx="4" />
          <rect x="50" y="50" width="10" height="10" rx="3" />
        </svg>

        {/* Node Markers */}
        {activeNodes.map((node, i) => (
          <motion.div
            key={node.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            style={{ 
              left: `${node.location.x}%`, 
              top: `${node.location.y}%` 
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 group/marker"
          >
            <div className="relative">
              <div className={`w-3 h-3 rounded-full ${node.status === 'ONLINE' ? 'bg-emerald-500' : 'bg-rose-500'} shadow-lg shadow-emerald-500/20`} />
              <div className={`absolute inset-0 w-3 h-3 rounded-full ${node.status === 'ONLINE' ? 'bg-emerald-500' : 'bg-rose-500'} animate-ping opacity-40`} />
              
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/marker:opacity-100 transition-opacity pointer-events-none z-50">
                <div className="bg-slate-950 border border-slate-800 p-2 rounded-lg shadow-2xl whitespace-nowrap">
                  <p className="text-[10px] font-black text-white uppercase font-mono">{node.id}</p>
                  <p className="text-[8px] text-slate-500 uppercase font-mono">{node.location.label}</p>
                  <p className="text-[8px] text-emerald-400 font-mono mt-1">Latency: {node.latency}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Grid Overlay */}
        <div className="absolute inset-0 grid grid-cols-10 grid-rows-7 pointer-events-none opacity-[0.03]">
          {Array.from({ length: 70 }).map((_, i) => (
            <div key={i} className="border border-white/10" />
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {Object.entries(LOCATION_MAP).map(([code, loc]) => {
          const isActive = nodes.some(n => n.id.startsWith(code));
          return (
            <div key={code} className={`p-2 rounded-xl border flex flex-col gap-1 ${isActive ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-slate-950/30 border-white/5 opacity-40'}`}>
              <span className="text-[8px] font-black text-white uppercase tracking-widest">{code}</span>
              <span className="text-[7px] text-slate-500 font-mono truncate">{loc.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
