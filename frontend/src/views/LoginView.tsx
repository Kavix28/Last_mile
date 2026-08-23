import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authClient } from '../api/authClient';
import { Truck, Lock, Mail, ShieldAlert, ArrowRight } from 'lucide-react';

interface LoginViewProps {
  onSwitchToRegister: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onSwitchToRegister }) => {
  const { login, switchDemoUser } = useAuth();
  const [email, setEmail] = useState<string>('customer@logistics.com');
  const [password, setPassword] = useState<string>('CustomerPass123!');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await authClient.login({ email: email.trim(), password });
      login(response);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F7F8FA]">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-lg p-7 shadow-xs space-y-5">
        {/* Brand Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex p-2 bg-slate-900 text-white rounded mb-2">
            <Truck className="w-5 h-5" />
          </div>
          <h1 className="text-base font-bold text-slate-900 tracking-tight">
            LAST MILE <span className="text-blue-600 font-mono text-xs uppercase font-semibold">TRACKER</span>
          </h1>
          <p className="text-xs text-slate-500">Enterprise Logistics Operations System</p>
        </div>

        {/* Demo Persona Quick-Login */}
        <div className="bg-slate-50 p-3 rounded-md border border-slate-200 space-y-2">
          <span className="text-[10px] font-mono text-slate-500 block font-semibold uppercase tracking-wider text-center">
            ⚡ Quick Evaluation Login
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => switchDemoUser('admin@logistics.com')}
              className="px-2 py-1.5 rounded bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 text-xs font-semibold transition-colors text-center"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => switchDemoUser('customer@logistics.com')}
              className="px-2 py-1.5 rounded bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold transition-colors text-center"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => switchDemoUser('agent1@logistics.com')}
              className="px-2 py-1.5 rounded bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 text-xs font-semibold transition-colors text-center"
            >
              Agent
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@logistics.com"
                className="w-full pl-9 pr-3 py-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none placeholder-slate-400 font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none placeholder-slate-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-1 border-t border-slate-100">
          <button
            onClick={onSwitchToRegister}
            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
            Don't have an account? Register new account
          </button>
        </div>
      </div>
    </div>
  );
};

