import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Award,
  FileText,
  ClipboardList,
  Users,
  AlertTriangle,
  Bell,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';

const navItems = [
  { path: '/', label: '资产总览', icon: LayoutDashboard },
  { path: '/trademarks', label: '商标管理', icon: Award },
  { path: '/patents', label: '专利管理', icon: FileText },
  { path: '/applications', label: '申请跟踪', icon: ClipboardList },
  { path: '/licenses', label: '授权管理', icon: Users },
  { path: '/infringements', label: '侵权监测', icon: AlertTriangle },
  { path: '/reminders', label: '续费提醒', icon: Bell },
  { path: '/reports', label: '报表中心', icon: BarChart3 },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { reminders } = useAppStore();

  const urgentCount = reminders.filter(r => r.level === 'urgent').length;
  const warningCount = reminders.filter(r => r.level === 'warning').length;

  return (
    <div
      className={`bg-primary-800 text-white h-screen flex flex-col transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="p-4 border-b border-primary-700 flex items-center justify-between">
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-10 h-10 bg-accent-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-primary-900 font-bold text-lg">IP</span>
          </div>
          {!collapsed && (
            <div>
              <h1 className="font-serif font-bold text-lg">知识产权管理</h1>
              <p className="text-xs text-gray-400">Intellectual Property</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded hover:bg-primary-700 transition-colors"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          const hasBadge = item.path === '/reminders' && (urgentCount > 0 || warningCount > 0);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`sidebar-link group relative ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} className="flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
              {hasBadge && !collapsed && (
                <div className="ml-auto flex gap-1">
                  {urgentCount > 0 && (
                    <span className="status-pulse-urgent bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                      {urgentCount}
                    </span>
                  )}
                  {warningCount > 0 && (
                    <span className="bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                      {warningCount}
                    </span>
                  )}
                </div>
              )}
              {hasBadge && collapsed && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center status-pulse-urgent">
                  {urgentCount + warningCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-primary-700">
        <button className="sidebar-link w-full">
          <Settings size={20} className="flex-shrink-0" />
          {!collapsed && <span>系统设置</span>}
        </button>
      </div>
    </div>
  );
}
