import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Truck, LogOut, LayoutDashboard, Package, MapPin, Users, FileText, PlusCircle, CheckSquare } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { user, logout, switchDemoUser } = useAuth();

  const roleBadgeStyle = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'DELIVERY_AGENT':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'CUSTOMER':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-slate-900 text-white rounded flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900 tracking-tight">
                LAST MILE <span className="text-blue-600 font-mono text-xs uppercase font-semibold">TRACKER</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 font-medium">
                Enterprise
              </span>
            </div>
          </div>

          {/* Tab Navigation */}
          {user && (
            <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-md border border-slate-200">
              {user.role === 'CUSTOMER' && (
                <>
                  <button
                    onClick={() => setCurrentTab('new-order')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                      currentTab === 'new-order'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-blue-600" />
                    <span>Create Shipment</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab('my-orders')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                      currentTab === 'my-orders'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5 text-slate-500" />
                    <span>My Shipments</span>
                  </button>
                </>
              )}

              {user.role === 'DELIVERY_AGENT' && (
                <button
                  onClick={() => setCurrentTab('agent-deliveries')}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                    currentTab === 'agent-deliveries'
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <CheckSquare className="w-3.5 h-3.5 text-amber-600" />
                  <span>Assigned Deliveries</span>
                </button>
              )}

              {user.role === 'ADMIN' && (
                <>
                  <button
                    onClick={() => setCurrentTab('admin-dashboard')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                      currentTab === 'admin-dashboard'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-blue-600" />
                    <span>Dashboard</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-orders')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                      currentTab === 'admin-orders'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5 text-slate-500" />
                    <span>Orders</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-zones')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                      currentTab === 'admin-zones'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>Zones &amp; Rates</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-agents')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                      currentTab === 'admin-agents'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    <span>Agents</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab('admin-audit')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${
                      currentTab === 'admin-audit'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    <span>Audit Logs</span>
                  </button>
                </>
              )}
            </nav>
          )}

          {/* Persona Switcher & User Action */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200 text-[11px]">
              <span className="text-slate-500 font-mono px-2 text-[10px] uppercase font-semibold">Persona:</span>
              <button
                onClick={() => switchDemoUser('admin@logistics.com')}
                className={`px-2 py-0.5 rounded font-medium transition-colors ${
                  user?.role === 'ADMIN' ? 'bg-white text-purple-700 border border-purple-200 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Admin
              </button>
              <button
                onClick={() => switchDemoUser('customer@logistics.com')}
                className={`px-2 py-0.5 rounded font-medium transition-colors ${
                  user?.role === 'CUSTOMER' ? 'bg-white text-blue-700 border border-blue-200 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Customer
              </button>
              <button
                onClick={() => switchDemoUser('agent1@logistics.com')}
                className={`px-2 py-0.5 rounded font-medium transition-colors ${
                  user?.role === 'DELIVERY_AGENT' ? 'bg-white text-amber-700 border border-amber-200 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Agent
              </button>
            </div>

            {user && (
              <div className="flex items-center gap-2.5">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-semibold text-slate-900">{user.fullName}</div>
                  <span className={`inline-block px-1.5 py-0.2 text-[10px] font-mono font-semibold rounded border ${roleBadgeStyle(user.role)}`}>
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-1.5 rounded bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Dropdown/Bar */}
        {user && (
          <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-100 bg-slate-50 text-xs overflow-x-auto">
            {user.role === 'CUSTOMER' && (
              <>
                <button
                  onClick={() => setCurrentTab('new-order')}
                  className={`px-3 py-1 rounded font-medium ${currentTab === 'new-order' ? 'bg-white text-blue-700 border border-slate-200 font-semibold' : 'text-slate-600'}`}
                >
                  + Create Shipment
                </button>
                <button
                  onClick={() => setCurrentTab('my-orders')}
                  className={`px-3 py-1 rounded font-medium ${currentTab === 'my-orders' ? 'bg-white text-blue-700 border border-slate-200 font-semibold' : 'text-slate-600'}`}
                >
                  My Shipments
                </button>
              </>
            )}
            {user.role === 'DELIVERY_AGENT' && (
              <button
                onClick={() => setCurrentTab('agent-deliveries')}
                className="px-3 py-1 rounded font-semibold bg-white text-amber-700 border border-slate-200"
              >
                Assigned Deliveries
              </button>
            )}
            {user.role === 'ADMIN' && (
              <>
                <button
                  onClick={() => setCurrentTab('admin-dashboard')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium ${currentTab === 'admin-dashboard' ? 'bg-white text-blue-700 border border-slate-200 font-semibold' : 'text-slate-600'}`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setCurrentTab('admin-orders')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium ${currentTab === 'admin-orders' ? 'bg-white text-blue-700 border border-slate-200 font-semibold' : 'text-slate-600'}`}
                >
                  Orders
                </button>
                <button
                  onClick={() => setCurrentTab('admin-zones')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium ${currentTab === 'admin-zones' ? 'bg-white text-blue-700 border border-slate-200 font-semibold' : 'text-slate-600'}`}
                >
                  Zones
                </button>
                <button
                  onClick={() => setCurrentTab('admin-agents')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium ${currentTab === 'admin-agents' ? 'bg-white text-blue-700 border border-slate-200 font-semibold' : 'text-slate-600'}`}
                >
                  Agents
                </button>
                <button
                  onClick={() => setCurrentTab('admin-audit')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium ${currentTab === 'admin-audit' ? 'bg-white text-blue-700 border border-slate-200 font-semibold' : 'text-slate-600'}`}
                >
                  Audit
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};



