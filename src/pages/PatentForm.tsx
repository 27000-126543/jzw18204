import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, X } from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { format, addYears } from 'date-fns';
import type { PatentInput } from '../../shared/types';

const regions = [
  { value: 'CN', label: '中国' },
  { value: 'US', label: '美国' },
  { value: 'EU', label: '欧盟' },
  { value: 'JP', label: '日本' },
  { value: 'KR', label: '韩国' },
  { value: 'HK', label: '香港' },
  { value: 'TW', label: '台湾' },
  { value: 'SG', label: '新加坡' },
  { value: 'AU', label: '澳大利亚' },
  { value: 'CA', label: '加拿大' },
  { value: 'GB', label: '英国' },
  { value: 'DE', label: '德国' },
  { value: 'FR', label: '法国' },
  { value: 'INT', label: '国际' },
];

const patentTypes = [
  { value: 'invention', label: '发明专利（保护期20年）' },
  { value: 'utility', label: '实用新型（保护期10年）' },
  { value: 'design', label: '外观设计（保护期15年）' },
];

export default function PatentForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { loadPatents, loadReminders, loadDashboardStats } = useAppStore();
  const isEdit = !!id;

  const [formData, setFormData] = useState<PatentInput>({
    applicationNumber: '',
    name: '',
    category: '',
    region: 'CN',
    applicationDate: format(new Date(), 'yyyy-MM-dd'),
    grantDate: '',
    status: 'pending',
    expiryDate: format(addYears(new Date(), 20), 'yyyy-MM-dd'),
    patentType: 'invention',
    inventor: '',
    applicant: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadPatent();
    }
  }, [id]);

  const loadPatent = async () => {
    if (!id) return;
    try {
      const p = await api.patents.getById(id);
      setFormData({
        applicationNumber: p.applicationNumber,
        name: p.name,
        category: p.category,
        region: p.region,
        applicationDate: p.applicationDate,
        grantDate: p.grantDate || '',
        status: p.status,
        expiryDate: p.expiryDate,
        patentType: p.patentType,
        inventor: p.inventor,
        applicant: p.applicant,
      });
    } catch (error) {
      alert('加载专利信息失败');
      navigate('/patents');
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.applicationNumber) newErrors.applicationNumber = '请输入申请号';
    if (!formData.name) newErrors.name = '请输入专利名称';
    if (!formData.category) newErrors.category = '请输入技术领域';
    if (!formData.region) newErrors.region = '请选择地区';
    if (!formData.applicationDate) newErrors.applicationDate = '请选择申请日';
    if (!formData.expiryDate) newErrors.expiryDate = '请选择有效期至';
    if (!formData.inventor) newErrors.inventor = '请输入发明人';
    if (!formData.applicant) newErrors.applicant = '请输入申请人';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (isEdit && id) {
        await api.patents.update(id, formData);
      } else {
        await api.patents.create(formData);
      }
      await Promise.all([loadPatents(), loadReminders(), loadDashboardStats()]);
      navigate('/patents');
    } catch (error) {
      alert(error instanceof Error ? error.message : '保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handlePatentTypeChange = (type: string) => {
    const years = type === 'invention' ? 20 : type === 'utility' ? 10 : 15;
    setFormData((prev) => ({
      ...prev,
      patentType: type as any,
      expiryDate: prev.applicationDate ? format(addYears(new Date(prev.applicationDate), years), 'yyyy-MM-dd') : '',
    }));
  };

  const handleApplicationDateChange = (newDate: string) => {
    const years = formData.patentType === 'invention' ? 20 : formData.patentType === 'utility' ? 10 : 15;
    if (newDate) {
      setFormData((prev) => ({
        ...prev,
        applicationDate: newDate,
        expiryDate: format(addYears(new Date(newDate), years), 'yyyy-MM-dd'),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        applicationDate: '',
        expiryDate: '',
      }));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link to="/patents" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">
            {isEdit ? '编辑专利' : '新增专利'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEdit ? '修改专利信息' : '录入新的专利信息'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">基本信息</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">申请号 *</label>
              <input
                type="text"
                value={formData.applicationNumber}
                onChange={(e) => setFormData({ ...formData, applicationNumber: e.target.value })}
                className={`input-field ${errors.applicationNumber ? 'border-red-500' : ''}`}
                placeholder="请输入申请号"
              />
              {errors.applicationNumber && (
                <p className="text-red-500 text-sm mt-1">{errors.applicationNumber}</p>
              )}
            </div>
            <div>
              <label className="label">专利类型 *</label>
              <select
                value={formData.patentType}
                onChange={(e) => handlePatentTypeChange(e.target.value)}
                className="select-field"
              >
                {patentTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="label">专利名称 *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                placeholder="请输入专利名称"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="label">技术领域 *</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className={`input-field ${errors.category ? 'border-red-500' : ''}`}
                placeholder="如：人工智能、云计算、机械结构等"
              />
              {errors.category && (
                <p className="text-red-500 text-sm mt-1">{errors.category}</p>
              )}
            </div>
            <div>
              <label className="label">申请地区 *</label>
              <select
                value={formData.region}
                onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                className={`select-field ${errors.region ? 'border-red-500' : ''}`}
              >
                {regions.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              {errors.region && (
                <p className="text-red-500 text-sm mt-1">{errors.region}</p>
              )}
            </div>
            <div>
              <label className="label">发明人 *</label>
              <input
                type="text"
                value={formData.inventor}
                onChange={(e) => setFormData({ ...formData, inventor: e.target.value })}
                className={`input-field ${errors.inventor ? 'border-red-500' : ''}`}
                placeholder="发明人姓名，多个用顿号分隔"
              />
              {errors.inventor && (
                <p className="text-red-500 text-sm mt-1">{errors.inventor}</p>
              )}
            </div>
            <div>
              <label className="label">申请人 *</label>
              <input
                type="text"
                value={formData.applicant}
                onChange={(e) => setFormData({ ...formData, applicant: e.target.value })}
                className={`input-field ${errors.applicant ? 'border-red-500' : ''}`}
                placeholder="申请人全称"
              />
              {errors.applicant && (
                <p className="text-red-500 text-sm mt-1">{errors.applicant}</p>
              )}
            </div>
            <div>
              <label className="label">状态 *</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="select-field"
              >
                <option value="pending">申请中</option>
                <option value="granted">已授权</option>
                <option value="expired">已过期</option>
                <option value="abandoned">已放弃</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">日期信息</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">申请日 *</label>
              <input
                type="date"
                value={formData.applicationDate}
                onChange={(e) => handleApplicationDateChange(e.target.value)}
                className={`input-field ${errors.applicationDate ? 'border-red-500' : ''}`}
              />
              {errors.applicationDate && (
                <p className="text-red-500 text-sm mt-1">{errors.applicationDate}</p>
              )}
              {formData.applicationDate && (
                <p className="text-xs text-gray-500 mt-1">
                  有效期自动计算至 {format(addYears(new Date(formData.applicationDate), formData.patentType === 'invention' ? 20 : formData.patentType === 'utility' ? 10 : 15), 'yyyy年MM月dd日')}
                </p>
              )}
            </div>
            <div>
              <label className="label">授权日</label>
              <input
                type="date"
                value={formData.grantDate}
                onChange={(e) => setFormData({ ...formData, grantDate: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">有效期至 *</label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className={`input-field ${errors.expiryDate ? 'border-red-500' : ''}`}
              />
              {errors.expiryDate && (
                <p className="text-red-500 text-sm mt-1">{errors.expiryDate}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link to="/patents" className="btn-secondary flex items-center gap-2">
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
