import { useAppStore } from '../store/useAppStore';
import {
  Award,
  FileText,
  Users,
  ClipboardList,
  AlertTriangle,
  BellRing,
  ChevronRight,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge, ReminderBadge } from '../components/common/Badges';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';

const COLORS = ['#1e3a5f', '#d4af37', '#059669', '#f59e0b', '#dc2626', '#8b5cf6'];

export default function Dashboard() {
  const { dashboardStats, reminders, trademarks, patents } = useAppStore();

  if (!dashboardStats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  const statsCards = [
    {
      title: '商标总数',
      value: dashboardStats.totalTrademarks,
      icon: Award,
      color: 'bg-primary-500',
      link: '/trademarks',
      trend: '+12%',
    },
    {
      title: '专利总数',
      value: dashboardStats.totalPatents,
      icon: FileText,
      color: 'bg-accent-500',
      link: '/patents',
      trend: '+8%',
    },
    {
      title: '有效授权',
      value: dashboardStats.activeLicenses,
      icon: Users,
      color: 'bg-green-500',
      link: '/licenses',
      trend: '+5%',
    },
    {
      title: '进行中申请',
      value: dashboardStats.pendingApplications,
      icon: ClipboardList,
      color: 'bg-blue-500',
      link: '/applications',
      trend: '待处理',
    },
    {
      title: '待处理侵权',
      value: dashboardStats.openInfringements,
      icon: AlertTriangle,
      color: 'bg-orange-500',
      link: '/infringements',
      trend: '需关注',
    },
    {
      title: '紧急提醒',
      value: dashboardStats.urgentReminders,
      icon: BellRing,
      color: 'bg-red-500',
      link: '/reminders',
      trend: `${dashboardStats.warningReminders} 个预警`,
    },
  ];

  const recentReminders = reminders.slice(0, 5);
  const recentAssets = [...trademarks, ...patents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">知识产权资产总览</h1>
          <p className="text-gray-500 mt-1">
            截至 {format(new Date(), 'yyyy年MM月dd日')} 的知识产权资产状况
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/trademarks/new" className="btn-primary">
            + 新增商标
          </Link>
          <Link to="/patents/new" className="btn-secondary">
            + 新增专利
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statsCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Link
              key={index}
              to={card.link}
              className="card hover:scale-[1.02] transition-transform group"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                    <TrendingUp size={12} />
                    {card.trend}
                  </p>
                </div>
                <div className={`${card.color} p-3 rounded-lg text-white group-hover:scale-110 transition-transform`}>
                  <Icon size={24} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h3 className="font-semibold text-gray-900 mb-4">月度申请趋势</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboardStats.monthlyApplications}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="trademarks" name="商标" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
                <Bar dataKey="patents" name="专利" fill="#d4af37" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">专利类型分布</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dashboardStats.patentsByType}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dashboardStats.patentsByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">即将到期提醒</h3>
            <Link to="/reminders" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              查看全部 <ChevronRight size={16} />
            </Link>
          </div>
          <div className="space-y-3">
            {recentReminders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">暂无到期提醒</div>
            ) : (
              recentReminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        reminder.level === 'urgent' ? 'bg-red-500' : 'bg-amber-500'
                      }`}
                    />
                    <div>
                      <p className="font-medium text-gray-900">{reminder.ipName}</p>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Calendar size={12} />
                        {reminder.expiryDate}
                        {reminder.type === 'license_renewal' && ' (授权续约)'}
                      </p>
                    </div>
                  </div>
                  <ReminderBadge level={reminder.level} daysRemaining={reminder.daysRemaining} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">最近添加的资产</h3>
            <Link to="/trademarks" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              查看全部 <ChevronRight size={16} />
            </Link>
          </div>
          <div className="space-y-3">
            {recentAssets.length === 0 ? (
              <div className="text-center py-8 text-gray-500">暂无资产数据</div>
            ) : (
              recentAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-100 rounded-lg">
                      {asset.type === 'trademark' ? (
                        <Award size={16} className="text-primary-600" />
                      ) : (
                        <FileText size={16} className="text-primary-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{asset.name}</p>
                      <p className="text-sm text-gray-500">{asset.applicationNumber}</p>
                    </div>
                  </div>
                  <StatusBadge status={asset.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">商标类别分布 (Top 5)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dashboardStats.trademarksByClass}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={70}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dashboardStats.trademarksByClass.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">资产状态分布</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboardStats.statusDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={60} />
                <Tooltip />
                <Bar dataKey="value" fill="#1e3a5f" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
