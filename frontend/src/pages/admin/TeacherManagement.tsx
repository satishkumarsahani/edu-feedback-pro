import React, { useState, useEffect } from 'react';
import { Search, Plus, Upload, Download, Trash2, Edit, AlertCircle, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

interface Teacher {
  id: number;
  email: string;
  name: string;
  role: string;
  department: { name: string } | null;
  isActive: boolean;
}

export const TeacherManagement = () => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'TEACHER', departmentId: '' });

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isHOD = user.role === 'HOD';

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState({ name: '', email: '', password: '', role: 'TEACHER', departmentId: '' });

  useEffect(() => {
    fetchTeachers();
    fetchDepartments();
  }, []);

  const fetchTeachers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.get('/teachers');
      setTeachers(response.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to connect to the backend database. Please ensure MySQL is configured and the backend server is running.');
      setTeachers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await apiClient.get('/departments');
      setDepartments(response.data);
    } catch (err) {
      console.error('Could not load departments for the dropdown', err);
    }
  };

  const handleCreateTeacher = async () => {
    if (!formData.name || !formData.email || !formData.password) return alert('Name, Email, and Password are required');
    try {
      await apiClient.post('/teachers', formData);
      setIsAddModalOpen(false);
      setFormData({ name: '', email: '', password: '', role: 'TEACHER', departmentId: '' });
      fetchTeachers(); // refresh list
    } catch (err) {
      alert('Failed to create teacher. Check if email is already in use.');
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(teachers.map(t => t.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Are you sure you want to permanently delete ${selectedIds.length} selected teachers?`)) {
      try {
        await apiClient.post('/teachers/bulk-delete', { ids: selectedIds });
        setTeachers(teachers.filter(t => !selectedIds.includes(t.id)));
        setSelectedIds([]);
      } catch (err) {
        alert('Failed to delete teachers. Check backend connection.');
      }
    }
  };

  const handleSingleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this teacher?')) {
      try {
        await apiClient.post('/teachers/bulk-delete', { ids: [id] });
        setTeachers(teachers.filter(t => t.id !== id));
        setSelectedIds(selectedIds.filter(i => i !== id));
      } catch (err) {
        alert('Failed to delete teacher. Check backend connection.');
      }
    }
  };

  const handleUpdateClick = (teacher: Teacher) => {
    setEditingTeacherId(teacher.id);
    setEditFormData({
      name: teacher.name,
      email: teacher.email,
      password: '', // Leave blank to not change password
      role: teacher.role,
      departmentId: String(departments.find(d => d.name === teacher.department?.name)?.id || '')
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateSubmit = async () => {
    if (!editingTeacherId || !editFormData.name || !editFormData.email) return alert('Name and Email are required');
    try {
      // If password is blank, remove it from the payload
      const payload = { ...editFormData };
      if (!payload.password) delete (payload as any).password;
      
      await apiClient.put(`/teachers/${editingTeacherId}`, payload);
      setIsEditModalOpen(false);
      setEditingTeacherId(null);
      fetchTeachers();
    } catch (err) {
      alert('Failed to update teacher.');
    }
  };

  const handleBulkUpdate = () => {
    window.alert('Bulk update not supported. Please use the edit button on individual rows.');
  };

  const handleExport = async () => {
    try {
      const response = await apiClient.get('/teachers/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'teachers.xlsx');
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      alert('Failed to export teachers. Check backend connection.');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setIsLoading(true);
      const response = await apiClient.post('/teachers/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert(response.data.message || 'Import successful');
      fetchTeachers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to import teachers.');
    } finally {
      setIsLoading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Teacher Management</h1>
          <p className="text-slate-500 text-sm mt-1">Manage faculty members, HODs, and their subject assignments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="flex items-center gap-2 bg-white text-sm" onClick={fetchTeachers}>
            Refresh
          </Button>
          <Button variant="outline" className="flex items-center gap-2 bg-white text-sm" onClick={handleExport}>
            <Download className="w-4 h-4" /> Export
          </Button>
          <Button variant="outline" className="flex items-center gap-2 bg-white text-sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-4 h-4" /> Import Excel
          </Button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImport} 
            accept=".xlsx, .xls" 
            className="hidden" 
          />
          <Button className="flex items-center gap-2 shadow-sm text-sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4" /> Add Teacher
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 p-4 flex items-center justify-between rounded-xl shadow-sm animate-in slide-in-from-top-2">
          <span className="text-sm font-bold text-blue-800">{selectedIds.length} teachers selected</span>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleBulkUpdate} className="bg-white text-sm border-blue-200 text-blue-700 hover:bg-blue-100 flex items-center gap-2">
              <Edit className="w-4 h-4" /> Bulk Update
            </Button>
            <Button onClick={handleBulkDelete} className="bg-red-600 hover:bg-red-700 text-white text-sm shadow-sm flex items-center gap-2 border-0">
              <Trash2 className="w-4 h-4" /> Bulk Delete
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative w-full sm:w-80">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          {!isHOD && (
            <div className="flex items-center gap-3">
              <select className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option>All Departments</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Table Placeholder */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-slate-600 font-semibold shadow-sm z-10">
              <tr>
                <th className="px-6 py-4 w-10">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    checked={teachers.length > 0 && selectedIds.length === teachers.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="px-6 py-4">Teacher Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">Loading teachers...</td>
                </tr>
              ) : teachers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">No teachers found in database.</td>
                </tr>
              ) : teachers.map((teacher) => (
                <tr key={teacher.id} className={`transition-colors ${selectedIds.includes(teacher.id) ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}>
                  <td className="px-6 py-4">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      checked={selectedIds.includes(teacher.id)}
                      onChange={() => handleSelectOne(teacher.id)}
                    />
                  </td>
                  <td className="px-6 py-4 flex items-center gap-3 font-medium text-slate-900">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs uppercase">
                      {teacher.name.substring(0, 2)}
                    </div>
                    {teacher.name}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{teacher.email}</td>
                  <td className="px-6 py-4 text-slate-600">{teacher.department?.name || 'Unassigned'}</td>
                  <td className="px-6 py-4">
                    {teacher.role === 'HOD' ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                        HOD
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                        Teacher
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${teacher.isActive ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-800 border-slate-200'}`}>
                      {teacher.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleUpdateClick(teacher)} className="text-blue-500 hover:text-blue-700 p-1.5 rounded-md hover:bg-blue-50 transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleSingleDelete(teacher.id)} className="text-red-500 hover:text-red-700 p-1.5 rounded-md hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-semibold text-lg text-slate-800">Add New Teacher</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Prof. John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="john@school.edu"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                  <input 
                    type="password" 
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <select 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="TEACHER">Teacher</option>
                    <option value="HOD">Head of Department (HOD)</option>
                  </select>
                </div>
                {!isHOD && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Assign Department</label>
                    <select 
                      value={formData.departmentId}
                      onChange={(e) => setFormData({...formData, departmentId: e.target.value})}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    >
                      <option value="">-- No Department Assigned --</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="mt-8 flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)} className="bg-white">Cancel</Button>
                <Button onClick={handleCreateTeacher}>Create Account</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-semibold text-lg text-slate-800">Edit Teacher</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input 
                    type="text" 
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input 
                    type="email" 
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({...editFormData, email: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">New Password (Optional)</label>
                  <input 
                    type="password" 
                    value={editFormData.password}
                    onChange={(e) => setEditFormData({...editFormData, password: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Leave blank to keep same"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <select 
                    value={editFormData.role}
                    onChange={(e) => setEditFormData({...editFormData, role: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="TEACHER">Teacher</option>
                    <option value="HOD">Head of Department (HOD)</option>
                  </select>
                </div>
                {!isHOD && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Assign Department</label>
                    <select 
                      value={editFormData.departmentId}
                      onChange={(e) => setEditFormData({...editFormData, departmentId: e.target.value})}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    >
                      <option value="">-- No Department Assigned --</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="mt-8 flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsEditModalOpen(false)} className="bg-white">Cancel</Button>
                <Button onClick={handleUpdateSubmit}>Save Changes</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
