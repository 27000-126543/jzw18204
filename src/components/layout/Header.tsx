import { Bell, Search, User, ChevronDown } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function Header() {
  const { reminders } = useAppStore();
  const [showNotifications, setShowNotifications] = useState(false);

  const urgentReminders = reminders.filter(r => r.level === 'urgent');
  const recentReminders = reminders.slice(0, 5);

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-96 max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="搜索商标、专利、申请号..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Bell size={20} className="text-gray-600" />
            {urgentReminders.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center status-pulse-urgent">
                {urgentReminders.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50 animate-fade-in">
              <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                <h3 className="font-semibold text-gray-800">待办提醒</h3>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {recentReminders.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">暂无提醒</div>
                ) : (
                  recentReminders.map((reminder) => (
                    <Link
                      key={reminder.id}
                      to="/reminders"
                      onClick={() => setShowNotifications(false)}
                      className="block px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                            reminder.level === 'urgent' ? 'bg-red-500' : 'bg-amber-500'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {reminder.ipName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {reminder.type === 'expiry' ? '有效期到期' : '授权续约'} - 剩余{' '}
                            {reminder.daysRemaining} 天
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
              <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
                <Link
                  to="/reminders"
                  onClick={() => setShowNotifications(false)}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  查看全部提醒
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
          <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center">
            <User size={18} className="text-primary-600" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-900">管理员</p>
            <p className="text-xs text-gray-500">知识产权管理</p>
          </div>
          <ChevronDown size={16} className="text-gray-400" />
        </div>
      </div>
    </header>
  );
}
