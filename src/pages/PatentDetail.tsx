import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2, Calendar, MapPin, Hash, Building, User, FileText, Clock, Lightbulb, Wrench, Palette } from 'lucide-react';
import { api } from '../services/api';
import { StatusBadge, RegionBadge, PatentTypeBadge } from '../components/common/Badges';
import { format } from 'date-fns';
import type { Patent, Application } from '../../shared/types';

const patentTypeIcons: Record<string, React.ElementType> = {
  invention: Lightbulb,
  utility: Wrench,
  design: Palette,
};

export default function PatentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patent, setPatent] = useState<Patent | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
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
      const [p, apps] = await Promise.all([
        api.patents.getById(id),
        api.applications.getAll(),
      ]);
      setPatent(p);
      setApplications(apps.filter(a => a.ipId === id && a.ipType === 'patent'));
    } catch (error) {
      alert('加载专利详情失败');
      navigate('/patents');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !patent) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  const TypeIcon = patentTypeIcons[patent.patentType] || FileText;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/patents" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900">{patent.name}</h1>
            <p className="text-gray-500 mt-1 flex items-center gap-2">
              <StatusBadge status={patent.status} />
              <PatentTypeBadge type={patent.patentType} />
              <RegionBadge region={patent.region} />
            </p>
          </div>
        </div>
        <Link
          to={`/patents/${id}/edit`}
          className="btn-primary flex items-center gap-2"
        >
          <Edit2 size={18} />
          编辑专利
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
                  <p className="font-medium font-mono">{patent.applicationNumber}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-accent-100 rounded-lg">
                  <TypeIcon size={18} className="text-accent-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">专利类型</p>
                  <p className="font-medium">
                    {patent.patentType === 'invention' ? '发明专利' :
                     patent.patentType === 'utility' ? '实用新型' : '外观设计'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Building size={18} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">技术领域</p>
                  <p className="font-medium">{patent.category}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <MapPin size={18} className="text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">申请地区</p>
                  <p className="font-medium">{patent.region}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <User size={18} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">发明人</p>
                  <p className="font-medium">{patent.inventor}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Building size={18} className="text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">申请人</p>
                  <p className="font-medium">{patent.applicant}</p>
                </div>
              </div>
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
                  <p className="font-medium">{format(new Date(patent.applicationDate), 'yyyy年MM月dd日')}</p>
                </div>
              </div>
              {patent.grantDate && (
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Clock size={18} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">授权日</p>
                    <p className="font-medium">{format(new Date(patent.grantDate), 'yyyy年MM月dd日')}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${new Date(patent.expiryDate) < new Date() ? 'bg-red-100' : 'bg-amber-100'}`}>
                  <Clock size={18} className={new Date(patent.expiryDate) < new Date() ? 'text-red-600' : 'text-amber-600'} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">有效期至</p>
                  <p className={`font-medium ${new Date(patent.expiryDate) < new Date() ? 'text-red-600' : ''}`}>
                    {format(new Date(patent.expiryDate), 'yyyy年MM月dd日')}
                  </p>
                </div>
              </div>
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
      </div>
    </div>
  );
}
