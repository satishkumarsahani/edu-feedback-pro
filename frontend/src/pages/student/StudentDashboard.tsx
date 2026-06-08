import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, Bell, User as UserIcon, BookOpen, Clock, Users, Calendar } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { FeedbackWizard } from './FeedbackWizard';
import { EventFeedbackWizard } from './EventFeedbackWizard';
import { apiClient } from '../../api/client';
import { useNavigate } from 'react-router-dom';

export const StudentDashboard = () => {
  const [selectedTeacher, setSelectedTeacher] = useState<any | null>(null);
  const [assignedTeachers, setAssignedTeachers] = useState<any[]>([]);
  const [sessionActive, setSessionActive] = useState(false);
  const [eventStatus, setEventStatus] = useState({ sessionActive: false, completed: false });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'teachers' | 'history' | 'events'>('teachers');
  const [isEventWizardOpen, setIsEventWizardOpen] = useState(false);
  const navigate = useNavigate();

  // User info logic
  const authData = localStorage.getItem('user');
  const user = authData ? JSON.parse(authData) : null;

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [teachersRes, eventRes] = await Promise.all([
        apiClient.get('/student-feedback/my-teachers'),
        apiClient.get('/student-feedback/event/status')
      ]);
      setSessionActive(teachersRes.data.sessionActive);
      setAssignedTeachers(teachersRes.data.assignedTeachers || []);
      setEventStatus(eventRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (selectedTeacher) {
    return (
      <FeedbackWizard 
        teachers={[selectedTeacher]} 
        onComplete={() => { setSelectedTeacher(null); fetchData(); }} 
        onCancel={() => setSelectedTeacher(null)} 
      />
    );
  }

  if (isEventWizardOpen) {
    return (
      <EventFeedbackWizard 
        onComplete={() => { setIsEventWizardOpen(false); fetchData(); }} 
        onCancel={() => setIsEventWizardOpen(false)} 
      />
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex justify-center items-center">
        <div className="text-slate-500 font-medium">Loading your dashboard...</div>
      </div>
    );
  }

  const completedCount = assignedTeachers.filter(t => t.completed).length;
  const totalCount = assignedTeachers.length;
  const completionPercentage = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-slate-50 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center z-10 sticky top-0">
        <div className="flex items-center gap-6">
          <h1 className="text-2xl font-black text-indigo-900 tracking-tight">EduFeedback Pro</h1>
        </div>
        <div className="flex items-center gap-5">
          <button 
            onClick={handleLogout}
            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold py-2 px-6 rounded-lg transition-colors border border-indigo-200"
          >
            Log Out
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex flex-col md:flex-row w-full p-6 md:p-8 gap-8 md:overflow-hidden">
        
        {/* Sidebar */}
        <aside className="w-full md:w-64 shrink-0 flex flex-col gap-6 md:overflow-y-auto pr-2 pb-8 custom-scrollbar">
          <nav className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <button 
              onClick={() => setActiveTab('teachers')}
              className={`w-full flex items-center gap-3 px-6 py-4 font-medium transition-all ${activeTab === 'teachers' ? 'bg-indigo-600 text-white shadow-inner' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Users className="w-5 h-5" /> Your Teachers
            </button>
            <button 
              onClick={() => setActiveTab('events')}
              className={`w-full flex items-center gap-3 px-6 py-4 font-medium transition-all ${activeTab === 'events' ? 'bg-indigo-600 text-white shadow-inner' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Calendar className="w-5 h-5" /> College Event
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`w-full flex items-center gap-3 px-6 py-4 font-medium transition-all ${activeTab === 'history' ? 'bg-indigo-600 text-white shadow-inner' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Clock className="w-5 h-5" /> Feedback History
            </button>
          </nav>

          {/* Profile Widget */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
              <UserIcon className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">{user?.name || 'Student'}</h2>
            <p className="text-sm font-medium text-slate-500 mb-4">{user?.class || 'N/A'}{user?.section ? ` (${user.section})` : ''}</p>
            
            <div className="w-full space-y-3 text-sm text-left">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Roll No</span>
                <span className="font-semibold text-slate-800">{user?.rollNumber || 'N/A'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">DOB</span>
                <span className="font-semibold text-slate-800">{user?.dob ? new Date(user.dob).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Mobile</span>
                <span className="font-semibold text-slate-800">{user?.mobileNo || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-900 rounded-xl p-6 shadow-md text-white">
            <h3 className="text-lg font-bold mb-4">Completion</h3>
            <div className="flex justify-between items-end mb-2">
              <span className="text-indigo-200 text-sm font-medium">Status</span>
              <span className="text-xl font-bold">{completedCount} <span className="text-indigo-300 text-base">/ {totalCount}</span></span>
            </div>
            <div className="w-full bg-indigo-950/50 rounded-full h-2 overflow-hidden">
              <div className="bg-indigo-400 h-2 rounded-full transition-all duration-1000" style={{ width: `${completionPercentage}%` }}></div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 md:overflow-y-auto pr-4 pb-8 custom-scrollbar">
          {activeTab === 'teachers' && (
            <div className="animate-in fade-in duration-300">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900">Active Submissions</h2>
                <p className="text-slate-500 mt-1">Provide honest feedback to help improve the learning experience.</p>
              </div>

              {!sessionActive ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">No Active Feedback Session</h3>
                  <p className="text-slate-500">There is currently no open feedback session for your class. Check back later!</p>
                </div>
              ) : assignedTeachers.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
                  <p className="text-slate-500">No teachers assigned to you for feedback.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {assignedTeachers.map((teacher) => (
                    <div key={teacher.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                          <UserIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-lg">{teacher.name}</h3>
                          <p className="text-sm font-medium text-slate-500 mt-0.5">{teacher.subject}</p>
                        </div>
                      </div>
                      <div className="w-full sm:w-auto shrink-0">
                        {teacher.completed ? (
                          <div className="flex items-center justify-center gap-2 text-indigo-600 font-bold bg-indigo-50 px-6 py-2.5 rounded-lg border border-indigo-100 w-full sm:w-auto">
                            <CheckCircle2 className="w-5 h-5" /> Completed
                          </div>
                        ) : (
                          <button 
                            onClick={() => setSelectedTeacher(teacher)}
                            className="w-full sm:w-auto bg-indigo-900 hover:bg-indigo-800 text-white font-semibold py-2.5 px-8 rounded-lg transition-colors shadow-sm"
                          >
                            Submit<br/>Feedback
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="animate-in fade-in duration-300">
               <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900">Feedback History</h2>
                <p className="text-slate-500 mt-1">Review the teachers you have already submitted feedback for.</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">History Empty</h3>
                  <p className="text-slate-500">You can only view history for completed feedback sessions.</p>
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="animate-in fade-in duration-300">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900">College Event Feedback</h2>
                <p className="text-slate-500 mt-1">Share your thoughts on recent college events.</p>
              </div>

              {!eventStatus.sessionActive ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">No Active Event Feedback</h3>
                  <p className="text-slate-500">There is currently no open event feedback session.</p>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <h3 className="font-bold text-slate-900 text-xl mb-2">General Event Feedback</h3>
                    <p className="text-slate-600">Please complete this questionnaire regarding the recent college activities.</p>
                  </div>
                  <div className="shrink-0 w-full md:w-auto">
                    {eventStatus.completed ? (
                      <div className="flex items-center justify-center gap-2 text-emerald-600 font-bold bg-emerald-50 px-8 py-3 rounded-lg border border-emerald-100 w-full md:w-auto">
                        <CheckCircle2 className="w-6 h-6" /> Completed
                      </div>
                    ) : (
                      <button 
                        onClick={() => setIsEventWizardOpen(true)}
                        className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors shadow-sm text-lg"
                      >
                        Start Feedback
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
