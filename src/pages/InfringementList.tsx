import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Plus, Search, Filter, Edit2, Trash2, Calendar, User, FileText } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/common/Badges';
import { api } from '../services/api';
import { format } from 'date-fns';

const infringementStatusColors: Record<string, string> = {
  investigating: 'badge-warning',
  letter_sent: 'badge-info',
  litigation: 'badge-danger',
  settled: 'badge-success',
  closed: 'badge-secondary',
};

export default function InfringementList() {
  const { infringements, loadInfringements, loadDashboardStats, trademarks, patents } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const getIpName = (ipId: string, ipType: string) => {
    if (ipType === 'trademark') {
      return trademarks.find(t => t.id === ipId)?.name || '未知';
    } else {
      return patents.find(p => p.id === ipId)?.name || '未知';
    }
  };

  const filteredInfringements = infringements.filter((inf) => {
    const ipName = getIpName(inf.ipId, inf.ipType);
    const matchesSearch =
      ipName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inf.infringer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inf.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inf.status === statusFilter;
    const matchesType = typeFilter === 'all' || inf.ipType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleDelete = async (id: string) => {
    try {
      await api.infringements.delete(id);
      await Promise.all([loadInfringements(), loadDashboardStats()]);
      setDeleteConfirm(null);
    } catch (error) {
      alert('删除失败，请重试');
    }
  };

  const openCases = infringements.filter(i => ['investigating', 'letter_sent', 'litigation'].includes(i.status)).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">侵权监测</h1>
          <p className="text-gray-500 mt-1">
            共 {infringements.length} 条线索，其中 <span className="text-red-600 font-medium">{openCases}</span> 条待处理
          </p>
        </div>
        <Link to="/infringements/new" className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          新增线索
        </Link>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索知识产权、侵权方、描述..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="select-field w-32"
            >
              <option value="all">全部类型</option>
              <option value="trademark">商标</option>
              <option value="patent">专利</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select-field w-32"
            >
              <option value="all">全部状态</option>
              <option value="investigating">调查中</option>
              <option value="letter_sent">已发函</option>
              <option value="litigation">已起诉</option>
              <option value="settled">已和解</option>
              <option value="closed">已结案</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredInfringements.length === 0 ? (
            <div className="text-center py-12 text-gray-500">暂无侵权线索</div>
          ) : (
            filteredInfringements.map((inf) => {
              const ipName = getIpName(inf.ipId, inf.ipType);
              return (
                <div
                  key={inf.id}
                  className={`border rounded-xl p-5 hover:shadow-md transition-all ${
                    ['investigating', 'letter_sent', 'litigation'].includes(inf.status)
                      ? 'border-amber-200 bg-amber-50/30'
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${
                        inf.ipType === 'trademark' ? 'bg-primary-100' : 'bg-accent-100'
                      }`}>
                        <AlertTriangle size={24} className={
                          inf.ipType === 'trademark' ? 'text-primary-600' : 'text-accent-600'
                        } />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{ipName}</h3>
                        <p className="text-sm text-gray-500">
                          {inf.ipType === 'trademark' ? '商标' : '专利'}侵权
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`badge ${infringementStatusColors[inf.status]}`}>
                        {inf.status === 'investigating' ? '调查中' :
                         inf.status === 'letter_sent' ? '已发函' :
                         inf.status === 'litigation' ? '已起诉' :
                         inf.status === 'settled' ? '已和解' : '已结案'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        {deleteConfirm === inf.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(inf.id)}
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
                            onClick={() => setDeleteConfirm(inf.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User size={16} className="text-gray-400" />
                      侵权方：{inf.infringer}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar size={16} className="text-gray-400" />
                      发现日期：{format(new Date(inf.foundDate), 'yyyy-MM-dd')}
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-4 border border-gray-100">
                    <div className="flex items-start gap-2 text-sm">
                      <FileText size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-gray-700">{inf.description}</p>
                        {inf.notes && (
                          <p className="text-gray-500 mt-2 pt-2 border-t border-gray-100">
                            <span className="font-medium">处理备注：</span>{inf.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
