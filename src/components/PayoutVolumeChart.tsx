import React from 'react';
import { BarChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const data = [
  { month: 'Aug', volume: 450000, successRate: 98.2 },
  { month: 'Sep', volume: 520000, successRate: 97.8 },
  { month: 'Oct', volume: 490000, successRate: 98.5 },
  { month: 'Nov', volume: 600000, successRate: 99.1 },
  { month: 'Dec', volume: 750000, successRate: 98.8 },
  { month: 'Jan', volume: 510000, successRate: 97.5 },
  { month: 'Feb', volume: 580000, successRate: 98.0 },
  { month: 'Mar', volume: 620000, successRate: 98.3 },
  { month: 'Apr', volume: 670000, successRate: 98.7 },
  { month: 'May', volume: 710000, successRate: 99.0 },
  { month: 'Jun', volume: 740000, successRate: 99.2 },
  { month: 'Jul', volume: 780000, successRate: 99.4 },
];

export const PayoutVolumeChart: React.FC = () => {
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] shadow-sm">
      <h3 className="font-black text-white text-lg uppercase tracking-tight mb-4">Historical Payout Volumes</h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
            <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
            <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
            <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} />
            <Legend wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase' }} />
            <Bar yAxisId="left" dataKey="volume" fill="#6366f1" name="Volume ($)" radius={[4, 4, 0, 0]} />
            <Line yAxisId="right" type="monotone" dataKey="successRate" stroke="#10b981" name="Success Rate (%)" strokeWidth={3} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
