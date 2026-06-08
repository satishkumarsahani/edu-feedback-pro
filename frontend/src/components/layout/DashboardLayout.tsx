import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, Users, GraduationCap, Building2, Book, MessageSquare, BarChart3, Settings, BookOpen, Menu, X } from 'lucide-react';

export const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    navigate('/login');
  };

  // Close mobile menu on route change
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
    <NavLink 
      to={to} 
      end={to === '/principal'}
      className={({ isActive }) => 
        `flex items-center gap-3 px-4 py-2 rounded-lg font-medium transition-colors ${
          isActive 
            ? 'bg-blue-600/10 text-blue-400' 
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`
      }
    >
      <Icon className="w-5 h-5" />
      {label}
    </NavLink>
  );

  return (
    <div className="min-h-screen md:h-screen bg-slate-50 flex md:overflow-hidden">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-72 bg-slate-900 flex flex-col transition-transform duration-300 shadow-2xl z-50 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 text-2xl font-bold border-b border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-600/20">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            EduFeedback
          </div>
          <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <div className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 mt-1">Overview</div>
          <NavItem to="/principal" icon={LayoutDashboard} label="Dashboard" />
          <NavItem to="/principal/analytics" icon={BarChart3} label="Analytics" />

          <div className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 mt-4">Management</div>
          <NavItem to="/principal/students" icon={GraduationCap} label="Students" />
          <NavItem to="/principal/teachers" icon={Users} label="Teachers" />
          <NavItem to="/principal/departments" icon={Building2} label="Departments" />
          <NavItem to="/principal/courses" icon={BookOpen} label="Courses" />
          <NavItem to="/principal/subjects" icon={Book} label="Subjects" />

          <div className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 mt-4">Feedback System</div>
          <NavItem to="/principal/sessions" icon={MessageSquare} label="Feedback Sessions" />
          <NavItem to="/principal/suggestions" icon={MessageSquare} label="Suggestions" />
          
          <div className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 mt-4">System</div>
          <NavItem to="/principal/settings" icon={Settings} label="Settings" />
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-400 rounded-lg hover:bg-red-500/10 transition-colors font-medium"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen md:h-screen md:overflow-hidden w-full">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-4 md:px-8 justify-between sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-semibold text-slate-800">Admin Portal</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-slate-600">Principal Admin</span>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-bold shadow-md ring-2 ring-white cursor-pointer hover:shadow-lg transition-all">
              P
            </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-visible md:overflow-auto bg-slate-50 p-4 md:p-8 custom-scrollbar">
          <div className="w-full h-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};
