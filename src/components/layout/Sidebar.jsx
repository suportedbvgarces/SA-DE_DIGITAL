import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, FileText, Building2, Stethoscope, Pill, BarChart3, ChevronLeft, ChevronRight, ChevronDown, Heart, Menu, X, Settings, LogOut, KeyRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMatriculaAuth, podeVerProntuarios } from '@/lib/MatriculaAuthContext';
const navItems = [
  { path: '/', label: 'Painel', icon: LayoutDashboard }, { path: '/patients', label: 'Pacientes', icon: Users }, { path: '/appointments', label: 'Agendamentos', icon: Calendar }, { path: '/medical-records', label: 'Prontuários', icon: FileText }, { path: '/professionals', label: 'Profissionais', icon: Stethoscope }, { path: '/health-units', label: 'Unidades', icon: Building2 }, { path: '/medications', label: 'Medicamentos', icon: Pill }, { path: '/reports', label: 'Relatórios', icon: BarChart3 },
];
export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, currentUser } = useMatriculaAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(['/settings','/change-password'].includes(location.pathname));
  return (
    <>
      <button onClick={() => setMobileOpen(true)} className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-card rounded-lg shadow-md border border-border"><Menu className="w-5 h-5 text-foreground" /></button>
      {mobileOpen && <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileOpen(false)} />}
      <aside className={cn("fixed top-0 left-0 h-screen bg-sidebar text-sidebar-foreground z-50 flex flex-col transition-all duration-300", collapsed ? "w-[72px]" : "w-64", mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0")}>
        <div className="flex items-center gap-3 px-4 h-16 border-b border-sidebar-border flex-shrink-0">
          <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center flex-shrink-0"><Heart className="w-5 h-5 text-sidebar-primary-foreground" /></div>
          {!collapsed && <div className="overflow-hidden"><h1 className="text-sm font-bold text-sidebar-primary-foreground tracking-tight truncate">Connected</h1><p className="text-[10px] text-sidebar-foreground/60 font-medium tracking-wider uppercase">City</p></div>}
          <button onClick={() => setMobileOpen(false)} className="lg:hidden ml-auto p-1 rounded hover:bg-sidebar-accent"><X className="w-4 h-4" /></button>
        </div>
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navItems.filter((i) => i.path !== '/medical-records' || podeVerProntuarios(currentUser)).map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)} className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200", isActive ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground")}>
                <item.icon className="w-5 h-5 flex-shrink-0" />{!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border px-2 py-3 space-y-1">
          <div className={cn("w-full flex items-center rounded-lg text-sm font-medium transition-all duration-200", location.pathname === '/settings' ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground")}>
            <button onClick={() => { navigate('/settings'); setSettingsOpen(true); setMobileOpen(false); }} className="flex-1 flex items-center gap-3 px-3 py-2.5 min-w-0">
              <Settings className="w-5 h-5 flex-shrink-0" />{!collapsed && <span className="truncate text-left">Configurações</span>}
            </button>
            {!collapsed && <button onClick={() => setSettingsOpen(v => !v)} title={settingsOpen ? 'Recolher' : 'Expandir'} className="px-3 py-2.5"><ChevronDown className={cn("w-4 h-4 transition-transform", settingsOpen && "rotate-180")} /></button>}
          </div>
          {settingsOpen && !collapsed && (
            <div className="ml-4 space-y-1">
              <Link to="/change-password" onClick={() => setMobileOpen(false)} className={cn("flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors", location.pathname === '/change-password' && "bg-sidebar-accent text-sidebar-accent-foreground")}><KeyRound className="w-4 h-4 flex-shrink-0" /><span>Alterar Senha</span></Link>
              <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-destructive/10 hover:text-destructive transition-colors"><LogOut className="w-4 h-4 flex-shrink-0" /><span>Sair</span></button>
            </div>
          )}
        </div>
        <div className="hidden lg:flex items-center justify-center py-3 border-t border-sidebar-border">
          <button onClick={() => setCollapsed(!collapsed)} className="p-2 rounded-lg hover:bg-sidebar-accent transition-colors">{collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}</button>
        </div>
      </aside>
    </>
  );
}
