import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, X, Plus, Paperclip, Trash2, FileText, ExternalLink, Download, Upload } from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { format } from 'date-fns';
import type { ApplicationInput, ApplicationNote } from '../../shared/types';

const statusOptions = [
  { value: 'submitted', label: '已提交' },
  { value: 'accepted', label: '已受理' },
  { value: 'examining', label: '审查中' },
  { value: 'publication', label: '公告期' },
  { value: 'granted', label: '已授权' },
  { value: 'rejected', label: '已驳回' },
];

export default function ApplicationForm() {
  const navigate = useNavigate();
  const { trademarks, patents, loadApplications, loadDashboardStats } = useAppStore();
  const [ipType, setIpType] = useState<'trademark' | 'patent'>('trademark');
  const [formData, setFormData] = useState<ApplicationInput>({
    ipId: '',
    ipType: 'trademark',
    status: 'submitted',
    agency: '',
  });
  const [notes, setNotes] = useState<Array<{ content: string; date: string; fileUrl: string }>>([
    { content: '', date: format(new Date(), 'yyyy-MM-dd'), fileUrl: '' },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [previewFile, setPreviewFile] = useState<{ url: string; name: string } | null>(null);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const availableIp = ipType === 'trademark' ? trademarks : patents;

  const handleFileClick = (fileUrl: string) => {
    const fileName = fileUrl.split('/').pop() || fileUrl;
    if (fileUrl.startsWith('http') || fileUrl.startsWith('/api/')) {
      const url = fileUrl.startsWith('/api/') ? fileUrl : fileUrl;
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      setPreviewFile({ url: fileUrl, name: fileName });
    }
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['pdf'].includes(ext || '')) return '📄';
    if (['doc', 'docx'].includes(ext || '')) return '📝';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) return '🖼️';
    if (['zip', 'rar', '7z'].includes(ext || '')) return '📦';
    return '📎';
  };

  const handleFileUpload = async (index: number, file: File) => {
    setUploadingIndex(index);
    try {
      const result = await api.attachments.upload(file);
      updateNote(index, 'fileUrl', result.url);
    } catch (error) {
      alert('文件上传失败：' + (error instanceof Error ? error.message : '未知错误'));
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleIpTypeChange = (type: 'trademark' | 'patent') => {
    setIpType(type);
    setFormData((prev) => ({ ...prev, ipType: type, ipId: '' }));
  };

  const addNote = () => {
    setNotes([...notes, { content: '', date: format(new Date(), 'yyyy-MM-dd'), fileUrl: '' }]);
  };

  const removeNote = (index: number) => {
    if (notes.length > 1) {
      setNotes(notes.filter((_, i) => i !== index));
    }
  };

  const updateNote = (index: number, field: string, value: string) => {
    const newNotes = [...notes];
    newNotes[index] = { ...newNotes[index], [field]: value };
    setNotes(newNotes);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.ipId) newErrors.ipId = '请选择知识产权';
    if (!formData.agency) newErrors.agency = '请输入代理机构';
    const validNotes = notes.filter(n => n.content.trim());
    if (validNotes.length === 0) newErrors.notes = '请至少添加一条进度记录';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const application = await api.applications.create(formData);
      const validNotes = notes.filter(n => n.content.trim());
      for (const note of validNotes) {
        if (note.content.trim()) {
          await api.applications.addNote(
            application.id,
            note.content,
            note.fileUrl || undefined,
            note.date
          );
        }
      }
      await Promise.all([loadApplications(), loadDashboardStats()]);
      navigate('/applications');
    } catch (error) {
      alert(error instanceof Error ? error.message : '保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link to="/applications" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">新增申请跟踪</h1>
          <p className="text-gray-500 mt-1">录入新申请的商标或专利跟踪信息</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">基本信息</h3>
          <div className="space-y-4">
            <div>
              <label className="label">知识产权类型 *</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="ipType"
                    value="trademark"
                    checked={ipType === 'trademark'}
                    onChange={() => handleIpTypeChange('trademark')}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span className="text-gray-700">商标</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="ipType"
                    value="patent"
                    checked={ipType === 'patent'}
                    onChange={() => handleIpTypeChange('patent')}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span className="text-gray-700">专利</span>
                </label>
              </div>
            </div>

            <div>
              <label className="label">选择{ipType === 'trademark' ? '商标' : '专利'} *</label>
              <select
                value={formData.ipId}
                onChange={(e) => setFormData({ ...formData, ipId: e.target.value })}
                className={`select-field ${errors.ipId ? 'border-red-500' : ''}`}
              >
                <option value="">请选择{ipType === 'trademark' ? '商标' : '专利'}</option>
                {availableIp.map((ip) => (
                  <option key={ip.id} value={ip.id}>
                    {ip.name}（{ip.applicationNumber}）
                  </option>
                ))}
              </select>
              {errors.ipId && (
                <p className="text-red-500 text-sm mt-1">{errors.ipId}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">当前进度 *</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="select-field"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">代理机构 *</label>
                <input
                  type="text"
                  value={formData.agency}
                  onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
                  className={`input-field ${errors.agency ? 'border-red-500' : ''}`}
                  placeholder="请输入代理机构名称"
                />
                {errors.agency && (
                  <p className="text-red-500 text-sm mt-1">{errors.agency}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">申请进度记录</h3>
            <button
              type="button"
              onClick={addNote}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              <Plus size={16} />
              添加进度
            </button>
          </div>
          {errors.notes && (
            <p className="text-red-500 text-sm mb-3">{errors.notes}</p>
          )}
          <div className="space-y-4">
            {notes.map((note, index) => (
              <div key={index} className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-sm">{index + 1}</span>
                    </div>
                    <span className="font-medium text-gray-700">进度节点</span>
                  </div>
                  {notes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeNote(index)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1">
                    <label className="label text-sm">日期</label>
                    <input
                      type="date"
                      value={note.date}
                      onChange={(e) => updateNote(index, 'date', e.target.value)}
                      className="input-field text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label text-sm">官方通知文件（可选）</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={note.fileUrl}
                        onChange={(e) => updateNote(index, 'fileUrl', e.target.value)}
                        className="input-field text-sm flex-1"
                        placeholder="上传文件或输入链接，如：商标受理通知书.pdf"
                      />
                      <input
                        type="file"
                        ref={(el) => { fileInputRefs.current[index] = el; }}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(index, file);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[index]?.click()}
                        disabled={uploadingIndex === index}
                        className="p-2 bg-primary-50 hover:bg-primary-100 text-primary-600 rounded-lg transition-colors flex items-center gap-1 text-sm disabled:opacity-50"
                      >
                        <Upload size={16} />
                        {uploadingIndex === index ? '上传中...' : '上传'}
                      </button>
                      {note.fileUrl && (
                        <button
                          type="button"
                          onClick={() => handleFileClick(note.fileUrl)}
                          className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-1 text-sm text-gray-600"
                        >
                          <span className="text-base">{getFileIcon(note.fileUrl)}</span>
                          打开
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <label className="label text-sm">进度内容 *</label>
                  <textarea
                    value={note.content}
                    onChange={(e) => updateNote(index, 'content', e.target.value)}
                    className="input-field text-sm min-h-[80px]"
                    placeholder="请描述本次进度的具体内容，如：商标局已受理申请，受理通知书编号：XXX"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link to="/applications" className="btn-secondary flex items-center gap-2">
            <X size={18} />
            取消
          </Link>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={loading}>
            <Save size={18} />
            {loading ? '保存中...' : '保存'}
          </button>
        </div>
      </form>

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
