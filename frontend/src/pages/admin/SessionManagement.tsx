import React, { useState, useEffect } from 'react';
import { Plus, MessageSquare, Play, Square, MoreVertical, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

export const SessionManagement = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ academicYear: '', startDate: '', endDate: '' });

  const fetchSessions = async () => {
    try {
      const response = await apiClient.get('/sessions');
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/sessions', formData);
      setIsModalOpen(false);
      setFormData({ academicYear: '', startDate: '', endDate: '' });
      fetchSessions();
    } catch (error) {
      console.error('Error creating session:', error);
      alert('Failed to create session');
    }
  };

  const handleCloseSession = async (id: number) => {
    if (!window.confirm('Are you sure you want to close this session?')) return;
    try {
      await apiClient.put(`/sessions/${id}/close`);
      fetchSessions();
    } catch (error) {
      console.error('Error closing session:', error);
    }
  };

  const handleDeleteSession = async (id: number) => {
    if (!window.confirm('Are you sure you want to completely delete this session and all its feedback? This cannot be undone.')) return;
    try {
      await apiClient.delete(`/sessions/${id}`);
      fetchSessions();
    } catch (error) {
      console.error('Error deleting session:', error);
    }
  };

  const handleExportSession = async (id: number) => {
    try {
      const response = await apiClient.get(`/sessions/${id}/export`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `session_report_${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting session:', error);
      alert('Failed to export session report');
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col animate-in fade-in duration-500 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Feedback Sessions</h1>
          <p className="text-slate-500 text-sm mt-1">Open and close feedback collection periods for students.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 shadow-sm text-sm">
          <Plus className="w-4 h-4" /> Create Session
        </Button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-6">
          {isLoading ? (
            <div className="flex justify-center p-8 text-slate-500">Loading sessions...</div>
          ) : sessions.length === 0 ? (
            <div className="flex justify-center p-8 text-slate-500">No sessions found. Create one to begin.</div>
          ) : (
            <div className="grid gap-6">
              {sessions.map(session => (
                <div key={session.id} className={`border rounded-xl p-6 relative overflow-hidden ${session.status === 'OPEN' ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200 opacity-75 grayscale'}`}>
                  <div className={`absolute top-0 right-0 w-2 h-full ${session.status === 'OPEN' ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-slate-900">{session.academicYear}</h3>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${session.status === 'OPEN' ? 'bg-blue-100 text-blue-700 animate-pulse' : 'bg-slate-100 text-slate-700'}`}>
                          {session.status === 'OPEN' ? 'ACTIVE' : 'CLOSED'}
                        </span>
                      </div>
                      <p className="text-slate-600 text-sm">Started: {new Date(session.startDate).toLocaleDateString()} • Ends: {new Date(session.endDate).toLocaleDateString()}</p>
                      <div className="mt-4 flex gap-8">
                        <div>
                          <p className="text-xs font-semibold text-slate-500 uppercase">Students Submitted</p>
                          <p className="text-xl font-bold text-slate-800">{session.submissionsCount} <span className="text-sm font-normal text-slate-500">/ {session.totalStudents}</span></p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {session.status === 'OPEN' ? (
                        <Button variant="danger" onClick={() => handleCloseSession(session.id)} className="flex items-center justify-center gap-2 text-sm w-full">
                          <Square className="w-4 h-4" /> Close Session
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          onClick={() => handleExportSession(session.id)}
                          className="flex items-center justify-center gap-2 text-sm bg-white w-full border-blue-600 text-blue-600 hover:bg-blue-50 hover:border-blue-700"
                        >
                          Export Report
                        </Button>
                      )}
                      {session.status !== 'OPEN' && (
                        <Button variant="outline" onClick={() => handleDeleteSession(session.id)} className="flex items-center justify-center gap-2 text-sm text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 bg-white w-full">
                          <X className="w-4 h-4" /> Delete Session
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-lg text-slate-800">Create New Session</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSession} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Academic Year / Semester Name</label>
                <input 
                  type="text" 
                  required 
                  className="w-full border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g., Spring Semester 2026"
                  value={formData.academicYear}
                  onChange={e => setFormData({...formData, academicYear: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    required 
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.startDate}
                    onChange={e => setFormData({...formData, startDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                  <input 
                    type="date" 
                    required 
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.endDate}
                    onChange={e => setFormData({...formData, endDate: e.target.value})}
                  />
                </div>
              </div>
              <p className="text-xs text-amber-600 font-medium">Note: Creating a new session will automatically close any currently active session.</p>
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit">Create Session</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
