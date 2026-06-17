import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, X } from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { format, addYears } from 'date-fns';
import type { LicenseInput } from '../../shared/types';

export default function LicenseForm() {
  const navigate = useNavigate();
  const { trademarks, loadLicenses, loadReminders, loadDashboardStats } = useAppStore();
  const [formData, setFormData] = useState<LicenseInput>({
    trademarkId: '',
    partnerName: '',
    scope: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(addYears(new Date(), 3), 'yyyy-MM-dd'),
    status: 'active',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const grantedTrademarks = trademarks.filter(t => t.status === 'granted');

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.trademarkId) newErrors.trademarkId = '请选择商标';
    if (!formData.partnerName) newErrors.partnerName = '请输入合作方名称';
    if (!formData.scope) newErrors.scope = '请输入授权范围';
    if (!formData.startDate) newErrors.startDate = '请选择授权开始日期';
    if (!formData.endDate) newErrors.endDate = '请选择授权结束日期';
    if (formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate)) {
      newErrors.endDate = '结束日期必须晚于开始日期';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await api.licenses.create(formData);
      await Promise.all([loadLicenses(), loadReminders(), loadDashboardStats()]);
      navigate('/licenses');
    } catch (error) {
      alert(error instanceof Error ? error.message : '保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link to="/licenses" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">新增授权</h1>
          <p className="text-gray-500 mt-1">录入商标授权信息</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">授权信息</h3>
          <div className="space-y-4">
            <div>
              <label className="label">选择商标 *</label>
              <select
                value={formData.trademarkId}
                onChange={(e) => setFormData({ ...formData, trademarkId: e.target.value })}
                className={`select-field ${errors.trademarkId ? 'border-red-500' : ''}`}
              >
                <option value="">请选择已授权的商标</option>
                {grantedTrademarks.map((tm) => (
                  <option key={tm.id} value={tm.id}>
                    {tm.name}（{tm.applicationNumber}）
                  </option>
                ))}
              </select>
              {errors.trademarkId && (
                <p className="text-red-500 text-sm mt-1">{errors.trademarkId}</p>
              )}
            </div>

            <div>
              <label className="label">合作方名称 *</label>
              <input
                type="text"
                value={formData.partnerName}
                onChange={(e) => setFormData({ ...formData, partnerName: e.target.value })}
                className={`input-field ${errors.partnerName ? 'border-red-500' : ''}`}
                placeholder="请输入合作方全称"
              />
              {errors.partnerName && (
                <p className="text-red-500 text-sm mt-1">{errors.partnerName}</p>
              )}
            </div>

            <div>
              <label className="label">授权范围 *</label>
              <textarea
                value={formData.scope}
                onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                className={`input-field min-h-[100px] ${errors.scope ? 'border-red-500' : ''}`}
                placeholder="请详细描述授权范围，包括地区、使用方式、独占性等信息"
              />
              {errors.scope && (
                <p className="text-red-500 text-sm mt-1">{errors.scope}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">授权开始日期 *</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className={`input-field ${errors.startDate ? 'border-red-500' : ''}`}
                />
                {errors.startDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>
                )}
              </div>
              <div>
                <label className="label">授权结束日期 *</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className={`input-field ${errors.endDate ? 'border-red-500' : ''}`}
                />
                {errors.endDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>
                )}
              </div>
            </div>

            <div>
              <label className="label">状态 *</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="select-field"
              >
                <option value="active">有效</option>
                <option value="pending_renewal">待续约</option>
                <option value="expired">已过期</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link to="/licenses" className="btn-secondary flex items-center gap-2">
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
