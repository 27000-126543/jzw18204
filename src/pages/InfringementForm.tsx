import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, X } from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { format } from 'date-fns';
import type { InfringementInput } from '../../shared/types';

export default function InfringementForm() {
  const navigate = useNavigate();
  const { trademarks, patents, loadInfringements, loadDashboardStats } = useAppStore();
  const [formData, setFormData] = useState<InfringementInput>({
    ipId: '',
    ipType: 'trademark',
    description: '',
    foundDate: format(new Date(), 'yyyy-MM-dd'),
    infringer: '',
    status: 'investigating',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const availableIp = formData.ipType === 'trademark' ? trademarks : patents;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.ipId) newErrors.ipId = '请选择知识产权';
    if (!formData.description) newErrors.description = '请输入侵权描述';
    if (!formData.foundDate) newErrors.foundDate = '请选择发现日期';
    if (!formData.infringer) newErrors.infringer = '请输入侵权方名称';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await api.infringements.create(formData);
      await Promise.all([loadInfringements(), loadDashboardStats()]);
      navigate('/infringements');
    } catch (error) {
      alert(error instanceof Error ? error.message : '保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link to="/infringements" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">新增侵权线索</h1>
          <p className="text-gray-500 mt-1">录入发现的疑似侵权信息</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">基本信息</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">知识产权类型 *</label>
                <select
                  value={formData.ipType}
                  onChange={(e) => setFormData({ ...formData, ipType: e.target.value as any, ipId: '' })}
                  className="select-field"
                >
                  <option value="trademark">商标</option>
                  <option value="patent">专利</option>
                </select>
              </div>
              <div>
                <label className="label">知识产权 *</label>
                <select
                  value={formData.ipId}
                  onChange={(e) => setFormData({ ...formData, ipId: e.target.value })}
                  className={`select-field ${errors.ipId ? 'border-red-500' : ''}`}
                >
                  <option value="">请选择被侵权的{formData.ipType === 'trademark' ? '商标' : '专利'}</option>
                  {availableIp.map((ip) => (
                    <option key={ip.id} value={ip.id}>
                      {ip.name}
                    </option>
                  ))}
                </select>
                {errors.ipId && (
                  <p className="text-red-500 text-sm mt-1">{errors.ipId}</p>
                )}
              </div>
            </div>

            <div>
              <label className="label">侵权方 *</label>
              <input
                type="text"
                value={formData.infringer}
                onChange={(e) => setFormData({ ...formData, infringer: e.target.value })}
                className={`input-field ${errors.infringer ? 'border-red-500' : ''}`}
                placeholder="请输入侵权方名称或店铺名称"
              />
              {errors.infringer && (
                <p className="text-red-500 text-sm mt-1">{errors.infringer}</p>
              )}
            </div>

            <div>
              <label className="label">侵权描述 *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`input-field min-h-[120px] ${errors.description ? 'border-red-500' : ''}`}
                placeholder="请详细描述侵权情况，包括侵权产品、销售渠道、发现途径等"
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">{errors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">发现日期 *</label>
                <input
                  type="date"
                  value={formData.foundDate}
                  onChange={(e) => setFormData({ ...formData, foundDate: e.target.value })}
                  className={`input-field ${errors.foundDate ? 'border-red-500' : ''}`}
                />
                {errors.foundDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.foundDate}</p>
                )}
              </div>
              <div>
                <label className="label">处理状态 *</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="select-field"
                >
                  <option value="investigating">调查中</option>
                  <option value="letter_sent">已发函</option>
                  <option value="litigation">已起诉</option>
                  <option value="settled">已和解</option>
                  <option value="closed">已结案</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">处理备注</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="input-field min-h-[80px]"
                placeholder="记录处理过程中的重要信息"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link to="/infringements" className="btn-secondary flex items-center gap-2">
            <X size={18} />
            取消
          </Link>
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={loading}>
            <Save size={18} />
            {loading ? '保存中...' : '保存'}
          </button>
        </div>
      </form>
    </div>
  );
}
