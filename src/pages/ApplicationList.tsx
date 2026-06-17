import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Plus, Search, Filter, Building2, Calendar, ChevronRight, FileText, Paperclip } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/common/Badges';
import { format } from 'date-fns';

const applicationStatusLabels: Record<string, string> = {
  submitted: '已提交',
  accepted: '已受理',
  examining: '审查中',
  publication: '公告期',
  granted: '已授权',
  rejected: '已驳回',
};

export default function ApplicationList() {
  const { applications, trademarks, patents } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const getIpName = (ipId: string, ipType: string) => {
    if (ipType === 'trademark') {
      return trademarks.find(t => t.id === ipId)?.name || '未知';
    } else {
      return patents.find(p => p.id === ipId)?.name || '未知';
    }
  };

  const filteredApplications = applications.filter((app) => {
    const ipName = getIpName(app.ipId, app.ipType);
    const matchesSearch =
      ipName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.agency.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesType = typeFilter === 'all' || app.ipType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900">申请跟踪</h1>
            <p className="text-gray-500 mt-1">共 {applications.length} 条申请记录</p>
          </div>
          <Link to="/applications/new" className="btn-primary flex items-center gap-2">
            <Plus size={18} />
            新增申请
          </Link>
        </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索知识产权名称、代理机构..."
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
              <option value="submitted">已提交</option>
              <option value="accepted">已受理</option>
              <option value="examining">审查中</option>
              <option value="publication">公告期</option>
              <option value="granted">已授权</option>
              <option value="rejected">已驳回</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredApplications.length === 0 ? (
            <div className="text-center py-12 text-gray-500">暂无申请记录</div>
          ) : (
            filteredApplications.map((app) => {
              const ipName = getIpName(app.ipId, app.ipType);
              return (
                <div
                  key={app.id}
                  className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${app.ipType === 'trademark' ? 'bg-primary-100' : 'bg-accent-100'}`}>
                        <ClipboardList size={24} className={app.ipType === 'trademark' ? 'text-primary-600' : 'text-accent-600'} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900">{ipName}</h3>
                        <p className="text-sm text-gray-500">
                          {app.ipType === 'trademark' ? '商标申请' : '专利申请'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={app.status} />
                      <ChevronRight size={20} className="text-gray-400" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Building2 size={16} className="text-gray-400" />
                      代理机构：{app.agency}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar size={16} className="text-gray-400" />
                      创建时间：{format(new Date(app.createdAt), 'yyyy-MM-dd')}
                    </div>
                    <div className="text-sm text-gray-600">
                      进度节点：{app.notes.length} 个
                    </div>
                  </div>

                  {app.notes.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">最新进度</h4>
                      <div className="space-y-3">
                        {app.notes.slice(0, 3).map((note) => (
                          <div key={note.id} className="flex items-start gap-3">
                            <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0" />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs text-gray-500">{note.date}</span>
                                {note.fileUrl && (
                                  <a
                                    href={note.fileUrl.startsWith('http') ? note.fileUrl : '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 bg-primary-50 px-2 py-0.5 rounded"
                                  >
                                    <Paperclip size={12} />
                                    {note.fileUrl.split('/').pop() || '查看附件'}
                                  </a>
                                )}
                              </div>
                              <p className="text-sm text-gray-700">{note.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
