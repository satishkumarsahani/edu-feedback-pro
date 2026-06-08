import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Award, AlertCircle } from 'lucide-react';
import { apiClient } from '../../api/client';

export const Analytics = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await apiClient.get('/principal/dashboard');
        setData(response.data.data);
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-slate-500 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p>Loading analytics data...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-slate-500 flex flex-col items-center gap-3">
          <AlertCircle className="w-10 h-10 text-red-400" />
          <p>Failed to load analytics data.</p>
        </div>
      </div>
    );
  }

  // Calculate some derived metrics
  const avgInstitutionalScore = data.departmentRankings && data.departmentRankings.length > 0 
    ? (data.departmentRankings.reduce((acc: number, curr: any) => acc + parseFloat(curr.score), 0) / data.departmentRankings.length).toFixed(1)
    : '0.0';

  return (
    <div className="md:h-full flex flex-col space-y-8 animate-in fade-in duration-500 pb-2 md:overflow-hidden">
      <div className="shrink-0">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Institutional Analytics</h1>
        <p className="text-slate-500 mt-2">Comprehensive overview of feedback performance across all departments.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 shrink-0">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden group hover:border-blue-300 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
            <BarChart3 className="w-20 h-20 text-blue-600" />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Students Participated</p>
          <div className="flex items-baseline gap-3">
            <h3 className="text-4xl font-black text-slate-900">{data.totalFeedback.toLocaleString()}</h3>
          </div>
          <p className="text-sm font-medium text-emerald-600 mt-2 flex items-center gap-1">
            <TrendingUp className="w-4 h-4" /> Students provided feedback
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden group hover:border-purple-300 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
            <Award className="w-20 h-20 text-purple-600" />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Institution Avg Score</p>
          <div className="flex items-baseline gap-3">
            <h3 className="text-4xl font-black text-slate-900">{avgInstitutionalScore}</h3>
            <span className="text-lg font-bold text-slate-400">/ 5.0</span>
          </div>
          <p className="text-sm font-medium text-slate-500 mt-2">Across {data.totalDepartments} departments</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden group hover:border-emerald-300 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
            <Users className="w-20 h-20 text-emerald-600" />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Total Students</p>
          <div className="flex items-baseline gap-3">
            <h3 className="text-4xl font-black text-slate-900">{data.totalStudents.toLocaleString()}</h3>
          </div>
          <p className="text-sm font-medium text-emerald-600 mt-2">Enrolled</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden group hover:border-amber-300 transition-colors">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
            <Award className="w-20 h-20 text-amber-600" />
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Total Subjects</p>
          <div className="flex items-baseline gap-3">
            <h3 className="text-4xl font-black text-slate-900">{data.totalSubjects?.toLocaleString() || 0}</h3>
          </div>
          <p className="text-sm font-medium text-amber-600 mt-2">Active Courses</p>
        </div>
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:flex-1 md:min-h-0 pb-4">
        
        {/* Department Rankings Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col md:h-full md:overflow-hidden">
          <h2 className="text-xl font-bold text-slate-900 mb-6 shrink-0">Department Performance Ranking</h2>
          
          <div className="space-y-6 flex-1 overflow-y-auto pr-4 custom-scrollbar pb-4">
            {data.departmentRankings && data.departmentRankings.length > 0 ? (
              data.departmentRankings.map((dept: any, index: number) => {
                const scorePercentage = (parseFloat(dept.score) / 5) * 100;
                // Assign a color based on score
                let barColor = 'bg-blue-500';
                if (parseFloat(dept.score) >= 4.5) barColor = 'bg-emerald-500';
                else if (parseFloat(dept.score) < 3.0) barColor = 'bg-red-500';
                else if (parseFloat(dept.score) < 4.0) barColor = 'bg-amber-500';

                return (
                  <div key={dept.id}>
                    <div className="flex justify-between items-end mb-2">
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 font-bold text-sm w-4">{index + 1}.</span>
                        <span className="font-bold text-slate-800">{dept.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900">{dept.score}</span>
                        <span className="text-xs text-slate-400 font-medium ml-1">/ 5.0</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200/50">
                      <div 
                        className={`${barColor} h-full rounded-full transition-all duration-1000 ease-out`}
                        style={{ width: `${scorePercentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-10 text-slate-500">No department data available.</div>
            )}
          </div>
        </div>

        {/* Top Performers Sidebar */}
        <div className="bg-gradient-to-b from-slate-900 to-slate-800 rounded-2xl shadow-xl border border-slate-700 p-6 text-white relative overflow-hidden flex flex-col h-full justify-center">
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 opacity-10 transform translate-x-1/4 -translate-y-1/4">
            <Award className="w-64 h-64" />
          </div>

          <div className="relative z-10 flex flex-col h-full overflow-y-auto custom-scrollbar pr-2 pb-2">
            <div className="flex items-center gap-3 mb-2 shrink-0">
              <div className="p-2 bg-amber-500/20 rounded-xl">
                <Award className="w-5 h-5 text-amber-400" />
              </div>
              <h2 className="text-lg font-bold">Top Department</h2>
            </div>

            {data.departmentRankings && data.departmentRankings.length > 0 ? (
              <div className="flex-1 flex flex-col justify-evenly gap-2">
                <div className="shrink-0">
                  <p className="text-slate-400 text-xs font-medium mb-1 uppercase tracking-wider">#1 Ranked</p>
                  <h3 className="text-xl lg:text-2xl font-black text-white">{data.departmentRankings[0].name}</h3>
                </div>
                
                <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10 shrink-0">
                  <p className="text-xs text-slate-300 font-medium mb-1">Average Score</p>
                  <p className="text-2xl lg:text-3xl font-bold text-amber-400 leading-none">{data.departmentRankings[0].score}</p>
                </div>
                
                <div className="shrink-0">
                  <p className="text-xs text-slate-400 font-medium mb-1">Total Submissions</p>
                  <p className="text-lg font-bold text-white">{data.departmentRankings[0].totalResponses.toLocaleString()}</p>
                </div>
              </div>
            ) : (
              <p className="text-slate-400">Not enough data.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
