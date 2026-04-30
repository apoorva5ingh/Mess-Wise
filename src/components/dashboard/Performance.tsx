import React from 'react';
import { trpc } from '../../lib/trpc';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';

export function Performance({ user }: any) {
  const { data: stats } = trpc.getStudentStats.useQuery({ userId: user.id });

  const chartData = stats?.logs.map(l => ({
    name: new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit' }),
    waste: l.weight,
    points: l.pointsEarned
  })).reverse();

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 bg-white border border-[#E2E6D8] rounded-[32px] p-8 h-[400px]">
          <h4 className="font-bold text-lg mb-6">Waste Trends (Last 10 Meals)</h4>
          <ResponsiveContainer width="100%" height="90%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorWaste" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7A8B74" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#7A8B74" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F2EA" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#A6937C', fontSize: 10}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#A6937C', fontSize: 10}} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
              />
              <Area type="monotone" dataKey="waste" stroke="#7A8B74" fillOpacity={1} fill="url(#colorWaste)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="col-span-4 flex flex-col gap-6">
          <div className="flex-1 bg-[#FEF9E7] border border-[#F2D0A4] rounded-[32px] p-8 flex flex-col justify-center items-center text-center">
             <p className="text-[10px] text-[#8C7B65] uppercase font-bold tracking-widest mb-2">Consistency Score</p>
             <p className="text-6xl font-bold text-[#8C7B65]">84%</p>
             <p className="text-xs text-[#A6937C] mt-2">Better than 70% of your hostel mates</p>
          </div>
          <div className="flex-1 bg-white border border-[#E2E6D8] rounded-[32px] p-8">
             <div className="flex justify-between items-center mb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-[#A6937C]">Meal participation</p>
                <span className="text-xs font-bold text-[#7A8B74]">92%</span>
             </div>
             <div className="w-full h-3 bg-[#F7F8F3] rounded-full overflow-hidden">
                <div className="w-[92%] h-full bg-[#7A8B74] rounded-full"></div>
             </div>
             <p className="text-[10px] text-[#A6937C] mt-4 italic">Regular attendance helps the mess reduce buffer food production.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
         {[
           { label: 'Hunger Trend', value: 'Balanced', color: 'bg-blue-50', icon: '🥣' },
           { label: 'Waste Pattern', value: 'Improving', color: 'bg-green-50', icon: '📈' },
           { label: 'Points Rank', value: '#12 / 240', color: 'bg-orange-50', icon: '🏆' },
         ].map(card => (
           <div key={card.label} className={`${card.color} p-6 rounded-[32px] flex items-center gap-4`}>
             <div className="text-3xl">{card.icon}</div>
             <div>
               <p className="text-[10px] uppercase font-bold text-[#8C7B65]">{card.label}</p>
               <p className="text-lg font-bold text-[#3D4439]">{card.value}</p>
             </div>
           </div>
         ))}
      </div>
    </div>
  );
}
