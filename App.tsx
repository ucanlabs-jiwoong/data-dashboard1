
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { RAW_CSV_DATA } from './constants';
import { RawSalesData, MonthlyStats } from './types';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ko-KR').format(value) + '원';
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-bold text-gray-800 mb-2">{label}</p>
        <p className="text-red-600 font-medium">
          매출액: {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

const CustomizedAxisTick = (props: any) => {
  const { x, y, payload, data } = props;
  const item = data.find((d: any) => d.month === payload.value);
  const growth = item?.growthRate;

  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={16} textAnchor="middle" fill="#64748b" fontSize={12} fontWeight={600}>
        {payload.value}
      </text>
      {growth !== undefined && growth !== null ? (
        <text 
          x={0} 
          y={0} 
          dy={36} 
          textAnchor="middle" 
          fill={growth >= 0 ? '#16a34a' : '#dc2626'} 
          fontSize={10} 
          fontWeight={700}
        >
          {growth >= 0 ? `▲${growth.toFixed(1)}%` : `▼${Math.abs(growth).toFixed(1)}%`}
        </text>
      ) : (
        <text x={0} y={0} dy={36} textAnchor="middle" fill="#cbd5e1" fontSize={10} fontWeight={400}>
          -
        </text>
      )}
    </g>
  );
};

const App: React.FC = () => {
  const processedData = useMemo(() => {
    const lines = RAW_CSV_DATA.split('\n');
    const rows = lines.slice(1);

    const raw: RawSalesData[] = rows.map(line => {
      const [month, product, revenue] = line.split(',');
      return { month, product, revenue: parseInt(revenue, 10) };
    });

    const monthlyMap = new Map<string, number>();
    raw.forEach(item => {
      const current = monthlyMap.get(item.month) || 0;
      monthlyMap.set(item.month, current + item.revenue);
    });

    let monthlyStats: MonthlyStats[] = Array.from(monthlyMap.entries()).map(([month, totalRevenue]) => ({
      month,
      totalRevenue
    }));

    const monthOrder = (m: string) => parseInt(m.replace('월', ''), 10);
    monthlyStats.sort((a, b) => monthOrder(a.month) - monthOrder(b.month));

    monthlyStats = monthlyStats.map((item, idx) => {
      if (idx === 0) return { ...item, growthRate: null };
      const prevRevenue = monthlyStats[idx - 1].totalRevenue;
      const growthRate = ((item.totalRevenue - prevRevenue) / prevRevenue) * 100;
      return { ...item, growthRate };
    });

    const totalAnnual = monthlyStats.reduce((sum, item) => sum + item.totalRevenue, 0);
    
    // 상반기/하반기 계산
    const h1Data = monthlyStats.filter(item => monthOrder(item.month) <= 6);
    const h2Data = monthlyStats.filter(item => monthOrder(item.month) > 6);
    const h1Total = h1Data.reduce((sum, item) => sum + item.totalRevenue, 0);
    const h2Total = h2Data.reduce((sum, item) => sum + item.totalRevenue, 0);
    const hDiffPercent = ((h2Total - h1Total) / h1Total) * 100;

    const avgMonthly = totalAnnual / monthlyStats.length;
    const maxMonth = [...monthlyStats].sort((a, b) => b.totalRevenue - a.totalRevenue)[0];

    return {
      monthlyStats,
      totalAnnual,
      avgMonthly,
      maxMonth,
      halfYearStats: [
        { name: '상반기 (1-6월)', value: h1Total, color: '#fecaca' },
        { name: '하반기 (7-12월)', value: h2Total, color: '#dc2626' }
      ],
      hDiffPercent
    };
  }, []);

  return (
    <div className="min-h-screen p-4 md:p-8 bg-[#fffcfc]">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <header className="mb-10 bg-white p-8 rounded-3xl shadow-sm border border-red-50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-50 rounded-full -mr-32 -mt-32 opacity-50"></div>
          <div className="relative z-10">
            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-600 text-white mb-4 tracking-wider uppercase">
              Growth Performance Insight
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
              한눈에 보는 <span className="text-red-600 underline decoration-red-200 underline-offset-8">월별 매출 트렌드</span>
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl leading-relaxed">
              비즈니스의 확장성과 수익성을 직관적으로 분석합니다. 
              월별 실적 변동과 상·하반기 성과 비교를 통해 성장의 맥락을 짚어보세요.
            </p>
          </div>
        </header>

        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 border-l-4 border-l-red-500 transition-all hover:shadow-md">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">연간 총 매출</p>
            <p className="text-2xl font-black text-gray-900">{formatCurrency(processedData.totalAnnual)}</p>
            <div className="mt-2 text-xs text-gray-500">전체 누적 실적</div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 border-l-4 border-l-red-600 transition-all hover:shadow-md">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">상반기 총액</p>
            <p className="text-2xl font-black text-gray-900">{formatCurrency(processedData.halfYearStats[0].value)}</p>
            <div className="mt-2 text-xs text-gray-400">1월 ~ 6월 합계</div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 border-l-4 border-l-red-700 transition-all hover:shadow-md">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">하반기 총액</p>
            <p className="text-2xl font-black text-gray-900">{formatCurrency(processedData.halfYearStats[1].value)}</p>
            <div className="mt-2 text-xs text-red-600 font-bold">상반기 대비 {processedData.hDiffPercent.toFixed(1)}% 증대</div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 border-l-4 border-l-orange-500 transition-all hover:shadow-md">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">최고 실적월</p>
            <p className="text-2xl font-black text-gray-900">{processedData.maxMonth.month}</p>
            <div className="mt-2 text-xs text-orange-600 font-bold">{formatCurrency(processedData.maxMonth.totalRevenue)}</div>
          </div>
        </div>

        {/* Middle Analysis Section: Main Chart & Half-Year Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Trend Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-gray-800">월별 매출 및 성장률 추이</h2>
              <div className="text-[10px] bg-red-50 text-red-600 px-2 py-1 rounded font-bold uppercase">Monthly Trend</div>
            </div>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={processedData.monthlyStats}
                  margin={{ top: 20, right: 10, left: 10, bottom: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fef2f2" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={<CustomizedAxisTick data={processedData.monthlyStats} />}
                    height={80}
                  />
                  <YAxis 
                    hide
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#fff5f5' }} />
                  <Bar 
                    dataKey="totalRevenue" 
                    radius={[6, 6, 0, 0]}
                    barSize={32}
                    animationDuration={1500}
                  >
                    {processedData.monthlyStats.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.month === processedData.maxMonth.month ? '#dc2626' : '#fecaca'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Half-Year Comparison Pie/Summary */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col items-center justify-center">
            <h2 className="text-xl font-bold text-gray-800 mb-6 w-full text-left">상·하반기 비중 비교</h2>
            <div className="h-[250px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={processedData.halfYearStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    animationDuration={1200}
                  >
                    {processedData.halfYearStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <p className="text-xs font-bold text-gray-400">H2 Growth</p>
                <p className="text-xl font-black text-red-600">+{processedData.hDiffPercent.toFixed(1)}%</p>
              </div>
            </div>
            <div className="w-full space-y-3 mt-4">
              {processedData.halfYearStats.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm font-bold text-gray-700">{item.name}</span>
                  </div>
                  <span className="text-sm font-mono font-bold text-gray-900">
                    {((item.value / processedData.totalAnnual) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Table Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-12">
          <div className="p-6 border-b border-gray-50 bg-red-50/10 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800">전략적 매출 데이터 분석</h2>
            <div className="flex space-x-2">
               <button className="px-3 py-1 text-xs font-bold text-red-600 bg-white border border-red-100 rounded-lg hover:bg-red-50">CSV 다운로드</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-red-50/30">
                <tr>
                  <th className="px-8 py-4 text-xs font-bold text-red-700 uppercase tracking-widest">분석 주기</th>
                  <th className="px-8 py-4 text-xs font-bold text-red-700 uppercase tracking-widest text-right">매출 실적</th>
                  <th className="px-8 py-4 text-xs font-bold text-red-700 uppercase tracking-widest text-right">모멘텀(성장률)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {processedData.monthlyStats.map((item) => {
                  const change = item.growthRate;
                  return (
                    <tr key={item.month} className="group hover:bg-red-50/20 transition-colors">
                      <td className="px-8 py-5">
                        <span className="font-bold text-gray-900">{item.month}</span>
                        {parseInt(item.month) <= 6 ? 
                          <span className="ml-2 text-[10px] bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded uppercase font-bold">H1</span> :
                          <span className="ml-2 text-[10px] bg-red-50 text-red-500 px-1.5 py-0.5 rounded uppercase font-bold">H2</span>
                        }
                      </td>
                      <td className="px-8 py-5 text-right font-mono text-gray-700 font-medium">
                        {formatCurrency(item.totalRevenue)}
                      </td>
                      <td className="px-8 py-5 text-right">
                        {change !== null && change !== undefined ? (
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${change >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(1)}%
                          </span>
                        ) : (
                          <span className="text-gray-300 text-xs font-bold italic">Reference</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="mt-12 text-center text-gray-400 text-sm pb-10 border-t border-gray-100 pt-8">
          <p className="mb-2 font-bold tracking-widest uppercase">Performance Analysis Dashboard v3.0</p>
          <p>&copy; 2024 Strategy Intelligence Group. Designed for High-Growth Enterprises.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
