import { useEffect, useState } from 'react';
import { BarChart3, Download, TrendingUp, MapPin, Calendar } from 'lucide-react';
import { api } from '../services/api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts';
import { RegionLabels } from '../../shared/types';

const COLORS = ['#1e3a5f', '#d4af37', '#059669', '#f59e0b', '#dc2626', '#8b5cf6', '#06b6d4', '#ec4899'];

interface ReportData {
  totalAssets: number;
  trademarks: number;
  patents: number;
  activeLicenses: number;
  pendingRenewal: number;
  openInfringements: number;
  closedInfringements: number;
  regionDistribution: { region: string; trademarks: number; patents: number; total: number }[];
  yearlyTrend: { year: string; trademarks: number; patents: number; total: number }[];
}

export default function ReportCenter() {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    try {
      const data = await api.stats.getReportSummary() as ReportData;
      setReportData(data);
    } catch (error) {
      console.error('Failed to load report data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !reportData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  const regionData = reportData.regionDistribution.map((item) => ({
    ...item,
    regionName: RegionLabels[item.region] || item.region,
  }));

  const summaryCards = [
    {
      title: '知识产权总数',
      value: reportData.totalAssets,
      subtitle: `商标 ${reportData.trademarks} 件 / 专利 ${reportData.patents} 件`,
      icon: BarChart3,
      color: 'bg-primary-500',
    },
    {
      title: '有效授权',
      value: reportData.activeLicenses,
      subtitle: `${reportData.pendingRenewal} 件待续约`,
      icon: TrendingUp,
      color: 'bg-green-500',
    },
    {
      title: '处理中侵权',
      value: reportData.openInfringements,
      subtitle: `${reportData.closedInfringements} 件已结案`,
      icon: MapPin,
      color: 'bg-amber-500',
    },
  ];

  const typeDistribution = [
    { name: '商标', value: reportData.trademarks },
    { name: '专利', value: reportData.patents },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">知识产权资产总览报表</h1>
          <p className="text-gray-500 mt-1">全面了解企业知识产权资产状况</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Download size={18} />
          导出报表
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {summaryCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
                  <p className="text-xs text-gray-500 mt-2">{card.subtitle}</p>
                </div>
                <div className={`${card.color} p-3 rounded-xl text-white`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">资产类型分布</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent, value }) => `${name} ${value}件 (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {typeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">年度申请趋势</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={reportData.yearlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="trademarks"
                  name="商标"
                  stroke="#1e3a5f"
                  fill="#1e3a5f"
                  fillOpacity={0.3}
                />
                <Area
                  type="monotone"
                  dataKey="patents"
                  name="专利"
                  stroke="#d4af37"
                  fill="#d4af37"
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">地区分布</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={regionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="regionName" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="trademarks" name="商标" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
              <Bar dataKey="patents" name="专利" fill="#d4af37" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">资产明细表</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">地区</th>
                <th className="table-header text-center">商标数量</th>
                <th className="table-header text-center">专利数量</th>
                <th className="table-header text-center">总计</th>
                <th className="table-header text-right">占比</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {regionData.map((item) => (
                <tr key={item.region} className="hover:bg-gray-50">
                  <td className="table-cell font-medium">{item.regionName}</td>
                  <td className="table-cell text-center">{item.trademarks}</td>
                  <td className="table-cell text-center">{item.patents}</td>
                  <td className="table-cell text-center font-semibold">{item.total}</td>
                  <td className="table-cell text-right">
                    {((item.total / reportData.totalAssets) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-50 font-semibold">
                <td className="table-cell">合计</td>
                <td className="table-cell text-center">{reportData.trademarks}</td>
                <td className="table-cell text-center">{reportData.patents}</td>
                <td className="table-cell text-center text-primary-600">{reportData.totalAssets}</td>
                <td className="table-cell text-right">100%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
