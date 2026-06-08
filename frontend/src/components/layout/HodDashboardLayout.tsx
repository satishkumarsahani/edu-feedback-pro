import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, Users, FileText, Settings, HelpCircle, Plus, BookOpen, Book, Menu, X, Building2 } from 'lucide-react';
import { Button } from '../ui/Button';

export const HodDashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any>({});
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
    <NavLink 
      to={to} 
      end={to === '/hod'}
      className={({ isActive }) => 
        `flex items-center gap-3 px-4 py-2 rounded-lg font-medium transition-colors ${
          isActive 
            ? 'bg-blue-600 text-white shadow-md' 
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`
      }
    >
      <Icon className="w-5 h-5" />
      {label}
    </NavLink>
  );

  const getInitial = () => {
    if (user && user.name) {
      return user.name.charAt(0).toUpperCase();
    }
    return 'H';
  };

  return (
    <div className="h-screen bg-slate-50 flex overflow-hidden">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-72 bg-slate-50 border-r border-slate-200 flex flex-col transition-transform duration-300 z-50 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 text-2xl font-bold text-blue-900 flex items-center justify-between">
          EduFeedback Pro
          <button className="md:hidden text-slate-600" onClick={() => setIsMobileMenuOpen(false)}>
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <NavItem to="/hod" icon={LayoutDashboard} label="Dashboard" />
          <NavItem to="/hod/my-subjects" icon={BookOpen} label="My Subjects" />
          <NavItem to="/hod/my-students" icon={Users} label="My Students" />
          <NavItem to="/hod/teachers" icon={Users} label="Teachers" />
          <NavItem to="/hod/subjects" icon={Book} label="Subjects" />
          <NavItem to="/hod/allocation" icon={BookOpen} label="Teacher Subject Allocation" />
          <NavItem to="/hod/students" icon={Users} label="Students" />
          <NavItem to="/hod/reports" icon={FileText} label="Student Reports" />

          <div className="pt-6 pb-2">
            <hr className="border-slate-200 mb-6" />
            <Button className="w-full flex items-center justify-center gap-2 bg-[#2E3192] hover:bg-[#1f2165] text-white">
              <Plus className="w-4 h-4" /> Generate Report
            </Button>
          </div>
        </nav>

        <div className="p-4 mt-auto">
          <button className="flex items-center gap-3 w-full px-4 py-3 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors font-medium mb-1">
            <HelpCircle className="w-5 h-5" />
            Help Center
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors font-medium"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-4 md:px-8 justify-between sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-bold text-slate-800">
              HOD Portal
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-700">{user.name || 'HOD'}</span>
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold shadow-sm border border-blue-200">
              {getInitial()}
            </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-auto bg-[#fafafa] p-4 md:p-8 custom-scrollbar">
          <div className="w-full h-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};
