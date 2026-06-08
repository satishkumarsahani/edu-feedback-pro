import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { BookOpen, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';

export const Login = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState<'STUDENT' | 'STAFF'>('STUDENT');
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const response = await apiClient.post('/auth/login', {
        loginId,
        password,
        isStudent: role === 'STUDENT'
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      if (response.data.user.role === 'STUDENT') {
        navigate('/student');
      } else if (response.data.user.role === 'TEACHER') {
        navigate('/teacher');
      } else if (response.data.user.role === 'HOD') {
        navigate('/hod');
      } else {
        navigate('/principal');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to connect to the server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-sky-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-sky-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[-10%] left-[20%] w-96 h-96 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>

      <div className="max-w-md w-full bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-sky-900/10 p-8 sm:p-10 space-y-8 border border-white relative z-10">
        <div className="text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-gradient-to-br from-sky-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-sky-500/30 transform transition-transform hover:scale-105">
            <BookOpen className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">EduFeedback Pro</h1>
          <p className="mt-2 text-slate-500 font-medium">Secure access to your portal</p>
        </div>

        <div className="flex p-1.5 bg-slate-100/80 rounded-xl">
          <button 
            type="button"
            className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-200 ${role === 'STUDENT' ? 'bg-white shadow-sm text-indigo-900' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setRole('STUDENT')}
          >
            Student
          </button>
          <button 
            type="button"
            className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-200 ${role === 'STAFF' ? 'bg-white shadow-sm text-indigo-900' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setRole('STAFF')}
          >
            Staff / Admin
          </button>
        </div>
        
        <form className="space-y-5" onSubmit={handleLogin}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {role === 'STUDENT' ? (
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Input label="Roll Number" value={loginId} onChange={e => setLoginId(e.target.value)} placeholder="e.g. CS2023001" required />
              <Input label="Date of Birth" value={password} onChange={e => setPassword(e.target.value)} type="date" required />
            </div>
          ) : (
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Input label="Email Address" value={loginId} onChange={e => setLoginId(e.target.value)} type="email" placeholder="admin@school.edu" required />
              <Input label="Password" value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="••••••••" required />
            </div>
          )}
          
          <Button type="submit" className="w-full py-3.5 text-lg font-bold shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 transition-all bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl" disabled={isLoading}>
            {isLoading ? 'Authenticating...' : 'Secure Sign In'}
          </Button>
        </form>

        <div className="text-center text-sm text-slate-400">
          <p>&copy; 2026 EduFeedback Systems. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};
