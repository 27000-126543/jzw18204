import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { FileText, Plus, Search, Edit2, Trash2, Eye, Filter, Lightbulb, Wrench, Palette } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge, RegionBadge, PatentTypeBadge } from '../components/common/Badges';
import { api } from '../services/api';
import { format } from 'date-fns';

const patentTypeIcons: Record<string, React.ElementType> = {
  invention: Lightbulb,
  utility: Wrench,
  design: Palette,
};

export default function PatentList() {
  const { patents, loadPatents, loadReminders, loadDashboardStats } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filteredPatents = patents.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.applicationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.inventor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesType = typeFilter === 'all' || p.patentType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleDelete = async (id: string) => {
    try {
      await api.patents.delete(id);
      await Promise.all([loadPatents(), loadReminders(), loadDashboardStats()]);
      setDeleteConfirm(null);
    } catch (error) {
      alert('删除失败，请重试');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">专利管理</h1>
          <p className="text-gray-500 mt-1">共 {patents.length} 件专利</p>
        </div>
        <Link to="/patents/new" className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          新增专利
        </Link>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索专利名称、申请号、发明人..."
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
              <option value="pending">申请中</option>
              <option value="granted">已授权</option>
              <option value="expired">已过期</option>
              <option value="abandoned">已放弃</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="select-field w-32"
            >
              <option value="all">全部类型</option>
              <option value="invention">发明专利</option>
              <option value="utility">实用新型</option>
              <option value="design">外观设计</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">专利名称</th>
                <th className="table-header">申请号</th>
                <th className="table-header">类型</th>
                <th className="table-header">发明人</th>
                <th className="table-header">地区</th>
                <th className="table-header">申请日</th>
                <th className="table-header">有效期至</th>
                <th className="table-header">状态</th>
                <th className="table-header text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPatents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-gray-500">
                    暂无专利数据
                  </td>
                </tr>
              ) : (
                filteredPatents.map((p) => {
                  const TypeIcon = patentTypeIcons[p.patentType] || FileText;
                  return (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
                            <TypeIcon size={18} className="text-accent-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 line-clamp-1 max-w-xs">{p.name}</p>
                            <p className="text-xs text-gray-500">{p.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell font-mono text-sm">{p.applicationNumber}</td>
                      <td className="table-cell">
                        <PatentTypeBadge type={p.patentType} />
                      </td>
                      <td className="table-cell">{p.inventor}</td>
                      <td className="table-cell">
                        <RegionBadge region={p.region} />
                      </td>
                      <td className="table-cell">{format(new Date(p.applicationDate), 'yyyy-MM-dd')}</td>
                      <td className="table-cell">
                        <span className={new Date(p.expiryDate) < new Date() ? 'text-red-600' : ''}>
                          {format(new Date(p.expiryDate), 'yyyy-MM-dd')}
                        </span>
                      </td>
                      <td className="table-cell">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/patents/${p.id}`}
                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="查看详情"
                          >
                            <Eye size={16} />
                          </Link>
                          <Link
                            to={`/patents/${p.id}/edit`}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="编辑"
                          >
                            <Edit2 size={16} />
                          </Link>
                          {deleteConfirm === p.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(p.id)}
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
                              onClick={() => setDeleteConfirm(p.id)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="删除"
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
