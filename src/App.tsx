import { useState, useEffect } from 'react';
import { 
  Home, 
  Sparkles, 
  AlertTriangle, 
  BarChart3, 
  Wallet, 
  LogOut,
  UtensilsCrossed,
  LayoutDashboard
} from 'lucide-react';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const API_URL = 'http://localhost:5000';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [view, setView] = useState('home');
  const [loading, setLoading] = useState(false); // FIXED: Added missing loading state
  const [stats, setStats] = useState<any>(null);
  const [adminData, setAdminData] = useState<any>(null);
  const [email, setEmail] = useState('student@mess.com');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success && data.user) {
        setUser(data.user);
        localStorage.setItem('mess_user', JSON.stringify(data.user));
        toast.success(`Welcome back, ${data.user.name}!`);
      } else {
        toast.error(data.message || 'Login failed!');
      }
    } catch (error) {
      console.error('Error connecting to backend:', error);
      toast.error('Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('mess_user');
    setView('home');
    toast.info('Logged out successfully.');
  };

  useEffect(() => {
    const saved = localStorage.getItem('mess_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        localStorage.removeItem('mess_user');
      }
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    
    if (user.role === 'student') {
      fetch(`${API_URL}/trpc/getAnalytics?batch=1&input=${encodeURIComponent(JSON.stringify({ "0": { userId: user.id } }))}`)
        .then(res => res.json())
        .then(data => {
          if (data?.[0]?.result?.data) setStats(data[0].result.data);
        })
        .catch(console.error);
    } else if (user.role === 'admin') {
      fetch(`${API_URL}/trpc/getAdminDashboard?batch=1`)
        .then(res => res.json())
        .then(data => {
          if (data?.[0]?.result?.data) setAdminData(data[0].result.data);
        })
        .catch(console.error);
    }
  }, [user, view]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F7F8F3] flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white border-[#E2E6D8] rounded-[32px] overflow-hidden shadow-xl">
          <div className="bg-[#7A8B74] p-8 text-white text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🌱</span>
            </div>
            <h1 className="text-3xl font-bold font-serif tracking-tight">MessWise</h1>
            <p className="opacity-80 mt-2">Smart Food Waste Management</p>
          </div>
          <CardContent className="p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[#3D4439] font-medium">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="student@mess.com" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border-[#E2E6D8] focus:ring-[#7A8B74]" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[#3D4439] font-medium">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl border-[#E2E6D8]" 
                />
              </div>
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full bg-[#7A8B74] hover:bg-[#687762] text-white rounded-xl py-6 text-lg font-bold disabled:opacity-50"
              >
                {loading ? 'Signing in...' : 'Enter Dashboard'}
              </Button>
              <div className="text-center text-sm text-[#A6937C]">
                <p>Default: student@mess.com / any password</p>
                <p>Admin: admin@mess.com / any password</p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const displayName = user.name?.includes(' ') ? user.name.split(' ')[1] : user.name;

  return (
    <div className="flex h-screen bg-[#F7F8F3] text-[#3D4439] selection:bg-[#7A8B74]/20">
      <Toaster position="top-right" richColors />
      
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-[#E2E6D8] flex flex-col p-8 transition-all duration-300">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-[#7A8B74] rounded-xl flex items-center justify-center shadow-md">
            <span className="text-white text-xl">🌱</span>
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight text-[#3D4439]">MessWise</h1>
            <p className="text-[10px] uppercase font-black text-[#A6937C] tracking-widest">Hostel Management</p>
          </div>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <NavItem active={view === 'home'} onClick={() => setView('home')} icon={<Home className="w-5 h-5" />} label="Home" />
          <NavItem active={view === 'rewards'} onClick={() => setView('rewards')} icon={<Sparkles className="w-5 h-5" />} label="Rewards" />
          <NavItem active={view === 'penalty'} onClick={() => setView('penalty')} icon={<AlertTriangle className="w-5 h-5" />} label="Penalty" />
          <NavItem active={view === 'performance'} onClick={() => setView('performance')} icon={<BarChart3 className="w-5 h-5" />} label="Performance" />
          {user.role === 'admin' && (
            <NavItem active={view === 'admin'} onClick={() => setView('admin')} icon={<LayoutDashboard className="w-5 h-5" />} label="Admin Console" />
          )}
        </nav>

        {/* User Info / Wallet */}
        <div className="mt-auto space-y-4">
          <Card className="bg-[#FDFBF7] border-[#F2D0A4] rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold text-[#8C7B65] uppercase tracking-wider">Wallet Balance</p>
              <Wallet className="w-4 h-4 text-[#D9826A]" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-[#D9826A]">₹{(user.walletBalance ?? 0).toFixed(2)}</span>
            </div>
            <p className="text-[10px] text-[#A6937C] mt-1 font-medium italic">Available for mess store and canteen</p>
          </Card>

          <div className="flex items-center gap-3 p-2 group cursor-pointer" onClick={handleLogout}>
            <div className="w-10 h-10 rounded-2xl bg-[#F0F2EA] flex items-center justify-center group-hover:bg-red-50 transition-colors">
              <LogOut className="w-5 h-5 text-[#7A8B74] group-hover:text-red-500" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold truncate">{user.name}</p>
              <p className="text-[10px] text-[#A6937C] font-semibold uppercase">{user.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-10">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-black tracking-tight mb-1">
              {view === 'home' ? `Hello, ${displayName || 'Student'}! 👋` : view.charAt(0).toUpperCase() + view.slice(1)}
            </h2>
            <p className="text-[#A6937C] font-medium">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-4">
            <div className="bg-white border border-[#E2E6D8] px-4 py-2 rounded-2xl flex items-center gap-3 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-[#E89F71] flex items-center justify-center text-white font-bold">
                {user.points ?? 0}
              </div>
              <span className="text-xs font-bold text-[#8C7B65] uppercase tracking-tighter">Points Earned</span>
            </div>
          </div>
        </header>

        {/* Dynamic View Rendering */}
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {view === 'home' && <HomeView user={user} stats={stats} />}
          {view === 'rewards' && <RewardsView user={user} />}
          {view === 'penalty' && <PenaltyView user={user} />}
          {view === 'performance' && <PerformanceView user={user} stats={stats} />}
          {view === 'admin' && <AdminView adminData={adminData} />}
        </div>
      </main>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all duration-200 group ${
        active 
          ? 'bg-[#F0F2EA] text-[#5A6954] shadow-sm' 
          : 'text-[#A6937C] hover:bg-[#F7F8F3] hover:text-[#5A6954]'
      }`}
    >
      <span className={`${active ? 'text-[#7A8B74]' : 'text-[#D1D5C8] group-hover:text-[#7A8B74]'}`}>
        {icon}
      </span>
      {label}
    </button>
  );
}

// --- Views ---

function HomeView({ user, stats }: any) {
  const [response, setResponse] = useState<any>(null);
  const [hunger, setHunger] = useState<string>('As Usual');

  const meals = [
    { type: 'Breakfast', time: '08:00 AM - 09:30 AM', menu: 'Idli, Sambhar, Chutney' },
    { type: 'Lunch', time: '12:30 PM - 02:00 PM', menu: 'Dal Makhani, Rice, Paneer, Salad', next: true },
    { type: 'Snacks', time: '05:00 PM - 06:00 PM', menu: 'Tea, Biscuits, Samosa' },
    { type: 'Dinner', time: '08:15 PM - 09:45 PM', menu: 'Roti, Veggie Stir-fry, Curd' },
  ];

  const submitResponse = async (val: string) => {
    try {
      await fetch(`${API_URL}/trpc/submitMealResponse?batch=1&input=${encodeURIComponent(JSON.stringify({ 
        "0": { 
          userId: user.id, 
          mealType: 'Lunch', 
          willAttend: val, 
          hungerLevel: val === 'Yes' ? hunger : 'N/A',
          date: new Date().toISOString().split('T')[0]
        } 
      }))}`, { method: 'POST' });
      setResponse(val);
      toast.success('Your response has been recorded. Thank you!');
    } catch (err) {
      toast.error('Failed to submit response.');
    }
  };

  return (
    <div className="grid grid-cols-12 gap-8">
      {/* Next Meal Prompt */}
      <div className="col-span-8 space-y-8">
        <section className="bg-[#FEF9E7] border border-[#F2D0A4] rounded-[48px] p-10 shadow-sm relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-8">
              <Badge variant="outline" className="bg-white/80 border-[#F2D0A4] text-[#8C7B65] font-bold py-1 px-4 rounded-full uppercase tracking-widest text-[10px]">
                Active Prompt
              </Badge>
              <div className="flex items-center gap-2 text-[#8C7B65] font-bold text-sm bg-white/50 px-4 py-2 rounded-full border border-[#F2D0A4]/30">
                <UtensilsCrossed className="w-4 h-4" />
                Lunch • 12:30 PM
              </div>
            </div>
            
            <h3 className="text-5xl font-black leading-tight text-[#3D4439] mb-4">
              Heading for <span className="text-[#8C7B65] underline decoration-[#F2D0A4] decoration-8 underline-offset-4">Lunch</span>?
            </h3>
            <p className="text-[#8C7B65] text-lg font-medium mb-10 max-w-lg">
              Today's menu features aromatic Dal Makhani, Paneer Tikka, and fresh fruit salad. Help us prepare just the right amount!
            </p>

            {response ? (
              <div className="bg-white/60 backdrop-blur-sm border border-[#F2D0A4] p-8 rounded-[32px] animate-in zoom-in-95 duration-300">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-12 h-12 bg-[#7A8B74] rounded-full flex items-center justify-center text-white">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-xl">Response Recorded!</p>
                    <p className="text-sm text-[#8C7B65]">You selected: <span className="font-black text-[#7A8B74] uppercase">{response}</span></p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8 bg-white/40 p-8 rounded-[40px] border border-[#F2D0A4]/50">
                <div className="space-y-4">
                  <p className="text-sm font-black uppercase tracking-widest text-[#3D4439]/60">Will you be attending?</p>
                  <div className="flex gap-4">
                    <ResponseButton label="Yes" onClick={() => submitResponse('Yes')} primary />
                    <ResponseButton label="Maybe" onClick={() => submitResponse('Maybe')} />
                    <ResponseButton label="No" onClick={() => submitResponse('No')} />
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-sm font-black uppercase tracking-widest text-[#3D4439]/60">Hunger Level</p>
                  <div className="flex gap-3">
                    {['Not So Hungry', 'As Usual', 'Very Hungry'].map(level => (
                      <button 
                        key={level}
                        onClick={() => setHunger(level)}
                        className={`px-6 py-3 rounded-2xl text-xs font-bold transition-all ${
                          hunger === level 
                            ? 'bg-[#F2D0A4] text-[#8C7B65] shadow-lg scale-105' 
                            : 'bg-white border border-[#F2D0A4] text-[#A6937C] hover:bg-[#F2D0A4]/10'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-[#F2D0A4] opacity-20 rounded-full group-hover:scale-110 transition-transform duration-1000"></div>
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-[#7A8B74] opacity-5 rounded-full pointer-events-none"></div>
        </section>

        {/* Meal Schedule */}
        <section className="bg-white border border-[#E2E6D8] rounded-[48px] p-10 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-center mb-10">
            <h4 className="text-2xl font-black">Daily Schedule</h4>
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-[#7A8B74]"></div>
              <div className="w-3 h-3 rounded-full bg-[#E2E6D8]"></div>
              <div className="w-3 h-3 rounded-full bg-[#E2E6D8]"></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            {meals.map((meal) => (
              <div key={meal.type} className={`p-6 rounded-[32px] border transition-all duration-300 ${meal.next ? 'bg-[#F0F2EA] border-[#D1D5C8] shadow-md scale-105' : 'bg-[#F7F8F3] border-transparent opacity-70'}`}>
                <div className="flex justify-between items-start mb-4">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${meal.next ? 'bg-[#7A8B74] text-white' : 'bg-[#E2E6D8] text-[#8C7B65]'}`}>
                    {meal.type}
                  </span>
                  <p className="text-[10px] font-bold text-[#A6937C]">{meal.time}</p>
                </div>
                <p className="font-bold text-lg mb-1">{meal.menu}</p>
                {meal.next && <p className="text-[10px] text-[#7A8B74] font-black animate-pulse uppercase">Currently Ongoing</p>}
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="col-span-4 space-y-8">
        <Card className="bg-white border-[#E2E6D8] rounded-[48px] p-8 h-full shadow-sm">
          <CardTitle className="text-xl font-black mb-6">Weekly Performance</CardTitle>
          <div className="h-64 mb-8">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'M', value: 40 },
                { name: 'T', value: 80 },
                { name: 'W', value: 120 },
                { name: 'T', value: 60 },
                { name: 'F', value: 140 },
                { name: 'S', value: 90 },
                { name: 'S', value: 30 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E6D8" />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  { [0,1,2,3,4,5,6].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 4 ? '#7A8B74' : '#E2E6D8'} />
                  )) }
                </Bar>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#A6937C' }} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-6 pt-6 border-t border-[#F7F8F3]">
            <div>
              <div className="flex justify-between items-center mb-2">
                <p className="text-xs font-black text-[#8C7B65] uppercase tracking-widest">Efficiency Score</p>
                <span className="text-xs font-black text-[#7A8B74]">82%</span>
              </div>
              {/* FIXED: Removed invalid indicatorClassName prop */}
              <Progress value={82} className="h-3 bg-[#F0F2EA]" />
            </div>
            
            <p className="text-[10px] text-[#A6937C] font-medium leading-relaxed bg-[#FDFBF7] p-4 rounded-2xl border border-[#F2D0A4]/20">
              Your waste management is top-tier! You're in the <span className="font-bold text-[#7A8B74]">top 5%</span> of students this week. Keep it up!
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#F0F2EA] p-4 rounded-[24px] text-center group cursor-help transition-transform hover:scale-105">
                <p className="text-3xl font-black text-[#5A6954]">{stats?.totalPoints || 0}</p>
                <p className="text-[9px] text-[#7A8B7C] uppercase font-black">All-Time Points</p>
              </div>
              <div className="bg-[#FBE9E4] p-4 rounded-[24px] text-center group transition-transform hover:scale-105">
                <p className="text-3xl font-black text-[#D9826A]">2</p>
                <p className="text-[9px] text-[#D9826A] uppercase font-black">Penalties</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function ResponseButton({ label, onClick, primary }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 py-4 rounded-3xl font-black text-lg transition-all duration-300 shadow-sm ${
        primary 
          ? 'bg-[#7A8B74] text-white hover:bg-[#687762] hover:shadow-lg translate-y-[-2px]' 
          : 'bg-white border border-[#E2E6D8] text-[#A6937C] hover:border-[#7A8B74] hover:text-[#7A8B74]'
      }`}
    >
      {label}
    </button>
  );
}

function RewardsView({ user }: any) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-8">
        <Card className="col-span-2 bg-white border-[#E2E6D8] rounded-[48px] p-8 shadow-sm">
          <CardTitle className="text-2xl font-black mb-8 flex items-center gap-3">
            <Sparkles className="text-[#7A8B74] w-6 h-6" /> Rewards History
          </CardTitle>
          <div className="space-y-4">
            <RewardItem icon="🥗" meal="Lunch" date="Today, 2:15 PM" weight="12g" points="+10" />
            <RewardItem icon="🥟" meal="Snacks" date="Yesterday, 5:45 PM" weight="8g" points="+10" />
            <RewardItem icon="☕" meal="Breakfast" date="Yesterday, 8:45 AM" weight="45g" points="+5" />
            <RewardItem icon="🍲" meal="Dinner" date="Oct 28, 9:20 PM" weight="30g" points="+8" />
          </div>
        </Card>

        <Card className="bg-[#F0F2EA] border-transparent rounded-[48px] p-10 flex flex-col justify-between">
          <div>
            <p className="text-xs font-black uppercase text-[#7A8B74] mb-2 tracking-widest">Active Tier</p>
            <h4 className="text-4xl font-black text-[#5A6954]">Green Master</h4>
            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-xs font-bold text-[#8C7B65]">
                <span>Next Tier: Earth Guardian</span>
                <span>850 / 1000</span>
              </div>
              {/* FIXED: Removed invalid indicatorClassName prop */}
              <Progress value={85} className="h-3 bg-white/50" />
            </div>
          </div>
          <div className="bg-white rounded-[32px] p-6 shadow-sm">
            <p className="text-xs font-bold text-[#A6937C] mb-4">Tier Benefits:</p>
            <ul className="text-xs space-y-3 font-bold text-[#5A6954]">
              <li className="flex items-center gap-2">✅ 10% Discount at Store</li>
              <li className="flex items-center gap-2">✅ Priority Booking</li>
              <li className="flex items-center gap-2">✅ Exclusive Menu Voting</li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}

function RewardItem({ icon, meal, date, weight, points }: any) {
  return (
    <div className="flex items-center justify-between p-5 bg-[#F7F8F3] rounded-[32px] group transition-all hover:bg-[#F0F2EA] hover:translate-x-2">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 bg-white rounded-[24px] flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <div>
          <p className="text-lg font-black">{meal}</p>
          <p className="text-xs font-bold text-[#A6937C]">{date}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-lg font-black text-[#7A8B74]">{weight} Waste</p>
        <Badge className="bg-[#7A8B74] text-white border-transparent px-3 py-1 rounded-full text-[10px] font-black uppercase">
          {points} Points
        </Badge>
      </div>
    </div>
  );
}

function PenaltyView({ user }: any) {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <section className="bg-white border border-[#E2E6D8] rounded-[48px] p-10 shadow-sm">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-16 h-16 bg-[#FBE9E4] rounded-3xl flex items-center justify-center">
            <AlertTriangle className="text-[#D9826A] w-8 h-8" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-[#3D4439]">Penalty Log</h3>
            <p className="text-[#A6937C] font-semibold uppercase text-xs tracking-widest mt-1">Responsible usage leads to a better mess</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-6 bg-[#FBE9E4]/40 rounded-[32px] border border-[#D9826A]/10">
            <div className="flex items-center gap-4">
              <div className="text-2xl">🍝</div>
              <div>
                <p className="font-black text-lg">Excessive Waste: Dinner</p>
                <p className="text-xs font-bold text-[#A6937C]">Yesterday, 9:30 PM</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-black text-[#D9826A]">215g</p>
              <p className="text-xs font-black text-[#D9826A] uppercase">- ₹5.00</p>
            </div>
          </div>

          <div className="flex items-center justify-between p-6 bg-[#FBE9E4]/40 rounded-[32px] border border-[#D9826A]/10">
            <div className="flex items-center gap-4">
              <div className="text-2xl">🍛</div>
              <div>
                <p className="font-black text-lg">Excessive Waste: Lunch</p>
                <p className="text-xs font-bold text-[#A6937C]">Oct 25, 2:10 PM</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-black text-[#D9826A]">180g</p>
              <p className="text-xs font-black text-[#D9826A] uppercase">- ₹5.00</p>
            </div>
          </div>
        </div>

        <div className="mt-12 p-8 bg-[#FDFBF7] border border-[#F2D0A4] rounded-[32px]">
          <p className="font-black text-[#8C7B65] uppercase text-[10px] tracking-widest mb-4">Why Penalties?</p>
          <p className="text-sm text-[#8C7B65] font-medium leading-relaxed italic">
            "We aim for zero waste. Any food leftover over 150g is charged ₹5 to offset the environmental cost and encourage mindful consumption. These funds are used for mess improvements."
          </p>
        </div>
      </section>
    </div>
  );
}

function PerformanceView({ user, stats }: any) {
  const chartData = [
    { name: 'Mon', waste: 45, items: 3 },
    { name: 'Tue', waste: 30, items: 3 },
    { name: 'Wed', waste: 120, items: 3 },
    { name: 'Thu', waste: 55, items: 3 },
    { name: 'Fri', waste: 12, items: 3 },
    { name: 'Sat', waste: 90, items: 2 },
    { name: 'Sun', waste: 25, items: 2 },
  ];

  const pieData = [
    { name: 'Rewards', value: 85 },
    { name: 'Penalties', value: 15 },
  ];

  const COLORS = ['#7A8B74', '#D9826A'];

  return (
    <div className="space-y-8 pb-10">
      <div className="grid grid-cols-12 gap-8">
        <Card className="col-span-8 bg-white border-[#E2E6D8] rounded-[48px] p-8 shadow-sm">
          <CardTitle className="text-xl font-black mb-8">Waste Patterns (Daily Average)</CardTitle>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E6D8" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#A6937C' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#A6937C' }} />
                <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="waste" stroke="#7A8B74" strokeWidth={5} dot={{ r: 6, fill: '#7A8B74', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="col-span-4 bg-white border-[#E2E6D8] rounded-[48px] p-8 shadow-sm flex flex-col items-center justify-center">
          <CardTitle className="text-xl font-black mb-4">Total Efficiency</CardTitle>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center mt-4 space-y-2">
            <p className="text-3xl font-black text-[#3D4439]">85% Clean</p>
            <p className="text-xs font-bold text-[#A6937C] uppercase tracking-widest">Lifetime Success Rate</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <StatBoard label="Meal Attendance" val="94%" desc="Highly consistent" color="#7A8B74" />
        <StatBoard label="Avg Waste/Meal" val="38g" desc="Excellent range" color="#F2D0A4" textColor="#8C7B65" />
        <StatBoard label="Points Streak" val="12 Days" desc="New Personal Best!" color="#E89F71" />
      </div>
    </div>
  );
}

function StatBoard({ label, val, desc, color, textColor }: any) {
  return (
    <div style={{ backgroundColor: color }} className="rounded-[40px] p-8 text-white shadow-lg transition-transform hover:scale-105">
      <p className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-2" style={{ color: textColor }}>{label}</p>
      <h5 className="text-4xl font-black mb-1" style={{ color: textColor }}>{val}</h5>
      <p className="text-xs font-bold opacity-70" style={{ color: textColor }}>{desc}</p>
    </div>
  );
}

function AdminView({ adminData }: any) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-4 gap-6">
        <AdminStat icon="👥" label="Students Registered" value={adminData?.studentCount || 0} />
        <AdminStat icon="🗑️" label="Total Food Waste" value={`${((adminData?.totalWasteGrams || 0) / 1000).toFixed(1)}kg`} />
        <AdminStat icon="🔮" label="Prep Prediction" value="482 Units" />
        <AdminStat icon="📉" label="Waste Trend" value="-12%" down />
      </div>

      <div className="grid grid-cols-12 gap-8">
        <Card className="col-span-8 bg-white border-[#E2E6D8] rounded-[48px] p-8">
          <CardTitle className="text-xl font-black mb-6">Recent Responses (Real-time)</CardTitle>
          <div className="space-y-2">
            {adminData?.recentActivity?.map((act: any) => (
              <div key={act.id} className="flex items-center justify-between p-4 bg-[#F7F8F3] rounded-2xl">
                <div className="flex items-center gap-3">
                  <Badge className="bg-[#7A8B74]">{act.mealType}</Badge>
                  <span className="font-bold text-sm">Response: <span className={act.willAttend === 'Yes' ? 'text-green-600' : 'text-red-400'}>{act.willAttend}</span></span>
                </div>
                <span className="text-[10px] font-bold text-[#A6937C]">{new Date(act.timestamp).toLocaleTimeString()}</span>
              </div>
            )) || <p className="text-sm text-[#A6937C]">No recent activity.</p>}
          </div>
        </Card>
        
        <Card className="col-span-4 bg-[#FDFBF7] border-[#F2D0A4] rounded-[48px] p-10">
          <CardTitle className="font-black text-xl mb-6 text-[#8C7B65]">AI Recommendations</CardTitle>
          <div className="space-y-6">
            <Recommendation title="Reduce Rice by 15kg" desc="Predicted demand for Lunch is lower than usual based on student responses." />
            <Recommendation title="Increase Dal Preparation" desc="High attendance predicted for Dinner tonight (92%)." />
            <Recommendation title="Survey Student Preferences" desc="Higher waste noted in Snacks (Samosa). Consider alternative options." />
          </div>
        </Card>
      </div>
    </div>
  );
}

function AdminStat({ icon, label, value, down }: any) {
  return (
    <Card className="bg-white border-[#E2E6D8] rounded-[32px] p-6 shadow-sm group hover:border-[#7A8B74] transition-colors">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-[#F7F8F3] rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform">{icon}</div>
        <p className="text-[10px] font-black text-[#A6937C] uppercase tracking-widest">{label}</p>
      </div>
      <p className={`text-4xl font-black ${down ? 'text-[#D9826A]' : 'text-[#3D4439]'}`}>{value}</p>
    </Card>
  );
}

function Recommendation({ title, desc }: any) {
  return (
    <div className="space-y-1">
      <p className="font-black text-[#5A6954] text-sm flex items-center gap-2">
        <span className="w-2 h-2 bg-[#7A8B74] rounded-full"></span> {title}
      </p>
      <p className="text-xs text-[#8C7B65] font-medium leading-relaxed pl-4">{desc}</p>
    </div>
  );
}