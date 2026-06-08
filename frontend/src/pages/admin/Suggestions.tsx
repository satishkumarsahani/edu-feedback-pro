import React, { useState, useEffect } from 'react';
import { MessageSquareText, Search, User } from 'lucide-react';
import { apiClient } from '../../api/client';

export const Suggestions = () => {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const response = await apiClient.get('/principal/suggestions');
        setSuggestions(response.data.data);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSuggestions();
  }, []);

  const filteredSuggestions = suggestions.filter(sug => 
    sug.teacher?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sug.student?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 h-full flex flex-col animate-in fade-in duration-500 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Suggestions</h1>
          <p className="text-slate-500 text-sm mt-1">Review qualitative feedback and suggestions from students.</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search by teacher or student name..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm font-medium text-slate-500">
            {filteredSuggestions.length} Suggestions
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {isLoading ? (
            <div className="flex justify-center p-8 text-slate-500">Loading suggestions...</div>
          ) : filteredSuggestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-slate-500">
              <MessageSquareText className="w-12 h-12 text-slate-300 mb-4" />
              <p className="text-lg font-medium text-slate-700">No suggestions found.</p>
              <p className="text-sm">Either no feedback exists or it didn't match your search.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredSuggestions.map((sug) => (
                <div key={sug.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <MessageSquareText className="w-16 h-16 text-blue-600" />
                  </div>
                  
                  <div className="flex items-center gap-3 mb-4 border-b border-slate-100 pb-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{sug.student?.name || 'Anonymous'}</p>
                      <p className="text-xs text-slate-500 mt-0.5">Stream: {sug.student?.class} • Semester: {sug.student?.section}</p>
                      <p className="text-xs text-slate-500 mt-0.5">To Teacher: {sug.teacher?.name}</p>
                    </div>
                  </div>

                  <div className="space-y-4 relative z-10">
                    {sug.bestThing && sug.bestThing.trim().length > 0 && (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2">Best Thing</p>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{sug.bestThing}</p>
                      </div>
                    )}
                    
                    {sug.improvements && sug.improvements.trim().length > 0 && (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">Improvements</p>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{sug.improvements}</p>
                      </div>
                    )}

                    {sug.additional && sug.additional.trim().length > 0 && (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Additional Comments</p>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{sug.additional}</p>
                      </div>
                    )}

                    {sug.customTextResponses && sug.customTextResponses.map((ct: any, idx: number) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">{ct.question}</p>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{ct.answer}</p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-50 text-xs text-slate-400">
                    Submitted: {new Date(sug.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
