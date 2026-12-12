import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { AuditEntry } from '../App';

interface AuditChartProps {
  logs: AuditEntry[];
}

const AuditChart: React.FC<AuditChartProps> = ({ logs }) => {
  // Process logs for the chart
  const processedData = React.useMemo(() => {
    const dataMap: Record<string, Record<string, number>> = {};
    const statusesSet = new Set<string>();

    logs.forEach((log) => {
      // Extract date (YYYY-MM-DD) from timestamp
      const date = log.timestamp.split(' ')[0];
      const status = log.newStatus;
      
      statusesSet.add(status);

      if (!dataMap[date]) {
        dataMap[date] = { date: date as any };
      }

      if (!dataMap[date][status]) {
        dataMap[date][status] = 0;
      }
      dataMap[date][status]++;
    });

    return {
      data: Object.values(dataMap).sort((a: any, b: any) => a.date.localeCompare(b.date)),
      statuses: Array.from(statusesSet),
    };
  }, [logs]);

  // Color palette for statuses
  const colors = [
    '#818cf8', // indigo-400
    '#34d399', // emerald-400
    '#fbbf24', // amber-400
    '#f87171', // red-400
    '#60a5fa', // blue-400
    '#a78bfa', // violet-400
    '#fb7185', // rose-400
    '#2dd4bf', // teal-400
  ];

  if (logs.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 font-mono text-[10px] uppercase tracking-widest border border-slate-800 rounded bg-slate-950/20">
        No audit data for visualization
      </div>
    );
  }

  return (
    <div className="h-64 mt-2 mb-6 p-4 bg-slate-950/40 border border-slate-800 rounded shadow-inner">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
          Event Distribution Timeline
        </h4>
        <div className="text-[9px] text-slate-500 font-mono">
            PERIOD: {processedData.data[0]?.date || 'N/A'} - {processedData.data[processedData.data.length - 1]?.date || 'N/A'}
        </div>
      </div>
      <ResponsiveContainer width="100%" height="90%">
        <BarChart
          data={processedData.data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis 
            dataKey="date" 
            stroke="#475569" 
            fontSize={9} 
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#64748b' }}
          />
          <YAxis 
            stroke="#475569" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            tick={{ fill: '#64748b' }}
          />
          <Tooltip 
            contentStyle={{ 
                backgroundColor: '#020617', 
                border: '1px solid #1e293b',
                borderRadius: '4px',
                fontSize: '10px',
                fontFamily: 'JetBrains Mono, monospace'
            }}
            itemStyle={{ padding: '0px' }}
            cursor={{ fill: '#1e293b', opacity: 0.4 }}
          />
          <Legend 
            verticalAlign="top" 
            align="right"
            iconType="circle"
            iconSize={6}
            wrapperStyle={{ 
                fontSize: '9px', 
                fontFamily: 'JetBrains Mono, monospace', 
                color: '#94a3b8',
                paddingBottom: '10px'
            }}
          />
          {processedData.statuses.map((status, index) => (
            <Bar 
              key={status} 
              dataKey={status} 
              stackId="a" 
              fill={colors[index % colors.length]} 
              radius={index === processedData.statuses.length - 1 ? [2, 2, 0, 0] : [0, 0, 0, 0]}
              barSize={24}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AuditChart;
