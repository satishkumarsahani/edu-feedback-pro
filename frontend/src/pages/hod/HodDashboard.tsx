import React from 'react';
import { Download, Users } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

const defaultRadarData = [
  { subject: 'Pedagogy', A: 0, B: 0, fullMark: 100 },
  { subject: 'Expertise', A: 0, B: 0, fullMark: 100 },
  { subject: 'Engagement', A: 0, B: 0, fullMark: 100 },
  { subject: 'Communication', A: 0, B: 0, fullMark: 100 },
  { subject: 'Support', A: 0, B: 0, fullMark: 100 },
];

export const HodDashboard = () => {
  const [stats, setStats] = React.useState<any>(null);
  const [facultyData, setFacultyData] = React.useState<any[]>([]);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const { apiClient } = await import('../../api/client');
        const resStats = await apiClient.get('/hod/dashboard-stats');
        setStats(resStats.data);
        
        const resScoreboard = await apiClient.get('/hod/faculty-scoreboard');
        setFacultyData(resScoreboard.data);
      } catch (err) {
        console.error('Failed to load HOD data', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-[2rem] font-bold text-slate-900 leading-tight">
            {stats ? `${stats.departmentName} Analytics` : 'Department Analytics'}
          </h1>
          <p className="text-slate-500 text-base mt-1">Faculty overview and student sentiment analysis.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="bg-white border-slate-300 text-[#344054] hover:bg-slate-50 flex items-center gap-2 px-5 py-2.5 rounded-lg shadow-sm font-medium">
            <Download className="w-4 h-4" /> Export Dept Data
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1 */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase mb-4">Students Participated</div>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-[3rem] font-bold text-[#101828] leading-none">
              {stats ? stats.departmentFeedbackCount : '...'}
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden flex">
            <div className="bg-[#101828] w-3/4 h-full rounded-l-full"></div>
            <div className="bg-blue-100 w-1/4 h-full"></div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase mb-4">Avg Rating</div>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-[3rem] font-bold text-[#444CE7] leading-none">
              {stats ? stats.avgRating : '...'}
            </span>
            <svg className="w-6 h-6 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
          <div className="text-sm text-slate-500 font-medium">Institutional Target: 4.50</div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 tracking-wider uppercase mb-4">Total Teachers</div>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-[3rem] font-bold text-[#101828] leading-none">
              {stats ? stats.totalTeachers : '...'}
            </span>
            <span className="text-sm font-medium text-slate-500">Active</span>
          </div>
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-700">
              {stats ? stats.totalTeachers : 0}
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-[#101828]">Performance Core Comparison</h3>
            <button className="text-slate-400 hover:text-slate-600">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center border border-slate-100 rounded-xl p-4 bg-white relative">
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={stats?.radarData || defaultRadarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Top Decile" dataKey="A" stroke="#444CE7" strokeWidth={2} fill="#444CE7" fillOpacity={0.15} />
                <Radar name="Dept. Average" dataKey="B" stroke="#94a3b8" strokeWidth={2} fill="transparent" />
              </RadarChart>
            </ResponsiveContainer>
            
            <div className="flex gap-6 mt-4 pb-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#101828]"></div>
                <span className="text-xs text-slate-600 font-medium">Dept. Average</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#444CE7]"></div>
                <span className="text-xs text-slate-600 font-medium">Top Decile</span>
              </div>
            </div>
          </div>
        </div>

        {/* Faculty Scoreboard Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-lg font-bold text-[#101828]">Faculty Scoreboard</h3>
            <button className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
          </div>
          
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#f8fafc] text-slate-600 font-medium">
                <tr>
                  <th className="px-6 py-4">Faculty Name</th>
                  <th className="px-6 py-4">Discipline</th>
                  <th className="px-6 py-4">Feedbacks</th>
                  <th className="px-6 py-4">Score</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {facultyData.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      No teachers found in this department.
                    </td>
                  </tr>
                ) : (
                  facultyData.map((faculty, i) => (
                    <tr key={faculty.id || i} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                          {faculty.name.substring(0, 2)}
                        </div>
                        <span className="font-medium text-slate-900">{faculty.name}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {faculty.subject || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-sm">
                        {faculty.responses} reviews
                      </td>
                      <td className="px-6 py-4">
                        <span className={`font-semibold ${parseFloat(faculty.score) >= 4.0 ? 'text-emerald-600' : parseFloat(faculty.score) > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                          {faculty.score > 0 ? faculty.score : 'N/A'}
                        </span>
                        {faculty.score > 0 && <span className="text-slate-400 text-sm ml-1">/5.0</span>}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          faculty.status === 'Excellent' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                          faculty.status === 'Needs Review' ? 'bg-red-100 text-red-800 border-red-200' :
                          faculty.status === 'Good' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                          'bg-slate-100 text-slate-800 border-slate-200'
                        }`}>
                          {faculty.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <div className="p-4 border-t border-slate-100 flex justify-between items-center text-sm text-slate-500">
            <span>Showing 4 of 50 teachers</span>
            <div className="flex gap-2">
              <button className="p-1 text-slate-400 hover:text-slate-600"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg></button>
              <button className="p-1 text-slate-400 hover:text-slate-600"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
