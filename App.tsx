import { useEffect, useState } from 'react';
import {
  Building2,
  ClipboardList,
  Factory,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  TrendingUp,
  Truck,
  Upload,
  Warehouse,
  X,
} from 'lucide-react';
import { apiFetch, setAuthToken } from './api.ts';
import { BranchesModule } from './components/BranchesModule.tsx';
import { DashboardModule } from './components/DashboardModule.tsx';
import { DataUploadModule } from './components/DataUploadModule.tsx';
import { DistributionModule } from './components/DistributionModule.tsx';
import { ForecastingModule } from './components/ForecastingModule.tsx';
import { InventoryModule } from './components/InventoryModule.tsx';
import { LoginView } from './components/LoginView.tsx';
import { ProductionPlanModule } from './components/ProductionPlanModule.tsx';
import { ReportsModule } from './components/ReportsModule.tsx';
import { UsersModule } from './components/UsersModule.tsx';
import type { AuthUser, MetaResponse, UserRole } from './types.ts';

interface NavItem {
  id: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'production_manager', 'branch_manager'] },
  { id: 'forecasting', label: 'Demand Forecasting', icon: TrendingUp, roles: ['admin', 'production_manager', 'branch_manager'] },
  { id: 'planning', label: 'Production Planning', icon: ClipboardList, roles: ['admin', 'production_manager', 'branch_manager'] },
  { id: 'inventory', label: 'Inventory & Storage', icon: Warehouse, roles: ['admin', 'production_manager', 'branch_manager'] },
  { id: 'branches', label: 'Branch Management', icon: Building2, roles: ['admin', 'production_manager', 'branch_manager'] },
  { id: 'distribution', label: 'Smart Distribution', icon: Truck, roles: ['admin', 'production_manager'] },
  { id: 'upload', label: 'Data Upload', icon: Upload, roles: ['admin', 'production_manager', 'branch_manager'] },
  { id: 'reports', label: 'Reports & Analytics', icon: FileBarChart2, roles: ['admin', 'production_manager', 'branch_manager'] },
  { id: 'users', label: 'Access Control', icon: Shield, roles: ['admin'] },
];

const ROLE_DISPLAY: Record<UserRole, string> = {
  admin: 'Admin',
  production_manager: 'Production Manager',
  branch_manager: 'Branch Manager',
};

export default function App() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [meta, setMeta] = useState<MetaResponse>({
    products: [],
    branches: [],
    datasetInfo: { demoRecords: 0, uploadedRecords: 0, hasDemoData: false },
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function refreshAuthStatus() {
    setCheckingAuth(true);
    try {
      const status = await apiFetch<{ needsSetup: boolean }>('/api/auth/status');
      setNeedsSetup(status.needsSetup);
    } catch {
      setNeedsSetup(false);
    } finally {
      setCheckingAuth(false);
    }
  }

  async function refreshMeta() {
    try {
      const res = await apiFetch<MetaResponse>('/api/meta');
      setMeta(res);
    } catch {
      // ignore if signed out
    }
  }

  useEffect(() => {
    refreshAuthStatus();
  }, []);

  useEffect(() => {
    if (user) {
      refreshMeta();
    }
  }, [user]);

  function handleSignOut() {
    setAuthToken(null);
    setUser(null);
    setActiveTab('dashboard');
    refreshAuthStatus();
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-600">
        Loading TrackFlow workspace...
      </div>
    );
  }

  if (!user) {
    return <LoginView needsSetup={needsSetup} onAuthenticated={(u) => setUser(u)} />;
  }

  const allowedNav = NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  const currentNav = allowedNav.find((n) => n.id === activeTab) || allowedNav[0];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0">
            <Factory className="w-4 h-4" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">TrackFlow</span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            const active = currentNav.id === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="text-xs text-slate-500">
            <div className="font-semibold text-slate-800 truncate">{user.name}</div>
            <div className="truncate">
              {ROLE_DISPLAY[user.role]}
              {user.branch_name ? ` · ${user.branch_name}` : ''}
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 max-w-full bg-white h-full border-r border-slate-200 flex flex-col z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-700 text-white flex items-center justify-center">
                  <Factory className="w-4 h-4" />
                </div>
                <span className="font-bold text-slate-900">TrackFlow</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {allowedNav.map((item) => {
                const Icon = item.icon;
                const active = currentNav.id === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg cursor-pointer ${
                      active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">
                TrackFlow / {currentNav.label}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {meta.datasetInfo.hasDemoData ? 'Demo Data Included' : 'Custom Uploaded Dataset'} ·{' '}
                {meta.branches.length} {meta.branches.length === 1 ? 'Branch' : 'Branches'} ·{' '}
                {meta.products.length} Products
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-600 whitespace-nowrap">
              {ROLE_DISPLAY[user.role]}
              {user.branch_name ? ` (${user.branch_name})` : ''}
            </span>
            <button
              onClick={() => setActiveTab('upload')}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Upload Data
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {currentNav.id === 'dashboard' && <DashboardModule onNavigate={setActiveTab} />}
          {currentNav.id === 'forecasting' && (
            <ForecastingModule products={meta.products} branches={meta.branches} user={user} />
          )}
          {currentNav.id === 'planning' && (
            <ProductionPlanModule branches={meta.branches} user={user} />
          )}
          {currentNav.id === 'inventory' && <InventoryModule />}
          {currentNav.id === 'branches' && (
            <BranchesModule user={user} onBranchesChanged={refreshMeta} />
          )}
          {currentNav.id === 'distribution' && <DistributionModule />}
          {currentNav.id === 'upload' && (
            <DataUploadModule
              user={user}
              datasetInfo={meta.datasetInfo}
              onDataCommitted={refreshMeta}
            />
          )}
          {currentNav.id === 'reports' && <ReportsModule />}
          {currentNav.id === 'users' && (
            <UsersModule currentUser={user} branches={meta.branches} />
          )}
        </main>
      </div>
    </div>
  );
}
