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
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-sm font-mono">
        Initializing LastMile OS Security Context...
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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar currentTab={activeTab} setCurrentTab={setCurrentTab} />

      <main className="flex-1">
        {user.role === 'CUSTOMER' && <CustomerPortal activeTab={activeTab} />}
        {user.role === 'DELIVERY_AGENT' && <AgentPortal />}
        {user.role === 'ADMIN' && <AdminPortal activeTab={activeTab} />}
      </main>

      <footer className="bg-slate-900 border-t border-slate-800/80 py-4 text-center text-xs text-slate-500 font-mono">
        Last-Mile Delivery Tracker Platform &copy; 2026. Production Quality System.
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
