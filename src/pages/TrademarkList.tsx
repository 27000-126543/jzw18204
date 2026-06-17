import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Plus, Search, Edit2, Trash2, Eye, Filter, AlertTriangle, Clock } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge, RegionBadge } from '../components/common/Badges';
import { api } from '../services/api';
import { format } from 'date-fns';

export default function TrademarkList() {
  const { trademarks, reminders, handledReminders, snoozedReminders, loadTrademarks, loadReminders, loadDashboardStats, isIpReminderHandled, isIpReminderSnoozed } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filteredTrademarks = trademarks.filter((tm) => {
    const matchesSearch =
      tm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tm.applicationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tm.registrationNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || tm.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (id: string) => {
    try {
      await api.trademarks.delete(id);
      await Promise.all([loadTrademarks(), loadReminders(), loadDashboardStats()]);
      setDeleteConfirm(null);
    } catch (error) {
      alert('删除失败，请重试');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">商标管理</h1>
          <p className="text-gray-500 mt-1">共 {trademarks.length} 件商标</p>
        </div>
        <Link to="/trademarks/new" className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          新增商标
        </Link>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索商标名称、申请号、注册号..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select-field w-40"
            >
              <option value="all">全部状态</option>
              <option value="pending">申请中</option>
              <option value="granted">已授权</option>
              <option value="expired">已过期</option>
              <option value="abandoned">已放弃</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">商标名称</th>
                <th className="table-header">申请号</th>
                <th className="table-header">注册号</th>
                <th className="table-header">类别</th>
                <th className="table-header">地区</th>
                <th className="table-header">申请日</th>
                <th className="table-header">有效期至</th>
                <th className="table-header">状态</th>
                <th className="table-header text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredTrademarks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-gray-500">
                    暂无商标数据
                  </td>
                </tr>
              ) : (
                filteredTrademarks.map((tm) => (
                  <tr key={tm.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                          <Award size={18} className="text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{tm.name}</p>
                          <p className="text-xs text-gray-500">{tm.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell font-mono text-sm">{tm.applicationNumber}</td>
                    <td className="table-cell font-mono text-sm">
                      {tm.registrationNumber || '-'}
                    </td>
                    <td className="table-cell">
                      <div className="flex flex-wrap gap-1">
                        {tm.trademarkClass.slice(0, 2).map((cls) => (
                          <span key={cls} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                            {cls}
                          </span>
                        ))}
                        {tm.trademarkClass.length > 2 && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                            +{tm.trademarkClass.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <RegionBadge region={tm.region} />
                    </td>
                    <td className="table-cell">{format(new Date(tm.applicationDate), 'yyyy-MM-dd')}</td>
                    <td className="table-cell">
                      {tm.expiryDate ? (
                        <div className="flex items-center gap-2">
                          <span className={new Date(tm.expiryDate) < new Date() ? 'text-red-600' : ''}>
                            {format(new Date(tm.expiryDate), 'yyyy-MM-dd')}
                          </span>
                          {reminders.filter(r => r.ipId === tm.id && r.ipType === 'trademark' && !isIpReminderHandled(tm.id, 'trademark') && !isIpReminderSnoozed(tm.id, 'trademark')).map(r => (
                            <Link
                              key={r.id}
                              to={`/trademarks/${tm.id}`}
                              className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded ${
                                r.level === 'urgent'
                                  ? 'bg-red-100 text-red-700 status-pulse-urgent'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                              title={`${r.level === 'urgent' ? '紧急' : '预警'}：剩余${r.daysRemaining}天`}
                            >
                              {r.level === 'urgent' ? <AlertTriangle size={12} /> : <Clock size={12} />}
                              {r.daysRemaining}天
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="table-cell">
                      <StatusBadge status={tm.status} />
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/trademarks/${tm.id}`}
                          className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          title="查看详情"
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          to={`/trademarks/${tm.id}/edit`}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="编辑"
                        >
                          <Edit2 size={16} />
                        </Link>
                        {deleteConfirm === tm.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(tm.id)}
                              className="text-xs text-red-600 hover:text-red-700"
                            >
                              确认
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(null)}
                              className="text-xs text-gray-500 hover:text-gray-700"
                            >
                              取消
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirm(tm.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="删除"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
