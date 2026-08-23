import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authClient } from '../api/authClient';
import { Truck, ShieldAlert, ArrowRight } from 'lucide-react';

interface RegisterViewProps {
  onSwitchToLogin: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({ onSwitchToLogin }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [role, setRole] = useState<'CUSTOMER' | 'DELIVERY_AGENT' | 'ADMIN'>('CUSTOMER');
  const [companyName, setCompanyName] = useState<string>('');
  const [vehicleType, setVehicleType] = useState<string>('Scooter');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await authClient.register({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        phone: phone.trim(),
        role,
        companyName: role === 'CUSTOMER' ? companyName : undefined,
        vehicleType: role === 'DELIVERY_AGENT' ? vehicleType : undefined,
      });
      login(response);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldClass = "w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none placeholder-slate-400";
  const labelClass = "block text-xs font-medium text-slate-700 mb-1";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F7F8FA]">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-lg p-7 shadow-xs space-y-5">
        <div className="text-center space-y-1">
          <div className="inline-flex p-2 bg-slate-900 text-white rounded mb-2">
            <Truck className="w-5 h-5" />
          </div>
          <h1 className="text-base font-bold text-slate-900 tracking-tight">Register Account</h1>
          <p className="text-xs text-slate-500">Last Mile Delivery Management System</p>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className={labelClass}>Account Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className={fieldClass}
            >
              <option value="CUSTOMER">Customer / Shipper</option>
              <option value="DELIVERY_AGENT">Delivery Agent / Courier</option>
              <option value="ADMIN">System Administrator</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Full Name</label>
            <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Rajesh Kumar" className={fieldClass} />
          </div>

          <div>
            <label className={labelClass}>Email Address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@logistics.com" className={fieldClass} />
          </div>

          <div>
            <label className={labelClass}>Phone</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className={fieldClass + " font-mono"} />
          </div>

          <div>
            <label className={labelClass}>Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={fieldClass} />
          </div>

          {role === 'CUSTOMER' && (
            <div>
              <label className={labelClass}>Company Name (Optional)</label>
              <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Apex Logistics Pvt. Ltd." className={fieldClass} />
            </div>
          )}

          {role === 'DELIVERY_AGENT' && (
            <div>
              <label className={labelClass}>Vehicle Type</label>
              <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} className={fieldClass}>
                <option value="Scooter">Scooter / Motorcycle</option>
                <option value="Van">Cargo Van</option>
                <option value="Truck">Medium Truck</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-1"
          >
            <span>{isSubmitting ? 'Registering...' : 'Complete Registration'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-1 border-t border-slate-100">
          <button onClick={onSwitchToLogin} className="text-xs text-blue-600 hover:text-blue-800 font-medium">
            Already registered? Sign in here
          </button>
        </div>
      </div>
    </div>
  );
};

