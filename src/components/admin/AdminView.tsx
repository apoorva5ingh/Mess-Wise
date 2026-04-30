import React from 'react';
import { trpc } from '../../lib/trpc';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { toast } from 'sonner';

export function AdminView({ user, onLogout }: any) {
  const { data: dashboard, refetch } = trpc.getAdminDashboard.useQuery();
  const resolveMutation = trpc.resolveAlert.useMutation({
    onSuccess: () => {
      toast.success("Alert marked as resolved");
      refetch();
    }
  });

  const chartData = dashboard?.wasteHistory.map(l => ({
    name: 'Log',
    weight: l.weight,
    status: l.weight > 150 ? 'High' : 'Normal'
  })).reverse() || [];

  return (
    <div className="bg-[#F7F8F3] text-[#3D4439] min-h-screen flex font-['Inter',sans-serif]">
      <aside className="w-64 bg-white border-r border-[#E2E6D8] p-6 flex flex-col gap-8 sticky top-0 h-screen">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-800 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">🛡️</span>
            </div>
            <h1 className="font-bold text-lg">Admin Panel</h1>
        </div>
        <nav className="flex flex-col gap-2">
            <div className="px-4 py-3 bg-[#F0F2EA] text-[#5A6954] rounded-2xl font-bold">Overview</div>
            <div className="px-4 py-3 text-[#7D8574] hover:bg-[#F7F8F3] rounded-2xl cursor-not-allowed opacity-50">Manage Users</div>
            <div className="px-4 py-3 text-[#7D8574] hover:bg-[#F7F8F3] rounded-2xl cursor-not-allowed opacity-50">Kitchen Logs</div>
        </nav>
        <button onClick={onLogout} className="mt-auto text-sm text-red-600 font-bold px-4">Logout</button>
      </aside>

      <main className="flex-1 p-10 overflow-y-auto h-screen">
        <div className="flex justify-between items-center mb-10">
            <div>
                <h2 className="text-3xl font-bold">University Mess Analytics</h2>
                <p className="text-[#A6937C]">Resource monitoring and waste mitigation.</p>
            </div>
            <div className="flex gap-4">
                <div className="bg-white p-4 rounded-2xl border border-[#E2E6D8] text-center w-32">
                    <p className="text-2xl font-bold">{dashboard?.studentCount || 0}</p>
                    <p className="text-[10px] uppercase font-bold text-[#A6937C]">Total Students</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-[#E2E6D8] text-center w-32">
                    <p className="text-2xl font-bold text-[#D9826A]">{dashboard?.totalWaste.toFixed(0)}g</p>
                    <p className="text-[10px] uppercase font-bold text-[#A6937C]">Total Waste</p>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
            {/* System Alerts */}
            <div className="col-span-12">
                 <div className="flex items-center gap-2 mb-4">
                    <h3 className="font-bold text-xl text-red-800">System Priority Alerts</h3>
                    <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded-full text-[10px] font-bold">
                        {dashboard?.activeAlerts.length || 0} ACTIVE
                    </span>
                 </div>
                 <div className="grid grid-cols-3 gap-6">
                    {dashboard?.activeAlerts.map((alert: any) => (
                        <div key={alert.id} className="bg-white border-2 border-red-100 rounded-3xl p-6 relative">
                            <p className="text-[10px] font-bold text-red-600 uppercase mb-1">{alert.type}</p>
                            <p className="text-sm font-medium mb-4">{alert.message}</p>
                            <button 
                                onClick={() => resolveMutation.mutate({ id: alert.id })}
                                className="text-xs font-bold text-[#A6937C] hover:text-green-600 underline"
                            >
                                Mark as Resolved
                            </button>
                            <div className="absolute top-4 right-4 text-xs text-[#A6937C]">
                                {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                    ))}
                    {dashboard?.activeAlerts.length === 0 && (
                        <div className="col-span-3 bg-white border border-[#E2E6D8] rounded-3xl p-10 text-center text-[#A6937C]">
                            System healthy. No active flags.
                        </div>
                    )}
                 </div>
            </div>

            {/* Waste Stats */}
            <div className="col-span-8 bg-white border border-[#E2E6D8] rounded-[32px] p-8">
                <h4 className="font-bold mb-6">Real-time Waste Stream (IoT)</h4>
                <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <XAxis dataKey="name" hide />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#A6937C', fontSize: 10}} />
                            <Tooltip contentStyle={{ borderRadius: '12px' }} />
                            <Bar dataKey="weight" radius={[6, 6, 0, 0]}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.status === 'High' ? '#D9826A' : '#7A8B74'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Actionable Insights */}
            <div className="col-span-4 space-y-6">
                <div className="bg-[#FEF9E7] border border-[#F2D0A4] rounded-[32px] p-8">
                    <h4 className="font-bold text-[#8C7B65] mb-4">Preparation Estimate</h4>
                    <p className="text-xs text-[#8C7B65] mb-6">Based on student responses for Lunch tomorrow:</p>
                    <div className="flex justify-between items-baseline">
                        <span className="text-4xl font-bold text-[#3D4439]">184</span>
                        <span className="text-xs font-bold text-[#7A8B74]">-12% vs Avg</span>
                    </div>
                    <p className="text-[10px] text-[#A6937C] mt-2 italic">Recommendation: Reduce "Rice" buffer by 5kg.</p>
                </div>

                <div className="bg-[#3D4439] rounded-[32px] p-8 text-white">
                    <h4 className="font-bold mb-4 opacity-80">Quick Actions</h4>
                    <div className="space-y-3">
                        <button className="w-full py-3 bg-[#4D5548] rounded-xl text-xs font-bold border border-[#5A6954]">Broadcast Menu Change</button>
                        <button className="w-full py-3 bg-[#4D5548] rounded-xl text-xs font-bold border border-[#5A6954]">Download Daily Audit</button>
                    </div>
                </div>
            </div>
        </div>
      </main>
    </div>
  );
}
