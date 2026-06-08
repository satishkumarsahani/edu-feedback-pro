import React, { useState, useEffect } from 'react';
import { BookOpen, AlertCircle, Search } from 'lucide-react';
import { apiClient } from '../../api/client';

interface TeacherSubjectsProps {
  mineOnly?: boolean;
}

export const TeacherSubjects: React.FC<TeacherSubjectsProps> = ({ mineOnly }) => {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTeacherSubjects();
  }, []);

  const fetchTeacherSubjects = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const url = mineOnly ? '/allocations?mine=true' : '/allocations';
      const response = await apiClient.get(url);
      setSubjects(response.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch assigned subjects. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSubjects = subjects.filter(sub => 
    sub.subject.toLowerCase().includes(searchTerm.toLowerCase()) || 
    sub.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.section.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Subjects</h1>
          <p className="text-slate-500 text-sm mt-1">View the subjects, streams, and semesters you are assigned to teach.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/50">
          <div className="relative w-full max-w-md">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by subject, stream or semester..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        {/* Subjects List Placeholder */}
        {isLoading ? (
          <div className="p-12 text-center text-slate-500">
            <BookOpen className="w-8 h-8 mx-auto mb-3 text-slate-300 animate-pulse" />
            <p>Loading your assigned subjects...</p>
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <BookOpen className="w-8 h-8 mx-auto mb-3 text-slate-300" />
            <p>No subjects found. You have not been assigned any subjects yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {filteredSubjects.map((sub, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col h-full group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
                <div className="w-12 h-12 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-slate-800 mb-1">{sub.subject}</h3>
                <div className="flex flex-col gap-2 mt-auto pt-4">
                  <div className="flex justify-between items-center text-sm border-t border-slate-100 pt-3">
                    <span className="text-slate-500 font-medium">Stream/Course</span>
                    <span className="font-semibold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-md">{sub.course}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-t border-slate-100 pt-2">
                    <span className="text-slate-500 font-medium">Semester</span>
                    <span className="font-semibold text-slate-800 bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md">{sub.section}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
