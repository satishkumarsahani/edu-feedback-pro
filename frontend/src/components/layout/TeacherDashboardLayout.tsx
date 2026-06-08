import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, Users, BookOpen, TrendingUp, Presentation, FileText, FileBarChart, HelpCircle } from 'lucide-react';

export const TeacherDashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const authData = localStorage.getItem('user');
  const user = authData ? JSON.parse(authData) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/teacher', icon: LayoutDashboard },
    { name: 'Students', path: '/teacher/students', icon: Users },
    { name: 'Subjects', path: '/teacher/subjects', icon: BookOpen },
    { name: 'Monthly Evolution', path: '/teacher/evolution', icon: TrendingUp },
    { name: 'Class Teaching', path: '/teacher/classes', icon: Presentation },
    { name: 'Student Reports', path: '/teacher/reports', icon: FileText },
  ];

  return (
    <div className="h-screen overflow-hidden bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col fixed h-full z-20">
        <div className="p-6">
          <h1 className="text-2xl font-black text-indigo-900 tracking-tight">EduFeedback Pro</h1>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-lg transition-colors
                  ${isActive 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </button>
            );
          })}

          <div className="pt-6 mt-6 border-t border-slate-200">
            <button className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-3 px-4 rounded-lg shadow-sm transition-colors">
              <FileBarChart className="w-4 h-4" /> Generate Report
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-1">
           <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <HelpCircle className="w-5 h-5" /> Help Center
          </button>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 ml-64 flex flex-col h-full overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-8 py-5 flex justify-between items-center z-10 shrink-0">
          <h2 className="text-lg font-bold text-slate-800">Teacher Portal</h2>
          
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-600">{user?.name || 'Teacher Name'}</span>
            <div className="w-10 h-10 rounded-full bg-indigo-900 text-white flex items-center justify-center font-bold shadow-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'T'}
            </div>
          </div>
        </header>
        
        <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
