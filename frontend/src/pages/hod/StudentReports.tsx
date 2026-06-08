import React, { useState, useEffect } from 'react';
import { Search, Download, FileText } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

export const StudentReports = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await apiClient.get('/hod/student-reports');
        setReports(response.data.data);
      } catch (error) {
        console.error('Failed to load student reports', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleExport = async () => {
    try {
      const response = await apiClient.get('/hod/student-reports/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'student_reports.xlsx');
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      alert('Failed to export student reports. Check backend connection.');
    }
  };

  const filteredReports = reports.filter(report => 
    report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.studentClass.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Student Feedback Reports</h1>
          <p className="text-slate-500 text-sm mt-1">Monitor feedback submission status for students in your department.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
            />
          </div>
          <Button variant="outline" className="flex items-center gap-2 bg-white" onClick={handleExport}>
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Roll Number</th>
                <th className="px-6 py-4">DOB</th>
                <th className="px-6 py-4">Class</th>
                <th className="px-6 py-4">Section</th>
                <th className="px-6 py-4">Feedback Count</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">Loading reports...</td>
                </tr>
              ) : filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500 flex flex-col items-center">
                    <FileText className="w-12 h-12 text-slate-300 mb-3" />
                    <p>No student reports found matching your criteria.</p>
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                          {report.name.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-900">{report.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{report.rollNumber}</td>
                    <td className="px-6 py-4 text-slate-600">{new Date(report.dob).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-slate-600">{report.studentClass}</td>
                    <td className="px-6 py-4 text-slate-600">{report.section}</td>
                    <td className="px-6 py-4 font-medium text-slate-700">{report.feedbackCount} submissions</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        report.feedbackCount > 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {report.feedbackCount > 0 ? 'Submitted' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-blue-600 border-blue-200 hover:bg-blue-50"
                        onClick={() => setSelectedStudent(report)}
                      >
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-sm text-slate-500">
          <div>Showing {filteredReports.length} of {reports.length} students</div>
        </div>
      </div>

      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">Student Details</h3>
              <button 
                onClick={() => setSelectedStudent(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                  {selectedStudent.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-lg">{selectedStudent.name}</div>
                  <div className="text-sm text-slate-500">{selectedStudent.rollNumber} • {selectedStudent.studentClass}</div>
                  <div className="text-sm text-slate-500">DOB: {new Date(selectedStudent.dob).toLocaleDateString()}</div>
                </div>
              </div>
              
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-600">Total Submissions</span>
                  <span className="font-bold text-slate-900">{selectedStudent.feedbackCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-slate-600">Current Status</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    selectedStudent.feedbackCount > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {selectedStudent.feedbackCount > 0 ? 'Submitted' : 'Pending'}
                  </span>
                </div>
              </div>

              <div className="bg-blue-50 text-blue-800 text-sm p-4 rounded-lg flex gap-3">
                <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                <p>To maintain student anonymity and encourage honest responses, individual feedback ratings and comments cannot be viewed by the department.</p>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <Button onClick={() => setSelectedStudent(null)} className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
