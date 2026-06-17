import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2, Calendar, MapPin, Hash, Building, User, FileText, Clock, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import { StatusBadge, RegionBadge } from '../components/common/Badges';
import { useAppStore } from '../store/useAppStore';
import { format } from 'date-fns';
import type { Trademark, Application, License } from '../../shared/types';

export default function TrademarkDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { reminders, isIpReminderHandled, isIpReminderSnoozed } = useAppStore();
  const [trademark, setTrademark] = useState<Trademark | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [tm, apps, lics] = await Promise.all([
        api.trademarks.getById(id),
        api.applications.getAll(),
        api.licenses.getAll(),
      ]);
      setTrademark(tm);
      setApplications(apps.filter(a => a.ipId === id && a.ipType === 'trademark'));
      setLicenses(lics.filter(l => l.trademarkId === id));
    } catch (error) {
      alert('加载商标详情失败');
      navigate('/trademarks');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !trademark) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/trademarks" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900">{trademark.name}</h1>
            <p className="text-gray-500 mt-1 flex items-center gap-2">
              <StatusBadge status={trademark.status} />
              <RegionBadge region={trademark.region} />
            </p>
          </div>
        </div>
        <Link
          to={`/trademarks/${id}/edit`}
          className="btn-primary flex items-center gap-2"
        >
          <Edit2 size={18} />
          编辑商标
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">基本信息</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <Hash size={18} className="text-primary-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">申请号</p>
                  <p className="font-medium font-mono">{trademark.applicationNumber}</p>
                </div>
              </div>
              {trademark.registrationNumber && (
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <FileText size={18} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">注册号</p>
                    <p className="font-medium font-mono">{trademark.registrationNumber}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Building size={18} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">类别</p>
                  <p className="font-medium">{trademark.category}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <MapPin size={18} className="text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">申请地区</p>
                  <p className="font-medium">{trademark.region}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">商标分类</h3>
            <div className="flex flex-wrap gap-2">
              {trademark.trademarkClass.map((cls) => (
                <span
                  key={cls}
                  className="px-3 py-1.5 bg-primary-50 text-primary-700 rounded-lg text-sm font-medium"
                >
                  {cls}
                </span>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">日期信息</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar size={18} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">申请日</p>
                  <p className="font-medium">{format(new Date(trademark.applicationDate), 'yyyy年MM月dd日')}</p>
                </div>
              </div>
              {trademark.grantDate && (
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Clock size={18} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">授权日</p>
                    <p className="font-medium">{format(new Date(trademark.grantDate), 'yyyy年MM月dd日')}</p>
                  </div>
                </div>
              )}
              {trademark.expiryDate ? (
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${new Date(trademark.expiryDate) < new Date() ? 'bg-red-100' : 'bg-amber-100'}`}>
                    <Clock size={18} className={new Date(trademark.expiryDate) < new Date() ? 'text-red-600' : 'text-amber-600'} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">有效期至</p>
                    <p className={`font-medium ${new Date(trademark.expiryDate) < new Date() ? 'text-red-600' : ''}`}>
                      {format(new Date(trademark.expiryDate), 'yyyy年MM月dd日')}
                    </p>
                    {reminders.filter(r => r.ipId === trademark.id && r.ipType === 'trademark' && !isIpReminderHandled(trademark.id, 'trademark') && !isIpReminderSnoozed(trademark.id, 'trademark')).map(r => (
                      <div
                        key={r.id}
                        className={`inline-flex items-center gap-1 mt-1 text-xs px-2 py-1 rounded-lg ${
                          r.level === 'urgent'
                            ? 'bg-red-100 text-red-700 status-pulse-urgent'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {r.level === 'urgent' ? <AlertTriangle size={12} /> : <Clock size={12} />}
                        {r.level === 'urgent' ? '紧急' : '预警'}：剩余 {r.daysRemaining} 天到期
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Clock size={18} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">有效期至</p>
                    <p className="text-gray-400">尚未授权</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {applications.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4">申请进度</h3>
              {applications.map((app) => (
                <div key={app.id} className="border border-gray-200 rounded-lg p-4 mb-4 last:mb-0">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">代理机构：{app.agency}</span>
                      <StatusBadge status={app.status} />
                    </div>
                    <span className="text-sm text-gray-500">
                      创建于 {format(new Date(app.createdAt), 'yyyy-MM-dd')}
                    </span>
                  </div>
                  {app.notes.length > 0 && (
                    <div className="space-y-2 border-l-2 border-gray-200 pl-4 ml-2">
                      {app.notes.map((note) => (
                        <div key={note.id} className="py-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-gray-500">{note.date}</span>
                          </div>
                          <p className="text-sm">{note.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">授权记录</h3>
              <Link to="/licenses/new" className="text-sm text-primary-600 hover:text-primary-700">
                + 新增授权
              </Link>
            </div>
            {licenses.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">暂无授权记录</p>
            ) : (
              <div className="space-y-3">
                {licenses.map((lic) => (
                  <div key={lic.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{lic.partnerName}</span>
                      <StatusBadge status={lic.status} />
                    </div>
                    <p className="text-xs text-gray-500 mb-1 line-clamp-2">{lic.scope}</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(lic.startDate), 'yyyy-MM-dd')} ~ {format(new Date(lic.endDate), 'yyyy-MM-dd')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
