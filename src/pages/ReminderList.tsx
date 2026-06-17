import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, AlertTriangle, Clock, Filter, Calendar, Award, FileText, Users, CheckCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { format } from 'date-fns';

export default function ReminderList() {
  const { reminders, loadReminders, loadDashboardStats } = useAppStore();
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [handledReminders, setHandledReminders] = useState<Set<string>>(new Set());
  const [snoozedReminders, setSnoozedReminders] = useState<Set<string>>(new Set());

  const filteredReminders = reminders.filter((r) => {
    if (handledReminders.has(r.id) || snoozedReminders.has(r.id)) return false;
    const matchesLevel = levelFilter === 'all' || r.level === levelFilter;
    const matchesType = typeFilter === 'all' || r.type === typeFilter;
    return matchesLevel && matchesType;
  });

  const activeReminders = reminders.filter(r => !handledReminders.has(r.id) && !snoozedReminders.has(r.id));
  const urgentCount = activeReminders.filter(r => r.level === 'urgent').length;
  const warningCount = activeReminders.filter(r => r.level === 'warning').length;
  const handledCount = handledReminders.size;
  const snoozedCount = snoozedReminders.size;

  const getReminderLink = (reminder: typeof reminders[0]) => {
    if (reminder.type === 'license_renewal' && reminder.relatedId) {
      return `/licenses`;
    }
    return `/${reminder.ipType === 'trademark' ? 'trademarks' : 'patents'}/${reminder.ipId}`;
  };

  const handleMarkHandled = (id: string) => {
    setHandledReminders(prev => new Set(prev).add(id));
  };

  const handleSnooze = (id: string) => {
    setSnoozedReminders(prev => new Set(prev).add(id));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">续费提醒</h1>
          <p className="text-gray-500 mt-1">
            共 {reminders.length} 条提醒，<span className="text-red-600 font-medium">{urgentCount} 条紧急</span>，
            <span className="text-amber-600 font-medium"> {warningCount} 条预警</span>
            {handledCount > 0 && <span className="text-green-600 font-medium">，{handledCount} 条已处理</span>}
            {snoozedCount > 0 && <span className="text-gray-500">，{snoozedCount} 条稍后提醒</span>}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-medium">紧急提醒</p>
              <p className="text-3xl font-bold text-red-700 mt-1">{urgentCount}</p>
              <p className="text-xs text-red-500 mt-1">30天内到期</p>
            </div>
            <div className="p-3 bg-red-500 rounded-xl">
              <AlertTriangle size={28} className="text-white status-pulse-urgent" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-600 font-medium">预警提醒</p>
              <p className="text-3xl font-bold text-amber-700 mt-1">{warningCount}</p>
              <p className="text-xs text-amber-500 mt-1">90天内到期</p>
            </div>
            <div className="p-3 bg-amber-500 rounded-xl">
              <Clock size={28} className="text-white" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">已处理</p>
              <p className="text-3xl font-bold text-green-700 mt-1">{handledCount}</p>
              <p className="text-xs text-green-500 mt-1">已标记处理{snoozedCount > 0 ? `，${snoozedCount}条稍后提醒` : ''}</p>
            </div>
            <div className="p-3 bg-green-500 rounded-xl">
              <CheckCircle size={28} className="text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex items-center gap-2 ml-auto">
            <Filter size={18} className="text-gray-400" />
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="select-field w-32"
            >
              <option value="all">全部级别</option>
              <option value="urgent">紧急（30天内）</option>
              <option value="warning">预警（90天内）</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="select-field w-40"
            >
              <option value="all">全部类型</option>
              <option value="expiry">有效期到期</option>
              <option value="license_renewal">授权续约</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredReminders.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-500" />
              </div>
              <p className="text-gray-500">暂无到期提醒，所有知识产权状态良好</p>
            </div>
          ) : (
            filteredReminders.map((reminder) => (
              <div
                key={reminder.id}
                className={`border rounded-xl p-5 transition-all hover:shadow-md ${
                  reminder.level === 'urgent'
                    ? 'border-red-200 bg-red-50/50'
                    : 'border-amber-200 bg-amber-50/50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <Link
                      to={getReminderLink(reminder)}
                      className={`p-3 rounded-xl block ${
                        reminder.level === 'urgent' ? 'bg-red-500' : 'bg-amber-500'
                      }`}
                    >
                      {reminder.type === 'expiry' ? (
                        reminder.ipType === 'trademark' ? (
                          <Award size={24} className="text-white" />
                        ) : (
                          <FileText size={24} className="text-white" />
                        )
                      ) : (
                        <Users size={24} className="text-white" />
                      )}
                    </Link>
                    <div>
                      <Link
                        to={getReminderLink(reminder)}
                        className="font-semibold text-lg text-gray-900 hover:text-primary-600 transition-colors"
                      >
                        {reminder.ipName}
                      </Link>
                      <p className="text-sm text-gray-500 mt-1">
                        {reminder.type === 'expiry'
                          ? `${reminder.ipType === 'trademark' ? '商标' : '专利'}有效期即将到期`
                          : '商标授权即将到期，需要续约'}
                      </p>
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar size={16} className="text-gray-400" />
                          到期日期：{format(new Date(reminder.expiryDate), 'yyyy年MM月dd日')}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold ${
                        reminder.level === 'urgent'
                          ? 'bg-red-500 text-white status-pulse-urgent'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      <BellRing size={18} />
                      剩余 {reminder.daysRemaining} 天
                    </div>
                    <div className="mt-3 flex gap-2 justify-end">
                      <button
                        onClick={() => handleSnooze(reminder.id)}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        稍后提醒
                      </button>
                      <button
                        onClick={() => handleMarkHandled(reminder.id)}
                        className="px-4 py-2 bg-white border border-green-300 text-green-700 rounded-lg text-sm font-medium hover:bg-green-50 transition-colors"
                      >
                        标记已处理
                      </button>
                      <Link
                        to={getReminderLink(reminder)}
                        className="px-4 py-2 bg-primary-600 rounded-lg text-sm font-medium text-white hover:bg-primary-700 transition-colors"
                      >
                        查看详情
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
