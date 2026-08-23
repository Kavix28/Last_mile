import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { CustomerPortal } from './views/CustomerPortal';
import { AgentPortal } from './views/AgentPortal';
import { AdminPortal } from './views/AdminPortal';
import { LoginView } from './views/LoginView';
import { RegisterView } from './views/RegisterView';

const MainContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentTab, setCurrentTab] = useState<string>('');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] text-slate-600 flex items-center justify-center text-xs font-mono">
        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md shadow-sm">
          <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
          <span>Initializing Last Mile Delivery Operations Platform...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    if (authMode === 'register') {
      return <RegisterView onSwitchToLogin={() => setAuthMode('login')} />;
    }
    return <LoginView onSwitchToRegister={() => setAuthMode('register')} />;
  }

  // Set default tabs per user role
  const activeTab = currentTab || (
    user.role === 'ADMIN' ? 'admin-dashboard' :
    user.role === 'DELIVERY_AGENT' ? 'agent-deliveries' : 'new-order'
  );

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900 flex flex-col font-sans antialiased">
      <Navbar currentTab={activeTab} setCurrentTab={setCurrentTab} />

      <main className="flex-1 pb-10">
        {user.role === 'CUSTOMER' && <CustomerPortal activeTab={activeTab} />}
        {user.role === 'DELIVERY_AGENT' && <AgentPortal />}
        {user.role === 'ADMIN' && <AdminPortal activeTab={activeTab} />}
      </main>

      <footer className="bg-white border-t border-slate-200 py-3 px-4 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Last Mile Delivery Management System &copy; 2026. Enterprise Operations Edition.</span>
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span>Status: <strong className="text-emerald-600 font-semibold font-mono">ONLINE</strong></span>
            <span>Region: <strong className="text-slate-600 font-semibold font-mono">ap-south-1 (India)</strong></span>
          </div>
        </div>
      </footer>
    </div>
  );
};


export function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}

export default App;

