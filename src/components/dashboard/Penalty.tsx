import React from 'react';
import { trpc } from '../../lib/trpc';

export function Penalty({ user }: any) {
  const { data: stats } = trpc.getStudentStats.useQuery({ userId: user.id });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="text-center mb-10">
        <h2 className="text-4xl font-bold text-[#D9826A]">Waste Penalties ⚠️</h2>
        <p className="text-[#A6937C] mt-2">Wasting food affects the mess efficiency and the environment.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        <div className="bg-[#FBE9E4] border border-[#F2D0A4] p-10 rounded-[48px] relative overflow-hidden">
            <div className="relative z-10">
                <h4 className="text-[#D9826A] font-bold text-lg mb-2">Current Rules</h4>
                <ul className="space-y-3 text-sm text-[#8C7B65] font-medium">
                    <li className="flex gap-2">🛑 <span>&gt;150g results in ₹5 deduction.</span></li>
                    <li className="flex gap-2">⚠️ <span>50g - 150g is a soft warning.</span></li>
                    <li className="flex gap-2">♻️ <span>Persistent waste triggers a parent notify.</span></li>
                </ul>
            </div>
            <div className="absolute -right-6 -bottom-6 text-8xl opacity-10">🗑️</div>
        </div>

        <div className="bg-white border border-[#E2E6D8] p-10 rounded-[48px] flex flex-col justify-center items-center">
            <p className="text-[#A6937C] font-bold uppercase tracking-widest text-xs mb-2">Total Deductions</p>
            <p className="text-6xl font-bold text-[#3D4439]">₹{(stats?.logs.reduce((acc, l) => acc + (l.penaltyDeducted || 0), 0) || 0).toFixed(2)}</p>
            <p className="text-sm text-[#D9826A] mt-2 font-bold">Balance Impact</p>
        </div>
      </div>

      <section className="bg-white border border-[#E2E6D8] rounded-[32px] p-8">
        <h4 className="font-bold text-xl mb-6">Recent Violations</h4>
        <div className="space-y-4">
          {stats?.logs.filter(l => (l.penaltyDeducted ?? 0) > 0).map((log: any) => (
            <div key={log.id} className="flex items-center justify-between p-5 bg-[#FFF5F2] rounded-3xl border border-[#F2D0A4]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm">🥘</div>
                <div>
                  <p className="font-bold text-lg">High Food Waste</p>
                  <p className="text-sm text-[#A6937C]">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {log.weight}g Discarded</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-red-500">-₹{log.penaltyDeducted}</p>
              </div>
            </div>
          ))}
          {(!stats?.logs.some(l => (l.penaltyDeducted ?? 0) > 0)) && (
             <div className="text-center py-10 text-[#7A8B74] font-bold">✨ You have a clean record! Keep it up.</div>
          )}
        </div>
      </section>
    </div>
  );
}
