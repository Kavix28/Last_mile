import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Truck, User, LogOut, Shield, Package, UserCheck } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { user, logout, switchDemoUser } = useAuth();

  const roleColor = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-950 text-purple-300 border-purple-800';
      case 'DELIVERY_AGENT':
        return 'bg-amber-950 text-amber-300 border-amber-800';
      case 'CUSTOMER':
        return 'bg-blue-950 text-blue-300 border-blue-800';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-sky-600 to-indigo-600 rounded-xl shadow-lg shadow-sky-500/20 text-white">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg font-extrabold bg-gradient-to-r from-sky-400 to-indigo-300 bg-clip-text text-transparent">
                LASTMILE OS
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                PROD v1.0
              </span>
            </div>
          </div>

          {/* Navigation Links for Active User Role */}
          {user && (
            <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800/80">
              {user.role === 'CUSTOMER' && (
                <>
                  <button
                    onClick={() => setCurrentTab('new-order')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      currentTab === 'new-order'
                        ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    + Create Shipment
                  </button>
                  <button
                    onClick={() => setCurrentTab('my-orders')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      currentTab === 'my-orders'
                        ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    My Shipments
                  </button>
                </>
              )}

              {user.role === 'DELIVERY_AGENT' && (
                <>
                  <button
                    onClick={() => setCurrentTab('agent-deliveries')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      currentTab === 'agent-deliveries'
                        ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    Assigned Deliveries
                  </button>
                </>
              )}

              {user.role === 'ADMIN' && (
                <>
                  <button
                    onClick={() => setCurrentTab('admin-dashboard')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      currentTab === 'admin-dashboard'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    Analytics Dashboard
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-orders')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      currentTab === 'admin-orders'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    All Orders
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-zones')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      currentTab === 'admin-zones'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    Zones & Rates
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-agents')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      currentTab === 'admin-agents'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    Agent Roster
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-audit')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      currentTab === 'admin-audit'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    Audit Logs
                  </button>
                </>
              )}
            </nav>
          )}

          {/* Quick Demo Role Switcher & User Profile */}
          <div className="flex items-center gap-3">
            {/* Demo Persona Quick Switcher */}
            <div className="hidden lg:flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
              <span className="text-slate-500 font-mono px-2">Demo:</span>
              <button
                onClick={() => switchDemoUser('admin@logistics.com')}
                className={`px-2 py-1 rounded font-semibold transition-all ${
                  user?.role === 'ADMIN' ? 'bg-purple-900/60 text-purple-200 border border-purple-700' : 'text-slate-400 hover:text-white'
                }`}
              >
                Admin
              </button>
              <button
                onClick={() => switchDemoUser('customer@logistics.com')}
                className={`px-2 py-1 rounded font-semibold transition-all ${
                  user?.role === 'CUSTOMER' ? 'bg-blue-900/60 text-blue-200 border border-blue-700' : 'text-slate-400 hover:text-white'
                }`}
              >
                Customer
              </button>
              <button
                onClick={() => switchDemoUser('agent1@logistics.com')}
                className={`px-2 py-1 rounded font-semibold transition-all ${
                  user?.role === 'DELIVERY_AGENT' ? 'bg-amber-900/60 text-amber-200 border border-amber-700' : 'text-slate-400 hover:text-white'
                }`}
              >
                Agent 1
              </button>
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-semibold text-slate-200">{user.fullName}</div>
                  <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded border ${roleColor(user.role)}`}>
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={logout}
                  title="Log out"
                  className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 border border-slate-700 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
};
