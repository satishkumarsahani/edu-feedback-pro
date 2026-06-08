import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Upload, Download, Trash2, Edit, AlertCircle, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

interface Student {
  id: number;
  rollNumber: string;
  name: string;
  class: string;
  section: string;
  isActive: boolean;
  department: { name: string } | null;
  dob: string;
}

interface StudentManagementProps {
  mineOnly?: boolean;
}

export const StudentManagement: React.FC<StudentManagementProps> = ({ mineOnly }) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const authData = localStorage.getItem('user');
  const user = authData ? JSON.parse(authData) : null;
  const isTeacher = user?.role === 'TEACHER' || mineOnly;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({ rollNumber: '', name: '', dob: '', class: '', section: 'Semester 1', mobileNo: '', departmentId: '' });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState({ rollNumber: '', name: '', dob: '', class: '', section: 'Semester 1', mobileNo: '', departmentId: '' });

  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    fetchStudents();
    fetchCourses();
  }, []);

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const url = mineOnly ? '/students?mine=true' : '/students';
      const response = await apiClient.get(url);
      setStudents(response.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to connect to the backend database. Please ensure MySQL is configured and the backend server is running.');
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await apiClient.get('/courses');
      setCourses(response.data);
      // Set default class if not set
      if (response.data.length > 0) {
        setFormData(prev => ({ ...prev, class: prev.class || response.data[0].name }));
      }
    } catch (err) {
      console.error('Could not load courses', err);
    }
  };

  const getSemestersForCourse = (courseName: string) => {
    const course = courses.find(c => c.name === courseName);
    const count = course ? course.semesters : 8; // Default to 8 if not found
    return Array.from({ length: count }, (_, i) => `Semester ${i + 1}`);
  };

  const handleCreateStudent = async () => {
    if (!formData.name || !formData.rollNumber || !formData.dob) return alert('Name, Roll Number, and DOB are required');
    try {
      await apiClient.post('/students', formData);
      setIsAddModalOpen(false);
      setFormData({ rollNumber: '', name: '', dob: '', class: courses[0]?.name || '', section: 'Semester 1', mobileNo: '', departmentId: '' });
      fetchStudents(); // refresh list
    } catch (err) {
      alert('Failed to create student. Make sure Roll Number is unique.');
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredStudents.map(s => s.id));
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
    if (window.confirm(`Are you sure you want to permanently delete ${selectedIds.length} selected students?`)) {
      try {
        await apiClient.post('/students/bulk-delete', { ids: selectedIds });
        setStudents(students.filter(s => !selectedIds.includes(s.id)));
        setSelectedIds([]);
      } catch (err) {
        alert('Failed to delete students. Check backend connection.');
      }
    }
  };

  const handleSingleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await apiClient.post('/students/bulk-delete', { ids: [id] });
        setStudents(students.filter(s => s.id !== id));
        setSelectedIds(selectedIds.filter(i => i !== id));
      } catch (err) {
        alert('Failed to delete student. Check backend connection.');
      }
    }
  };

  const handleUpdateClick = (student: Student) => {
    setEditingStudentId(student.id);
    setEditFormData({
      rollNumber: student.rollNumber,
      name: student.name,
      dob: (student as any).dob ? new Date((student as any).dob).toISOString().split('T')[0] : '',
      class: student.class,
      section: student.section,
      mobileNo: (student as any).mobileNo || '',
      departmentId: String(departments.find(d => d.name === student.department?.name)?.id || '')
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateSubmit = async () => {
    if (!editingStudentId || !editFormData.name || !editFormData.rollNumber) return alert('Name and Roll Number are required');
    try {
      await apiClient.put(`/students/${editingStudentId}`, editFormData);
      setIsEditModalOpen(false);
      setEditingStudentId(null);
      fetchStudents();
    } catch (err) {
      alert('Failed to update student.');
    }
  };

  const handleBulkUpdate = () => {
    window.alert('Bulk update not supported. Please use the edit button on individual rows.');
  };

  const handleExport = async () => {
    try {
      const response = await apiClient.get('/students/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students.xlsx');
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      alert('Failed to export students. Check backend connection.');
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setIsLoading(true);
      const res = await apiClient.post('/students/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert(res.data.message || 'Import successful');
      fetchStudents();
    } catch (err: any) {
      alert('Failed to import students: ' + (err.response?.data?.message || err.message));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('All');
  const [filterSemester, setFilterSemester] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = filterCourse === 'All' || student.class === filterCourse;
    const matchesSemester = filterSemester === 'All' || student.section === filterSemester;
    const matchesStatus = filterStatus === 'All' || 
                          (filterStatus === 'Active' && student.isActive) || 
                          (filterStatus === 'Inactive' && !student.isActive);
    return matchesSearch && matchesCourse && matchesSemester && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Management</h1>
          <p className="text-slate-500 text-sm mt-1">Manage all enrolled students across departments.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImportFileChange} 
            accept=".xlsx, .xls" 
            className="hidden" 
          />
          <Button variant="outline" className="flex items-center gap-2 bg-white text-sm" onClick={fetchStudents}>
            Refresh
          </Button>
          {!isTeacher && (
            <>
              <Button variant="outline" className="flex items-center gap-2 bg-white text-sm" onClick={handleExport}>
                <Download className="w-4 h-4" /> Export
              </Button>
              <Button variant="outline" className="flex items-center gap-2 bg-white text-sm" onClick={handleImportClick}>
                <Upload className="w-4 h-4" /> Import Excel
              </Button>
              <Button className="flex items-center gap-2 shadow-sm text-sm" onClick={() => setIsAddModalOpen(true)}>
                <Plus className="w-4 h-4" /> Add Student
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {!isTeacher && selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 p-4 flex items-center justify-between rounded-xl shadow-sm animate-in slide-in-from-top-2">
          <span className="text-sm font-bold text-blue-800">{selectedIds.length} students selected</span>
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
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative w-full md:max-w-xs">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by name or roll no..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <select 
              value={filterCourse}
              onChange={(e) => {
                setFilterCourse(e.target.value);
                setFilterSemester('All');
              }}
              className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white flex-1 md:flex-none"
            >
              <option value="All">All Courses</option>
              {courses.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
            
            <select 
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
              disabled={filterCourse === 'All'}
              className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white flex-1 md:flex-none disabled:opacity-50"
            >
              <option value="All">All Semesters</option>
              {filterCourse !== 'All' && getSemestersForCourse(filterCourse).map(sem => (
                <option key={sem} value={sem}>{sem}</option>
              ))}
            </select>

            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white flex-1 md:flex-none"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Table Placeholder */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-slate-600 font-semibold shadow-sm z-10">
              <tr>
                {!isTeacher && (
                  <th className="px-6 py-4 w-10">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      checked={filteredStudents.length > 0 && selectedIds.length === filteredStudents.length}
                      onChange={handleSelectAll}
                    />
                  </th>
                )}
                <th className="px-6 py-4">Roll Number</th>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">DOB</th>
                <th className="px-6 py-4">Class</th>
                <th className="px-6 py-4">Semester</th>
                <th className="px-6 py-4">Status</th>
                {!isTeacher && <th className="px-6 py-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={isTeacher ? 6 : 8} className="px-6 py-8 text-center text-slate-500">Loading students...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={isTeacher ? 6 : 8} className="px-6 py-8 text-center text-slate-500">No students found matching your criteria.</td>
                </tr>
              ) : filteredStudents.map((student) => (
                <tr key={student.id} className={`transition-colors ${selectedIds.includes(student.id) ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}>
                  {!isTeacher && (
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        checked={selectedIds.includes(student.id)}
                        onChange={() => handleSelectOne(student.id)}
                      />
                    </td>
                  )}
                  <td className="px-6 py-4 font-medium text-slate-900">{student.rollNumber}</td>
                  <td className="px-6 py-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                      {student.name.substring(0, 2)}
                    </div>
                    {student.name}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{student.dob ? new Date(student.dob).toLocaleDateString() : 'N/A'}</td>
                  <td className="px-6 py-4 text-slate-600">{student.class}</td>
                  <td className="px-6 py-4 text-slate-600">{student.section}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${student.isActive ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-800 border-slate-200'}`}>
                      {student.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {!isTeacher && (
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleUpdateClick(student)} className="text-blue-500 hover:text-blue-700 p-1.5 rounded-md hover:bg-blue-50 transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleSingleDelete(student.id)} className="text-red-500 hover:text-red-700 p-1.5 rounded-md hover:bg-red-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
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
              <h3 className="font-semibold text-lg text-slate-800">Add New Student</h3>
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
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Roll Number</label>
                  <input 
                    type="text" 
                    value={formData.rollNumber}
                    onChange={(e) => setFormData({...formData, rollNumber: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="CS2023001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
                  <input 
                    type="date" 
                    value={formData.dob}
                    onChange={(e) => setFormData({...formData, dob: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Number</label>
                  <input 
                    type="text" 
                    value={formData.mobileNo}
                    onChange={(e) => setFormData({...formData, mobileNo: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="+1 234 567 890"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Class/Course</label>
                  <select 
                    value={formData.class}
                    onChange={(e) => {
                      setFormData({...formData, class: e.target.value, section: 'Semester 1'});
                    }}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                  <select 
                    value={formData.section}
                    onChange={(e) => setFormData({...formData, section: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    {getSemestersForCourse(formData.class).map(sem => (
                      <option key={sem} value={sem}>{sem}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-8 flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)} className="bg-white">Cancel</Button>
                <Button onClick={handleCreateStudent}>Create Student</Button>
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
              <h3 className="font-semibold text-lg text-slate-800">Edit Student</h3>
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
                  <label className="block text-sm font-medium text-slate-700 mb-1">Roll Number</label>
                  <input 
                    type="text" 
                    value={editFormData.rollNumber}
                    onChange={(e) => setEditFormData({...editFormData, rollNumber: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
                  <input 
                    type="date" 
                    value={editFormData.dob}
                    onChange={(e) => setEditFormData({...editFormData, dob: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Number</label>
                  <input 
                    type="text" 
                    value={editFormData.mobileNo}
                    onChange={(e) => setEditFormData({...editFormData, mobileNo: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Class/Course</label>
                  <select 
                    value={editFormData.class}
                    onChange={(e) => {
                      setEditFormData({...editFormData, class: e.target.value, section: 'Semester 1'});
                    }}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                  <select 
                    value={editFormData.section}
                    onChange={(e) => setEditFormData({...editFormData, section: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    {getSemestersForCourse(editFormData.class).map(sem => (
                      <option key={sem} value={sem}>{sem}</option>
                    ))}
                  </select>
                </div>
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
