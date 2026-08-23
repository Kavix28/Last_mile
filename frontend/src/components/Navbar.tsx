import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Truck, LogOut } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { user, logout, switchDemoUser } = useAuth();

  const roleColor = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-950/80 text-purple-300 border-purple-800/80';
      case 'DELIVERY_AGENT':
        return 'bg-amber-950/80 text-amber-300 border-amber-800/80';
      case 'CUSTOMER':
        return 'bg-sky-950/80 text-sky-300 border-sky-800/80';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-800';
    }
  };

  return (
    <header className="bg-slate-950 border-b border-slate-800/80 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Enterprise Logistics Branding */}
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-sky-600 text-white rounded-lg shadow-sm">
              <Truck className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-slate-100 tracking-tight">
                LASTMILE <span className="text-sky-400 font-mono text-xs uppercase ml-0.5">OS</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                PROD v1.0
              </span>
            </div>
          </div>

          {/* Operational Navigation Tabs */}
          {user && (
            <nav className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
              {user.role === 'CUSTOMER' && (
                <>
                  <button
                    onClick={() => setCurrentTab('new-order')}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                      currentTab === 'new-order'
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    + Create Shipment
                  </button>
                  <button
                    onClick={() => setCurrentTab('my-orders')}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                      currentTab === 'my-orders'
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    My Shipments
                  </button>
                </>
              )}

              {user.role === 'DELIVERY_AGENT' && (
                <button
                  onClick={() => setCurrentTab('agent-deliveries')}
                  className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                    currentTab === 'agent-deliveries'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  Assigned Deliveries
                </button>
              )}

              {user.role === 'ADMIN' && (
                <>
                  <button
                    onClick={() => setCurrentTab('admin-dashboard')}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                      currentTab === 'admin-dashboard'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    Analytics Dashboard
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-orders')}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                      currentTab === 'admin-orders'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    All Orders
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-zones')}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                      currentTab === 'admin-zones'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    Zones & Rates
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-agents')}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                      currentTab === 'admin-agents'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    Agent Roster
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-audit')}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                      currentTab === 'admin-audit'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    Audit Logs
                  </button>
                </>
              )}
            </nav>
          )}

          {/* Persona Switcher & Profile Controls */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-[11px]">
              <span className="text-slate-500 font-mono px-1.5">Switch Persona:</span>
              <button
                onClick={() => switchDemoUser('admin@logistics.com')}
                className={`px-2 py-0.5 rounded font-semibold transition-all ${
                  user?.role === 'ADMIN' ? 'bg-purple-900/80 text-purple-200 border border-purple-700' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Admin
              </button>
              <button
                onClick={() => switchDemoUser('customer@logistics.com')}
                className={`px-2 py-0.5 rounded font-semibold transition-all ${
                  user?.role === 'CUSTOMER' ? 'bg-sky-900/80 text-sky-200 border border-sky-700' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Customer
              </button>
              <button
                onClick={() => switchDemoUser('agent1@logistics.com')}
                className={`px-2 py-0.5 rounded font-semibold transition-all ${
                  user?.role === 'DELIVERY_AGENT' ? 'bg-amber-900/80 text-amber-200 border border-amber-700' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Agent 1
              </button>
            </div>

            {user && (
              <div className="flex items-center gap-2.5">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-medium text-slate-200">{user.fullName}</div>
                  <span className={`inline-block px-1.5 py-0.2 text-[10px] font-mono font-semibold rounded border ${roleColor(user.role)}`}>
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 border border-slate-800 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

