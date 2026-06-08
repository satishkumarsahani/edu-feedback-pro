import React, { useState, useEffect } from 'react';
import { Plus, BookOpen, Trash2, Edit, AlertCircle, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

interface Course {
  id: number;
  name: string;
  semesters: number;
}

export const CourseManagement = () => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseSemesters, setNewCourseSemesters] = useState('8');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editCourseName, setEditCourseName] = useState('');
  const [editCourseSemesters, setEditCourseSemesters] = useState('8');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.get('/courses');
      setCourses(response.data);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError('Authentication error: Your session may have expired. Please log out and log in again.');
      } else {
        setError(err.response?.data?.message || 'Failed to fetch courses from the backend database.');
      }
      setCourses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCourse = async () => {
    if (!newCourseName.trim()) return alert('Name is required');
    const semesters = parseInt(String(newCourseSemesters));
    if (!semesters || isNaN(semesters) || semesters < 1) return alert('Semesters must be a valid number greater than 0');
    try {
      await apiClient.post('/courses', { 
        name: newCourseName,
        semesters: semesters
      });
      setIsAddModalOpen(false);
      setNewCourseName('');
      setNewCourseSemesters('8');
      fetchCourses();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create course.');
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(courses.map(c => c.id));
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
    if (window.confirm(`Are you sure you want to permanently delete ${selectedIds.length} selected courses?`)) {
      try {
        await apiClient.post('/courses/bulk-delete', { ids: selectedIds });
        setCourses(courses.filter(c => !selectedIds.includes(c.id)));
        setSelectedIds([]);
      } catch (err) {
        alert('Failed to delete courses.');
      }
    }
  };

  const handleSingleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await apiClient.post('/courses/bulk-delete', { ids: [id] });
        setCourses(courses.filter(c => c.id !== id));
        setSelectedIds(selectedIds.filter(i => i !== id));
      } catch (err) {
        alert('Failed to delete course.');
      }
    }
  };

  const handleUpdateClick = (course: Course) => {
    setEditingCourse(course);
    setEditCourseName(course.name);
    setEditCourseSemesters(String(course.semesters));
    setIsEditModalOpen(true);
  };

  const handleUpdateSubmit = async () => {
    if (!editingCourse || !editCourseName.trim()) return alert('Name is required');
    const semesters = parseInt(String(editCourseSemesters));
    if (!semesters || isNaN(semesters) || semesters < 1) return alert('Semesters must be a valid number greater than 0');
    try {
      await apiClient.put(`/courses/${editingCourse.id}`, { 
        name: editCourseName,
        semesters: semesters
      });
      setIsEditModalOpen(false);
      setEditingCourse(null);
      fetchCourses();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update course.');
    }
  };

  const handleBulkUpdate = () => {
    window.alert('Bulk update not supported. Please use the edit button on individual rows.');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Course Management</h1>
          <p className="text-slate-500 text-sm mt-1">Manage academic courses and their total semesters.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex items-center gap-2 bg-white text-sm" onClick={fetchCourses}>
            Refresh
          </Button>
          <Button className="flex items-center gap-2 shadow-sm text-sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4" /> Add Course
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
          <span className="text-sm font-bold text-blue-800">{selectedIds.length} courses selected</span>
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
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-slate-600 font-semibold shadow-sm z-10">
              <tr>
                <th className="px-6 py-4 w-10">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    checked={courses.length > 0 && selectedIds.length === courses.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="px-6 py-4">Course Name</th>
                <th className="px-6 py-4">Total Semesters</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">Loading courses...</td>
                </tr>
              ) : courses.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">No courses found.</td>
                </tr>
              ) : courses.map((course) => (
                <tr key={course.id} className={`transition-colors ${selectedIds.includes(course.id) ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}>
                  <td className="px-6 py-4">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      checked={selectedIds.includes(course.id)}
                      onChange={() => handleSelectOne(course.id)}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 font-medium text-slate-900">
                      <div className="w-8 h-8 shrink-0 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <span className="truncate">{course.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 font-medium">
                    {course.semesters} Semesters
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleUpdateClick(course)} className="text-blue-500 hover:text-blue-700 p-1.5 rounded-md hover:bg-blue-50 transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleSingleDelete(course.id)} className="text-red-500 hover:text-red-700 p-1.5 rounded-md hover:bg-red-50 transition-colors">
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
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-semibold text-lg text-slate-800">Add New Course</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Course Name</label>
                  <input 
                    type="text" 
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="e.g. B.Tech CS"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Total Semesters</label>
                  <input 
                    type="number" 
                    min="1"
                    max="12"
                    value={newCourseSemesters}
                    onChange={(e) => setNewCourseSemesters(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
              <div className="mt-8 flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)} className="bg-white">Cancel</Button>
                <Button onClick={handleCreateCourse}>Create Course</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingCourse && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-semibold text-lg text-slate-800">Edit Course</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Course Name</label>
                  <input 
                    type="text" 
                    value={editCourseName}
                    onChange={(e) => setEditCourseName(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Total Semesters</label>
                  <input 
                    type="number" 
                    min="1"
                    max="12"
                    value={editCourseSemesters}
                    onChange={(e) => setEditCourseSemesters(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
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
