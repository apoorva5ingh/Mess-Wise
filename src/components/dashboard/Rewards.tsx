import React from 'react';
import { trpc } from '../../lib/trpc';

export function Rewards({ user }: any) {
  const { data: stats } = trpc.getStudentStats.useQuery({ userId: user.id });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="text-center mb-10">
        <h2 className="text-4xl font-bold text-[#5A6954]">Your Green Rewards ✨</h2>
        <p className="text-[#A6937C] mt-2">Finish your plate and earn points. Every gram counts!</p>
      </header>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-[#7A8B74] text-white p-8 rounded-[40px] text-center">
          <p className="text-5xl font-bold mb-2">1240</p>
          <p className="text-sm font-bold uppercase tracking-widest opacity-80">Total Points</p>
        </div>
        <div className="bg-white border border-[#E2E6D8] p-8 rounded-[40px] text-center">
          <p className="text-5xl font-bold mb-2 text-[#E89F71]">8</p>
          <p className="text-sm font-bold uppercase tracking-widest text-[#A6937C]">Meal Streaks</p>
        </div>
        <div className="bg-[#FDFBF7] border border-[#F2D0A4] p-8 rounded-[40px] text-center">
          <p className="text-5xl font-bold mb-2 text-[#D9826A]">₹20</p>
          <p className="text-sm font-bold uppercase tracking-widest text-[#8C7B65]">Cashback Earned</p>
        </div>
      </div>

      <section className="bg-white border border-[#E2E6D8] rounded-[32px] p-8">
        <h4 className="font-bold text-xl mb-6">Reward History</h4>
        <div className="space-y-4">
          {stats?.logs.filter(l => (l.pointsEarned ?? 0) > 0).map((log: any) => (
            <div key={log.id} className="flex items-center justify-between p-5 bg-[#F7F8F3] rounded-3xl border border-transparent hover:border-[#F2D0A4] transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm">🌱</div>
                <div>
                  <p className="font-bold text-lg">Clean Plate Bonus</p>
                  <p className="text-sm text-[#A6937C]">{new Date(log.timestamp).toLocaleDateString()} • {log.weight}g Waste</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-[#7A8B74]">+{log.pointsEarned} Pts</p>
              </div>
            </div>
          ))}
          {(!stats?.logs.some(l => (l.pointsEarned ?? 0) > 0)) && (
             <div className="text-center py-10 text-[#A6937C]">No rewards logged yet. Keep your waste under 50g!</div>
          )}
        </div>
      </section>
    </div>
  );
}
