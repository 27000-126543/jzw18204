import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Paperclip, Calendar, Building2, Clock, Save, ExternalLink, X, Download } from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/common/Badges';
import { format } from 'date-fns';
import type { Application, ApplicationNote } from '../../shared/types';

const applicationStatusLabels: Record<string, string> = {
  submitted: '已提交',
  accepted: '已受理',
  examining: '审查中',
  publication: '公告期',
  granted: '已授权',
  rejected: '已驳回',
};

export default function ApplicationDetail() {
  const { id } = useParams<{ id: string }>();
  const { trademarks, patents, loadApplications, loadDashboardStats } = useAppStore();

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingNote, setSavingNote] = useState(false);
  const [newNote, setNewNote] = useState({ content: '', date: format(new Date(), 'yyyy-MM-dd'), fileUrl: '' });
  const [previewFile, setPreviewFile] = useState<{ url: string; name: string } | null>(null);

  useEffect(() => {
    if (id) loadApplication();
  }, [id]);

  const loadApplication = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await api.applications.getById(id);
      setApplication(data);
    } catch {
      alert('加载申请详情失败');
    } finally {
      setLoading(false);
    }
  };

  const getIpInfo = () => {
    if (!application) return null;
    if (application.ipType === 'trademark') {
      const tm = trademarks.find(t => t.id === application.ipId);
      return tm ? { name: tm.name, number: tm.applicationNumber, region: tm.region } : null;
    }
    const pt = patents.find(p => p.id === application.ipId);
    return pt ? { name: pt.name, number: pt.applicationNumber, region: pt.region } : null;
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['pdf'].includes(ext || '')) return '📄';
    if (['doc', 'docx'].includes(ext || '')) return '📝';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) return '🖼️';
    if (['zip', 'rar', '7z'].includes(ext || '')) return '📦';
    return '📎';
  };

  const handleFileClick = (fileUrl: string) => {
    const fileName = fileUrl.split('/').pop() || fileUrl;
    if (fileUrl.startsWith('http') || fileUrl.startsWith('/api/')) {
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
    } else {
      setPreviewFile({ url: fileUrl, name: fileName });
    }
  };

  const handleAddNote = async () => {
    if (!id || !newNote.content.trim()) return;
    try {
      setSavingNote(true);
      await api.applications.addNote(id, newNote.content, newNote.fileUrl || undefined, newNote.date);
      await loadApplication();
      await Promise.all([loadApplications(), loadDashboardStats()]);
      setNewNote({ content: '', date: format(new Date(), 'yyyy-MM-dd'), fileUrl: '' });
    } catch {
      alert('添加进度失败');
    } finally {
      setSavingNote(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="text-center py-20 text-gray-500">未找到申请记录</div>
    );
  }

  const ipInfo = getIpInfo();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link to="/applications" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-serif font-bold text-gray-900">申请详情</h1>
          <p className="text-gray-500 mt-1">
            {application.ipType === 'trademark' ? '商标申请' : '专利申请'}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">基本信息</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary-50 rounded-lg">
              <Building2 size={18} className="text-primary-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">代理机构</p>
              <p className="font-medium text-gray-900">{application.agency}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary-50 rounded-lg">
              <Clock size={18} className="text-primary-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">申请状态</p>
              <p className="font-medium text-gray-900">{applicationStatusLabels[application.status] || application.status}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary-50 rounded-lg">
              <Calendar size={18} className="text-primary-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">创建时间</p>
              <p className="font-medium text-gray-900">{format(new Date(application.createdAt), 'yyyy-MM-dd')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">关联知识产权</h3>
        {ipInfo ? (
          <div className="overflow-hidden rounded-xl border border-gray-200">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="table-header text-left">名称</th>
                  <th className="table-header text-left">申请号</th>
                  <th className="table-header text-left">地区</th>
                  <th className="table-header text-left">类型</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="table-cell font-medium text-gray-900">{ipInfo.name}</td>
                  <td className="table-cell text-gray-600">{ipInfo.number}</td>
                  <td className="table-cell text-gray-600">{ipInfo.region}</td>
                  <td className="table-cell">
                    <span className="badge badge-info">
                      {application.ipType === 'trademark' ? '商标' : '专利'}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-sm">未找到关联的知识产权信息</p>
        )}
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-6">申请进度</h3>
        {application.notes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">暂无进度记录</div>
        ) : (
          <div className="relative">
            <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-gray-200" />
            <div className="space-y-6">
              {application.notes.map((note: ApplicationNote) => (
                <div key={note.id} className="relative flex items-start gap-4 pl-8">
                  <div className="absolute left-[7px] top-2 w-4 h-4 bg-primary-500 rounded-full border-4 border-white shadow-sm z-10" />
                  <div className="flex-1 bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar size={14} className="text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">{note.date}</span>
                      {note.fileUrl && (
                        <button
                          type="button"
                          onClick={() => handleFileClick(note.fileUrl!)}
                          className="inline-flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 bg-primary-50 px-2 py-0.5 rounded transition-colors hover:bg-primary-100"
                        >
                          <span className="text-sm">{getFileIcon(note.fileUrl)}</span>
                          <Paperclip size={12} />
                          {note.fileUrl.split('/').pop() || '查看附件'}
                          {note.fileUrl.startsWith('http') && <ExternalLink size={10} />}
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{note.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Plus size={18} />
          添加进度
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">日期</label>
              <input
                type="date"
                value={newNote.date}
                onChange={(e) => setNewNote(prev => ({ ...prev, date: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">附件链接</label>
              <input
                type="text"
                value={newNote.fileUrl}
                onChange={(e) => setNewNote(prev => ({ ...prev, fileUrl: e.target.value }))}
                className="input-field"
                placeholder="可选，输入文件链接"
              />
            </div>
          </div>
          <div>
            <label className="label">进度内容</label>
            <textarea
              value={newNote.content}
              onChange={(e) => setNewNote(prev => ({ ...prev, content: e.target.value }))}
              className="input-field min-h-[100px]"
              placeholder="请输入进度内容..."
              rows={3}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleAddNote}
              disabled={savingNote || !newNote.content.trim()}
              className="btn-primary flex items-center gap-2"
            >
              <Save size={18} />
              {savingNote ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      </div>

      {previewFile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setPreviewFile(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span className="text-2xl">{getFileIcon(previewFile.name)}</span>
                附件预览
              </h3>
              <button
                onClick={() => setPreviewFile(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="p-6">
              <div className="bg-gray-50 rounded-xl p-8 mb-6 text-center">
                <div className="text-6xl mb-4">{getFileIcon(previewFile.name)}</div>
                <h4 className="font-semibold text-gray-900 text-lg mb-2">{previewFile.name}</h4>
                <p className="text-sm text-gray-500">文件路径：{previewFile.url}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4 mb-6">
                <p className="text-sm text-blue-700">
                  <strong>提示：</strong>此文件为本地文件或内部文档，请确认文件路径正确后手动打开。
                  如果是网络链接，请确保已连接到相应的网络环境。
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    if (previewFile.url.startsWith('http')) {
                      window.open(previewFile.url, '_blank', 'noopener,noreferrer');
                    } else {
                      navigator.clipboard.writeText(previewFile.url);
                      alert('文件路径已复制到剪贴板！');
                    }
                  }}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  {previewFile.url.startsWith('http') ? (
                    <><ExternalLink size={18} /> 在新窗口打开</>
                  ) : (
                    <><Download size={18} /> 复制路径到剪贴板</>
                  )}
                </button>
                <button
                  onClick={() => setPreviewFile(null)}
                  className="px-6 py-2 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
