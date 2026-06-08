import React, { useState, useEffect } from 'react';
import { Users, GraduationCap, Building2, MessageSquareText, Award } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { apiClient } from '../api/client';

const mockTrendData = [
  { month: 'Jan', score: 3.8 },
  { month: 'Feb', score: 4.1 },
  { month: 'Mar', score: 3.9 },
  { month: 'Apr', score: 4.3 },
  { month: 'May', score: 4.5 },
  { month: 'Jun', score: 4.7 }
];

export const PrincipalDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiClient.get('/principal/dashboard');
        setStats(response.data.data);
      } catch (error) {
        console.error('Failed to load dashboard stats', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">School Overview</h1>
          <p className="text-slate-500 text-sm mt-1">Current Academic Year: 2026-2027</p>
        </div>
        <button 
          onClick={() => {
            if (!stats || !stats.departmentRankings) return;
            const headers = ['Rank', 'Department', 'Score', 'Total Responses'];
            const rows = stats.departmentRankings.map((dept: any, i: number) => [i + 1, `"${dept.name}"`, dept.score, dept.totalResponses].join(','));
            const csv = [headers.join(','), ...rows].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'school_overview_report.csv';
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-blue-700 transition-colors"
        >
          Download Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stat Cards */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-xl">
            <GraduationCap className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Students</p>
            <p className="text-2xl font-bold text-slate-800">{stats?.totalStudents || 0}</p>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Subjects</p>
            <p className="text-2xl font-bold text-slate-800">{stats?.totalSubjects || 0}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="p-4 bg-purple-50 text-purple-600 rounded-xl">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Departments</p>
            <p className="text-2xl font-bold text-slate-800">{stats?.totalDepartments || 0}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="p-4 bg-amber-50 text-amber-600 rounded-xl">
            <MessageSquareText className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Students Participated</p>
            <p className="text-2xl font-bold text-slate-800">{stats?.totalFeedback || 0}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col h-[400px]">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">School Performance Trends</h3>
          <div className="flex-1 w-full min-h-0">
            {stats?.performanceTrends && stats.performanceTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.performanceTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis domain={[0, 5]} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                <Award className="w-12 h-12 mb-3 opacity-20" />
                <p>Not enough session data yet</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col h-[400px] overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800">HOD & Department Ranking</h3>
            <p className="text-sm text-slate-500">Overall performance based on student feedback</p>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-600 font-semibold sticky top-0 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3">Rank</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">HOD</th>
                  <th className="px-6 py-3">Score</th>
                  <th className="px-6 py-3">Feedbacks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats?.departmentRankings?.map((dept: any, index: number) => (
                  <tr key={dept.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        index === 0 ? 'bg-amber-100 text-amber-700' : 
                        index === 1 ? 'bg-slate-200 text-slate-700' : 
                        index === 2 ? 'bg-orange-100 text-orange-700' : 
                        'text-slate-500'
                      }`}>
                        {index + 1}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-800">{dept.name}</td>
                    <td className="px-6 py-4 text-slate-600">{dept.hodName}</td>
                    <td className="px-6 py-4">
                      <span className={`font-semibold ${parseFloat(dept.score) >= 4.0 ? 'text-emerald-600' : parseFloat(dept.score) > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                        {dept.score > 0 ? dept.score : 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{dept.totalResponses}</td>
                  </tr>
                ))}
                {!stats?.departmentRankings?.length && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No departments found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
