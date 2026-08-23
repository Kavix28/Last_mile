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
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-7 shadow-xl space-y-6">
        {/* Enterprise Brand Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex p-2.5 bg-sky-600 text-white rounded-xl shadow-sm mb-1">
            <Truck className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-100 tracking-tight">
            LASTMILE <span className="text-sky-400 font-mono text-xs">OS</span>
          </h1>
          <p className="text-xs text-slate-400">B2B Logistics Operational Infrastructure</p>
        </div>

        {/* Evaluation Quick Persona Login */}
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
          <span className="text-[10px] font-mono text-slate-400 block font-semibold uppercase tracking-wider text-center">
            Quick Persona Switcher
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => switchDemoUser('admin@logistics.com')}
              className="px-2 py-1.5 rounded-lg bg-purple-950/80 hover:bg-purple-900 border border-purple-800 text-purple-300 text-xs font-semibold transition-all text-center"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => switchDemoUser('customer@logistics.com')}
              className="px-2 py-1.5 rounded-lg bg-sky-950/80 hover:bg-sky-900 border border-sky-800 text-sky-300 text-xs font-semibold transition-all text-center"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => switchDemoUser('agent1@logistics.com')}
              className="px-2 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-800 text-amber-300 text-xs font-semibold transition-all text-center"
            >
              Agent
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@logistics.com"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Console'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-800">
          <button
            onClick={onSwitchToRegister}
            className="text-xs text-sky-400 hover:text-sky-300 font-medium"
          >
            Don't have an account? Register new shipper account
          </button>
        </div>
      </div>
    </div>
  );
};

