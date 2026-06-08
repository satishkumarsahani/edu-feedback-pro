import React, { useState, useEffect } from 'react';
import { Plus, Building2, Trash2, Edit, AlertCircle, X, Download } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

interface Department {
  id: number;
  name: string;
  hod: { name: string; email: string } | null;
  _count: { teachers: number };
}

export const DepartmentManagement = () => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptHodId, setNewDeptHodId] = useState('');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [editDeptName, setEditDeptName] = useState('');
  const [editDeptHodId, setEditDeptHodId] = useState('');

  const [staff, setStaff] = useState<any[]>([]);

  useEffect(() => {
    fetchDepartments();
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await apiClient.get('/teachers');
      // Filter for HODs or teachers
      setStaff(response.data.filter((s: any) => s.role === 'HOD' || s.role === 'TEACHER'));
    } catch (err) {
      console.error('Failed to load staff list');
    }
  };

  const fetchDepartments = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.get('/departments');
      setDepartments(response.data);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError('Authentication error: Your session may have expired. Please log out and log in again.');
      } else {
        setError(err.response?.data?.message || 'Failed to connect to the backend database. Please ensure MySQL is configured and the backend server is running.');
      }
      setDepartments([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateDepartment = async () => {
    if (!newDeptName.trim()) return alert('Name is required');
    try {
      await apiClient.post('/departments', { 
        name: newDeptName,
        hodId: newDeptHodId || null 
      });
      setIsAddModalOpen(false);
      setNewDeptName('');
      setNewDeptHodId('');
      fetchDepartments(); // refresh list
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create department.');
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(departments.map(d => d.id));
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
    if (window.confirm(`Are you sure you want to permanently delete ${selectedIds.length} selected departments?`)) {
      try {
        await apiClient.post('/departments/bulk-delete', { ids: selectedIds });
        setDepartments(departments.filter(d => !selectedIds.includes(d.id)));
        setSelectedIds([]);
      } catch (err) {
        alert('Failed to delete departments. Check backend connection.');
      }
    }
  };

  const handleSingleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await apiClient.post('/departments/bulk-delete', { ids: [id] });
        setDepartments(departments.filter(d => d.id !== id));
        setSelectedIds(selectedIds.filter(i => i !== id));
      } catch (err) {
        alert('Failed to delete department. Check backend connection.');
      }
    }
  };

  const handleUpdateClick = (dept: Department) => {
    setEditingDepartment(dept);
    setEditDeptName(dept.name);
    // Find the staff ID that matches the current HOD
    const currentHod = staff.find(s => s.name === dept.hod?.name);
    setEditDeptHodId(currentHod ? String(currentHod.id) : '');
    setIsEditModalOpen(true);
  };

  const handleUpdateSubmit = async () => {
    if (!editingDepartment || !editDeptName.trim()) return alert('Name is required');
    try {
      await apiClient.put(`/departments/${editingDepartment.id}`, { 
        name: editDeptName,
        hodId: editDeptHodId || null
      });
      setIsEditModalOpen(false);
      setEditingDepartment(null);
      fetchDepartments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update department.');
    }
  };

  const handleBulkUpdate = () => {
    window.alert('Bulk update not supported. Please use the edit button on individual rows.');
  };

  const handleExport = async () => {
    try {
      const response = await apiClient.get('/departments/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'departments.xlsx');
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      alert('Failed to export departments. Check backend connection.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Departments</h1>
          <p className="text-slate-500 text-sm mt-1">Manage academic departments and assign Heads of Department (HOD).</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex items-center gap-2 bg-white text-sm" onClick={fetchDepartments}>
            Refresh
          </Button>
          <Button variant="outline" className="flex items-center gap-2 bg-white text-sm" onClick={handleExport}>
            <Download className="w-4 h-4" /> Export
          </Button>
          <Button className="flex items-center gap-2 shadow-sm text-sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4" /> Add Department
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
          <span className="text-sm font-bold text-blue-800">{selectedIds.length} departments selected</span>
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
        {/* Table Placeholder */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-slate-600 font-semibold shadow-sm z-10">
              <tr>
                <th className="px-6 py-4 w-10">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    checked={departments.length > 0 && selectedIds.length === departments.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="px-6 py-4">Department Name</th>
                <th className="px-6 py-4">Head of Department (HOD)</th>
                <th className="px-6 py-4">Total Teachers</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading departments...</td>
                </tr>
              ) : departments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No departments found in database.</td>
                </tr>
              ) : departments.map((dept) => (
                <tr key={dept.id} className={`transition-colors ${selectedIds.includes(dept.id) ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}>
                  <td className="px-6 py-4">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      checked={selectedIds.includes(dept.id)}
                      onChange={() => handleSelectOne(dept.id)}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 font-medium text-slate-900">
                      <div className="w-8 h-8 shrink-0 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <span className="truncate">{dept.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="flex items-center gap-2">
                      {dept.hod ? (
                        <>
                          <div className="w-6 h-6 shrink-0 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold">
                            {dept.hod.name.substring(0, 1)}
                          </div>
                          <span className="truncate">{dept.hod.name}</span>
                        </>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 font-medium">{dept._count.teachers} Teachers</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleUpdateClick(dept)} className="text-blue-500 hover:text-blue-700 p-1.5 rounded-md hover:bg-blue-50 transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleSingleDelete(dept.id)} className="text-red-500 hover:text-red-700 p-1.5 rounded-md hover:bg-red-50 transition-colors">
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
              <h3 className="font-semibold text-lg text-slate-800">Add New Department</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department Name</label>
                  <input 
                    type="text" 
                    value={newDeptName}
                    onChange={(e) => setNewDeptName(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="e.g. Computer Science"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Assign Head of Department (HOD)</label>
                  <select 
                    value={newDeptHodId}
                    onChange={(e) => setNewDeptHodId(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="">-- No HOD Assigned --</option>
                    {staff.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-8 flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsAddModalOpen(false)} className="bg-white">Cancel</Button>
                <Button onClick={handleCreateDepartment}>Create Department</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingDepartment && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-semibold text-lg text-slate-800">Edit Department</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department Name</label>
                  <input 
                    type="text" 
                    value={editDeptName}
                    onChange={(e) => setEditDeptName(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Assign Head of Department (HOD)</label>
                  <select 
                    value={editDeptHodId}
                    onChange={(e) => setEditDeptHodId(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    <option value="">-- No HOD Assigned --</option>
                    {staff.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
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
