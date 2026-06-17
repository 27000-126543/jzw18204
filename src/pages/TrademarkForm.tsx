import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, X } from 'lucide-react';
import { api } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { format, addYears } from 'date-fns';
import type { TrademarkInput } from '../../shared/types';

const defaultTrademarkClasses = [
  '第1类', '第2类', '第3类', '第4类', '第5类', '第6类', '第7类', '第8类', '第9类',
  '第10类', '第11类', '第12类', '第13类', '第14类', '第15类', '第16类', '第17类', '第18类',
  '第19类', '第20类', '第21类', '第22类', '第23类', '第24类', '第25类', '第26类', '第27类',
  '第28类', '第29类', '第30类', '第31类', '第32类', '第33类', '第34类', '第35类', '第36类',
  '第37类', '第38类', '第39类', '第40类', '第41类', '第42类', '第43类', '第44类', '第45类',
];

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

export default function TrademarkForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { loadTrademarks, loadReminders, loadDashboardStats } = useAppStore();
  const isEdit = !!id;

  const [formData, setFormData] = useState<TrademarkInput>({
    applicationNumber: '',
    name: '',
    category: '',
    region: 'CN',
    applicationDate: format(new Date(), 'yyyy-MM-dd'),
    grantDate: '',
    status: 'pending',
    expiryDate: '',
    trademarkClass: [],
    registrationNumber: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadTrademark();
    }
  }, [id]);

  const loadTrademark = async () => {
    if (!id) return;
    try {
      const tm = await api.trademarks.getById(id);
      const calculatedExpiryDate = tm.grantDate 
        ? format(addYears(new Date(tm.grantDate), 10), 'yyyy-MM-dd')
        : '';
      setFormData({
        applicationNumber: tm.applicationNumber,
        name: tm.name,
        category: tm.category,
        region: tm.region,
        applicationDate: tm.applicationDate,
        grantDate: tm.grantDate || '',
        status: tm.status,
        expiryDate: calculatedExpiryDate,
        trademarkClass: tm.trademarkClass,
        registrationNumber: tm.registrationNumber || '',
      });
    } catch (error) {
      alert('加载商标信息失败');
      navigate('/trademarks');
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.applicationNumber) newErrors.applicationNumber = '请输入申请号';
    if (!formData.name) newErrors.name = '请输入商标名称';
    if (!formData.category) newErrors.category = '请输入类别';
    if (!formData.region) newErrors.region = '请选择地区';
    if (!formData.applicationDate) newErrors.applicationDate = '请选择申请日';
    if (formData.status === 'granted') {
      if (!formData.grantDate) newErrors.grantDate = '已授权商标请选择授权日';
      if (!formData.expiryDate) newErrors.expiryDate = '有效期自动计算失败，请检查授权日';
    }
    if (formData.trademarkClass.length === 0) newErrors.trademarkClass = '请至少选择一个商标分类';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (isEdit && id) {
        await api.trademarks.update(id, formData);
      } else {
        await api.trademarks.create(formData);
      }
      await Promise.all([loadTrademarks(), loadReminders(), loadDashboardStats()]);
      navigate('/trademarks');
    } catch (error) {
      alert(error instanceof Error ? error.message : '保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleGrantDateChange = (newDate: string) => {
    if (newDate) {
      setFormData((prev) => ({
        ...prev,
        grantDate: newDate,
        expiryDate: format(addYears(new Date(newDate), 10), 'yyyy-MM-dd'),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        grantDate: '',
        expiryDate: '',
      }));
    }
  };

  const handleStatusChange = (newStatus: string) => {
    if (newStatus === 'granted') {
      setFormData((prev) => {
        const newExpiry = prev.grantDate
          ? format(addYears(new Date(prev.grantDate), 10), 'yyyy-MM-dd')
          : '';
        return { ...prev, status: newStatus as any, expiryDate: newExpiry };
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        status: newStatus as any,
        grantDate: '',
        expiryDate: '',
      }));
    }
  };

  const handleClassToggle = (cls: string) => {
    setFormData((prev) => ({
      ...prev,
      trademarkClass: prev.trademarkClass.includes(cls)
        ? prev.trademarkClass.filter((c) => c !== cls)
        : [...prev.trademarkClass, cls],
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link to="/trademarks" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">
            {isEdit ? '编辑商标' : '新增商标'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEdit ? '修改商标信息' : '录入新的商标信息'}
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
              <label className="label">商标名称 *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                placeholder="请输入商标名称"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="label">类别 *</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className={`input-field ${errors.category ? 'border-red-500' : ''}`}
                placeholder="如：科技服务、软件服务等"
              />
              {errors.category && (
                <p className="text-red-500 text-sm mt-1">{errors.category}</p>
              )}
            </div>
            <div>
              <label className="label">注册号</label>
              <input
                type="text"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                className="input-field"
                placeholder="已授权商标的注册号"
              />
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
              <label className="label">状态 *</label>
              <select
                value={formData.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="select-field"
              >
                <option value="pending">申请中</option>
                <option value="granted">已授权</option>
                <option value="expired">已过期</option>
                <option value="abandoned">已放弃</option>
              </select>
              {formData.status === 'pending' && (
                <p className="text-xs text-gray-500 mt-1">申请中的商标无需填写授权日和到期日</p>
              )}
              {formData.status === 'granted' && (
                <p className="text-xs text-primary-600 mt-1">已授权商标需填写授权日，到期日自动计算</p>
              )}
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
                onChange={(e) => setFormData({ ...formData, applicationDate: e.target.value })}
                className={`input-field ${errors.applicationDate ? 'border-red-500' : ''}`}
              />
              {errors.applicationDate && (
                <p className="text-red-500 text-sm mt-1">{errors.applicationDate}</p>
              )}
            </div>
            {formData.status === 'granted' && (
              <>
                <div>
                  <label className="label">授权日 *</label>
                  <input
                    type="date"
                    value={formData.grantDate}
                    onChange={(e) => handleGrantDateChange(e.target.value)}
                    className={`input-field ${errors.grantDate ? 'border-red-500' : ''}`}
                  />
                  {errors.grantDate && (
                    <p className="text-red-500 text-sm mt-1">{errors.grantDate}</p>
                  )}
                  {formData.grantDate && !errors.grantDate && (
                    <p className="text-xs text-gray-500 mt-1">
                      有效期自动计算至 {format(addYears(new Date(formData.grantDate), 10), 'yyyy年MM月dd日')}
                    </p>
                  )}
                </div>
                <div>
                  <label className="label">有效期至 * <span className="text-xs font-normal text-gray-500 ml-1">（自动计算：授权日+10年）</span></label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    readOnly
                    className={`input-field bg-gray-50 ${errors.expiryDate ? 'border-red-500' : ''}`}
                    style={{ cursor: 'not-allowed' }}
                  />
                  {!formData.grantDate && (
                    <p className="text-amber-600 text-sm mt-1">请先选择授权日，有效期将自动计算</p>
                  )}
                  {formData.grantDate && formData.expiryDate && (
                    <p className="text-green-600 text-sm mt-1">
                      ✓ 已自动计算为 {format(addYears(new Date(formData.grantDate), 10), 'yyyy年MM月dd日')}
                    </p>
                  )}
                  {errors.expiryDate && (
                    <p className="text-red-500 text-sm mt-1">{errors.expiryDate}</p>
                  )}
                </div>
              </>
            )}
            {formData.status !== 'granted' && (
              <>
                <div>
                  <label className="label">授权日</label>
                  <input
                    type="date"
                    value={formData.grantDate}
                    onChange={(e) => handleGrantDateChange(e.target.value)}
                    className="input-field"
                    placeholder="可选"
                  />
                  <p className="text-xs text-gray-500 mt-1">授权后自动计算有效期</p>
                </div>
                <div>
                  <label className="label">有效期至</label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    readOnly
                    className="input-field bg-gray-50"
                    style={{ cursor: 'not-allowed' }}
                  />
                  {!formData.grantDate && (
                    <p className="text-xs text-gray-500 mt-1">选择授权日后自动计算</p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">
            商标分类 * <span className="text-sm font-normal text-gray-500">（商标有效期10年，自核准注册之日起计算）</span>
          </h3>
          {errors.trademarkClass && (
            <p className="text-red-500 text-sm mb-3">{errors.trademarkClass}</p>
          )}
          <div className="grid grid-cols-5 md:grid-cols-9 lg:grid-cols-12 gap-2">
            {defaultTrademarkClasses.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => handleClassToggle(cls)}
                className={`px-3 py-2 text-sm rounded-lg border transition-all ${
                  formData.trademarkClass.includes(cls)
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-primary-400'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link to="/trademarks" className="btn-secondary flex items-center gap-2">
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
