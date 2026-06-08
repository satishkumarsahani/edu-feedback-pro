import React, { useState, useEffect } from 'react';
import { Download, Filter, Star } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { apiClient } from '../../api/client';

export const TeacherDashboard = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await apiClient.get('/teacher-portal/analytics');
        setAnalytics(response.data);
      } catch (error) {
        console.error("Failed to fetch teacher analytics", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-slate-500 font-medium">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Students Analytics</h1>
          <p className="text-slate-500 mt-1">Teacher overview and student sentiment analysis.</p>
        </div>
        <button 
          onClick={() => {
            if (!analytics || !analytics.scoreboard) return;
            const headers = ['Class', 'Section', 'Score', 'Feedbacks'];
            const rows = analytics.scoreboard.map((item: any) => [
              `"${item.streamName}"`, 
              `"${item.semester}"`, 
              item.score, 
              `"${item.feedbacks}"`
            ].join(','));
            const csv = [headers.join(','), ...rows].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'teacher_analytics_report.csv';
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-colors"
        >
          <Download className="w-4 h-4" /> Export Dept Data
        </button>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between h-40">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Student Feedback Count</p>
          <h2 className="text-5xl font-black text-slate-800">{analytics?.feedbackCount || 0}</h2>
          <div className="w-full bg-slate-100 h-1.5 mt-4 rounded-full overflow-hidden">
            <div className="bg-indigo-600 h-full w-2/3 rounded-full"></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between h-40">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Avg Rating</p>
          <div className="flex items-center gap-3">
            <h2 className="text-5xl font-black text-indigo-600">{analytics?.avgRating || '0.00'}</h2>
            <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
          </div>
          <p className="text-sm text-slate-500 mt-2">Target: 4.50</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between h-40">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Students</p>
          <div>
            <div className="flex items-baseline gap-2 mb-2">
              <h2 className="text-5xl font-black text-slate-800 leading-none">{analytics?.totalStudents || 0}</h2>
              <span className="text-sm font-medium text-slate-500">Active</span>
            </div>
            <div className="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-sm ml-1">
              {analytics?.totalStudents || 0}
            </div>
          </div>
        </div>

      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Radar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Performance Core Comparison</h3>
            <button className="text-slate-400 hover:text-slate-600">
              <span className="text-xl leading-none">⋮</span>
            </button>
          </div>
          
          <div className="h-[350px] w-full flex items-center justify-center border border-slate-50 rounded-xl bg-slate-50/50 pt-4">
            {analytics?.radarData && analytics.radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={analytics.radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
                  <Radar
                    name="Teacher"
                    dataKey="A"
                    stroke="#4f46e5"
                    fill="#818cf8"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 text-sm">Not enough data for comparison chart.</div>
            )}
          </div>
          <div className="flex justify-center gap-8 mt-6">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <div className="w-3 h-3 rounded-sm bg-indigo-100 border border-indigo-300"></div> Dept. Average
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <div className="w-3 h-3 rounded-sm bg-indigo-400 border border-indigo-600"></div> Top Decile
            </div>
          </div>
        </div>

        {/* Scoreboard Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Stream and Semester Scoreboard</h3>
            <button className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-md text-slate-500 hover:bg-slate-50">
              <Filter className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs font-bold text-slate-600 uppercase bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 rounded-tl-lg">Stream Name</th>
                  <th className="px-4 py-3">Semester</th>
                  <th className="px-4 py-3">Feedbacks</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3 rounded-tr-lg text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics?.scoreboard?.map((row: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-md bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-xs">
                          {row.streamName.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-800">{row.streamName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-500">{row.semester}</td>
                    <td className="px-4 py-4 text-slate-500">{row.feedbacks}</td>
                    <td className="px-4 py-4 font-medium text-slate-800">{row.score}</td>
                    <td className="px-4 py-4 text-right">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {(!analytics?.scoreboard || analytics.scoreboard.length === 0) && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No stream data available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer Scrollbar mock */}
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
             <div className="flex items-center gap-2 flex-1 mr-4">
                <span className="text-slate-300">◀</span>
                <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div className="bg-slate-400 w-1/3 h-full rounded-full"></div>
                </div>
                <span className="text-slate-300">▶</span>
             </div>
             <div className="flex items-center gap-4">
               <span>Showing {analytics?.scoreboard?.length || 0} classes</span>
               <div className="flex gap-2 text-slate-300">
                 <span>&lt;</span>
                 <span>&gt;</span>
               </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};
