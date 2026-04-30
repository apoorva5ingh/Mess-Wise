import React, { useState } from 'react';
import { trpc } from '../../lib/trpc';
import { toast } from 'sonner';

export function Login({ onLogin }: any) {
  const [email, setEmail] = useState('student@mess.com');
  const [password, setPassword] = useState('student123');
  const [isAdmin, setIsAdmin] = useState(false);

  // In a real app we'd have a setup or registration, for demo we pre-populate
  const loginMutation = trpc.login.useMutation({
    onSuccess: (user) => {
      onLogin(user);
      toast.success(`Welcome back, ${user.name}`);
    },
    onError: () => {
      toast.error("Invalid credentials. Try admin@mess.com / admin123");
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen bg-[#F7F8F3] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-[#E2E6D8] rounded-[48px] p-12 shadow-sm">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-[#7A8B74] rounded-2xl flex items-center justify-center text-3xl mb-4">
            <span className="text-white">🌱</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">MessWise</h1>
          <p className="text-[#A6937C] text-sm mt-1">Smart Mess Tracking System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-[#8C7B65] mb-2">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-6 py-4 bg-[#F7F8F3] border border-[#E2E6D8] rounded-2xl focus:outline-none focus:border-[#7A8B74] transition-colors"
              placeholder="name@university.edu"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-[#8C7B65] mb-2">Security Key</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-6 py-4 bg-[#F7F8F3] border border-[#E2E6D8] rounded-2xl focus:outline-none focus:border-[#7A8B74] transition-colors"
              placeholder="••••••••"
            />
          </div>

          <div className="flex items-center gap-2 px-1">
             <input 
                type="checkbox" 
                id="admin-mode" 
                checked={isAdmin}
                onChange={() => {
                  setIsAdmin(!isAdmin);
                  if(!isAdmin) {
                    setEmail('admin@mess.com');
                    setPassword('admin123');
                  } else {
                    setEmail('student@mess.com');
                    setPassword('student123');
                  }
                }}
                className="w-4 h-4 accent-[#7A8B74]"
             />
             <label htmlFor="admin-mode" className="text-xs font-bold text-[#A6937C] cursor-pointer">Login as Administrator</label>
          </div>

          <button 
            type="submit"
            className="w-full py-5 bg-[#3D4439] text-white rounded-2xl font-bold text-lg hover:bg-black transition-colors shadow-lg shadow-[#3D443915]"
          >
            Enter Dashboard
          </button>
        </form>

        <p className="text-center text-[10px] text-[#A6937C] mt-8 uppercase font-medium tracking-widest">
            A sustainable campus initiative
        </p>
      </div>
    </div>
  );
}
