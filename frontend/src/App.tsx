import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { PrincipalDashboard } from './pages/PrincipalDashboard';
import { StudentManagement } from './pages/admin/StudentManagement';
import { TeacherManagement } from './pages/admin/TeacherManagement';
import { DepartmentManagement } from './pages/admin/DepartmentManagement';
import { CourseManagement } from './pages/admin/CourseManagement';
import { SessionManagement } from './pages/admin/SessionManagement';
import { Settings } from './pages/admin/Settings';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { TeacherDashboardLayout } from './components/layout/TeacherDashboardLayout';
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { TeacherSubjects } from './pages/teacher/TeacherSubjects';
import { HodDashboardLayout } from './components/layout/HodDashboardLayout';
import { HodDashboard } from './pages/hod/HodDashboard';
import { TeacherSubjectAllocation } from './pages/hod/TeacherSubjectAllocation';
import { SubjectManagement } from './pages/hod/SubjectManagement';

import { Analytics } from './pages/admin/Analytics';
import { Suggestions } from './pages/admin/Suggestions';
import { StudentReports } from './pages/hod/StudentReports';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        
        {/* Principal Routes */}
        <Route path="/principal" element={<DashboardLayout />}>
          <Route index element={<PrincipalDashboard />} />
          <Route path="students" element={<StudentManagement />} />
          <Route path="teachers" element={<TeacherManagement />} />
          <Route path="departments" element={<DepartmentManagement />} />
          <Route path="courses" element={<CourseManagement />} />
          <Route path="subjects" element={<SubjectManagement />} />
          <Route path="sessions" element={<SessionManagement />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="suggestions" element={<Suggestions />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* HOD Routes */}
        <Route path="/hod" element={<HodDashboardLayout />}>
          <Route index element={<HodDashboard />} />
          <Route path="my-subjects" element={<TeacherSubjects mineOnly />} />
          <Route path="my-students" element={<StudentManagement mineOnly />} />
          <Route path="teachers" element={<TeacherManagement />} />
          <Route path="subjects" element={<SubjectManagement />} />
          <Route path="allocation" element={<TeacherSubjectAllocation />} />
          <Route path="students" element={<StudentManagement />} />
          <Route path="reports" element={<StudentReports />} />
          <Route path="surveys" element={<div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 h-64 flex items-center justify-center text-slate-500 font-medium">Survey Management Module Coming Soon...</div>} />
          <Route path="faculty" element={<div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 h-64 flex items-center justify-center text-slate-500 font-medium">Faculty Analysis Module Coming Soon...</div>} />
          <Route path="settings" element={<div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 h-64 flex items-center justify-center text-slate-500 font-medium">Institutional Settings Module Coming Soon...</div>} />
        </Route>

        {/* Student Routes */}
        <Route path="/student" element={<StudentDashboard />} />

        {/* Teacher Routes */}
        <Route path="/teacher" element={<TeacherDashboardLayout />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="students" element={<StudentManagement />} />
          <Route path="subjects" element={<TeacherSubjects />} />
          <Route path="evolution" element={<div className="p-8 text-slate-500 text-center bg-white rounded-xl shadow-sm border border-slate-100">Monthly evolution module coming soon...</div>} />
          <Route path="classes" element={<div className="p-8 text-slate-500 text-center bg-white rounded-xl shadow-sm border border-slate-100">Class teaching module coming soon...</div>} />
          <Route path="reports" element={<div className="p-8 text-slate-500 text-center bg-white rounded-xl shadow-sm border border-slate-100">Student reports module coming soon...</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
