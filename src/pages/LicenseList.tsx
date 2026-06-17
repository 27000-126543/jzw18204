import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Plus, Search, Filter, Edit2, Trash2, Award, Calendar, ChevronRight } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/common/Badges';
import { api } from '../services/api';
import { format } from 'date-fns';

export default function LicenseList() {
  const { licenses, loadLicenses, loadReminders, loadDashboardStats } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filteredLicenses = licenses.filter((lic) => {
    const matchesSearch =
      lic.partnerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lic.trademarkName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lic.scope.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || lic.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (id: string) => {
    try {
      await api.licenses.delete(id);
      await Promise.all([loadLicenses(), loadReminders(), loadDashboardStats()]);
      setDeleteConfirm(null);
    } catch (error) {
      alert('删除失败，请重试');
    }
  };

  const isExpiringSoon = (endDate: string) => {
    const days = Math.ceil((new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return days <= 90 && days > 0;
  };

  const isExpired = (endDate: string) => {
    return new Date(endDate) < new Date();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">授权管理</h1>
          <p className="text-gray-500 mt-1">共 {licenses.length} 条授权记录</p>
        </div>
        <Link to="/licenses/new" className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          新增授权
        </Link>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索合作方、商标名称、授权范围..."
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
              className="select-field w-32"
            >
              <option value="all">全部状态</option>
              <option value="active">有效</option>
              <option value="pending_renewal">待续约</option>
              <option value="expired">已过期</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">商标</th>
                <th className="table-header">合作方</th>
                <th className="table-header">授权范围</th>
                <th className="table-header">授权期限</th>
                <th className="table-header">剩余天数</th>
                <th className="table-header">状态</th>
                <th className="table-header text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLicenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-500">
                    暂无授权记录
                  </td>
                </tr>
              ) : (
                filteredLicenses.map((lic) => {
                  const daysRemaining = Math.ceil(
                    (new Date(lic.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <tr key={lic.id} className="hover:bg-gray-50 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                            <Award size={18} className="text-primary-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{lic.trademarkName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <p className="font-medium text-gray-900">{lic.partnerName}</p>
                      </td>
                      <td className="table-cell">
                        <p className="text-sm text-gray-600 line-clamp-2 max-w-xs">{lic.scope}</p>
                      </td>
                      <td className="table-cell">
                        <p className="text-sm text-gray-600">
                          {format(new Date(lic.startDate), 'yyyy-MM-dd')}
                        </p>
                        <p className="text-sm text-gray-400">至</p>
                        <p className={`text-sm ${isExpired(lic.endDate) ? 'text-red-600' : isExpiringSoon(lic.endDate) ? 'text-amber-600' : ''}`}>
                          {format(new Date(lic.endDate), 'yyyy-MM-dd')}
                        </p>
                      </td>
                      <td className="table-cell">
                        {isExpired(lic.endDate) ? (
                          <span className="text-red-600 font-medium">已过期</span>
                        ) : (
                          <span className={isExpiringSoon(lic.endDate) ? 'text-amber-600 font-medium' : ''}>
                            {daysRemaining} 天
                          </span>
                        )}
                      </td>
                      <td className="table-cell">
                        <StatusBadge status={lic.status} />
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit2 size={16} />
                          </button>
                          {deleteConfirm === lic.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(lic.id)}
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
                              onClick={() => setDeleteConfirm(lic.id)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
