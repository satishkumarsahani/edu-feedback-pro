import React, { useState, useEffect } from 'react';
import { Shield, HelpCircle, Save, Trash2, Plus, AlertCircle, Key } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

export const Settings = () => {
  const [activeTab, setActiveTab] = useState<'questionnaire' | 'event_questionnaire' | 'security'>('questionnaire');
  
  // Questionnaire State
  const [questions, setQuestions] = useState<any[]>([]);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionType, setNewQuestionType] = useState('RATING');
  const [newQuestionMandatory, setNewQuestionMandatory] = useState(true);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);

  // Edit State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQuestionText, setEditQuestionText] = useState('');
  const [editQuestionType, setEditQuestionType] = useState('RATING');
  const [editQuestionMandatory, setEditQuestionMandatory] = useState(true);

  // Security State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [securityMessage, setSecurityMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (activeTab === 'questionnaire' || activeTab === 'event_questionnaire') {
      fetchQuestions();
    }
  }, [activeTab]);

  const fetchQuestions = async () => {
    try {
      setIsLoadingQuestions(true);
      const category = activeTab === 'event_questionnaire' ? 'EVENT' : 'TEACHER';
      const res = await apiClient.get(`/settings/questions?category=${category}`);
      setQuestions(res.data);
    } catch (err) {
      console.error('Failed to load questions');
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const handleAddQuestion = async () => {
    if (!newQuestionText.trim()) return;
    try {
      const category = activeTab === 'event_questionnaire' ? 'EVENT' : 'TEACHER';
      await apiClient.post('/settings/questions', { text: newQuestionText, type: newQuestionType, isMandatory: newQuestionMandatory, category });
      setNewQuestionText('');
      setNewQuestionType('RATING');
      setNewQuestionMandatory(true);
      fetchQuestions();
    } catch (err) {
      alert('Failed to add question');
    }
  };

  const handleDeleteQuestion = async (id: number) => {
    if (!window.confirm('Are you sure you want to remove this question? It will no longer appear on the student feedback form.')) return;
    try {
      await apiClient.delete(`/settings/questions/${id}`);
      fetchQuestions();
    } catch (err) {
      alert('Failed to delete question');
    }
  };

  const startEditing = (q: any) => {
    setEditingId(q.id);
    setEditQuestionText(q.text);
    setEditQuestionType(q.type || 'RATING');
    setEditQuestionMandatory(q.isMandatory ?? true);
  };

  const handleUpdateQuestion = async (id: number) => {
    if (!editQuestionText.trim()) return;
    try {
      await apiClient.put(`/settings/questions/${id}`, { text: editQuestionText, type: editQuestionType, isMandatory: editQuestionMandatory });
      setEditingId(null);
      fetchQuestions();
    } catch (err) {
      alert('Failed to update question');
    }
  };

  const handleUpdatePassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      setSecurityMessage({ type: 'error', text: 'Password must be at least 6 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecurityMessage({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    try {
      setIsUpdatingPassword(true);
      await apiClient.post('/settings/update-password', { newPassword });
      setSecurityMessage({ type: 'success', text: 'Password updated successfully!' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setSecurityMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update password.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Configure global platform settings, feedback parameters, and security.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('questionnaire')}
            className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'questionnaire' 
                ? 'border-blue-600 text-blue-700 bg-blue-50/50' 
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <HelpCircle className="w-4 h-4" /> Feedback Questionnaire
          </button>
          <button
            onClick={() => setActiveTab('event_questionnaire')}
            className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'event_questionnaire' 
                ? 'border-blue-600 text-blue-700 bg-blue-50/50' 
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <HelpCircle className="w-4 h-4" /> Event Feedback
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors border-b-2 ${
              activeTab === 'security' 
                ? 'border-blue-600 text-blue-700 bg-blue-50/50' 
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Shield className="w-4 h-4" /> Admin Security
          </button>
        </div>

        <div className="p-6">
          {(activeTab === 'questionnaire' || activeTab === 'event_questionnaire') && (
            <div className="space-y-6 w-full animate-in slide-in-from-right-2">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {activeTab === 'event_questionnaire' ? 'Manage Event Feedback Questions' : 'Manage Feedback Questions'}
                </h3>
                <p className="text-slate-500 text-sm mb-4">
                  {activeTab === 'event_questionnaire' ? 'Add or remove questions for college events.' : 'Add or remove the questions that students will answer when submitting feedback.'}
                </p>
                
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row items-end gap-4 mb-6">
                  <div className="flex-1 w-full">
                    <label className="block text-sm font-medium text-slate-700 mb-1">New Question Text</label>
                    <input 
                      type="text" 
                      value={newQuestionText}
                      onChange={(e) => setNewQuestionText(e.target.value)}
                      placeholder="e.g., Does the teacher explain concepts clearly?"
                      className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div className="w-full md:w-48">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Question Type</label>
                    <select
                      value={newQuestionType}
                      onChange={(e) => setNewQuestionType(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="RATING">1-5 Rating</option>
                      <option value="YES_NO">Yes / No</option>
                      <option value="TEXT">Text Answer</option>
                    </select>
                  </div>
                  <div className="w-full md:w-32">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Requirement</label>
                    <select
                      value={newQuestionMandatory ? 'true' : 'false'}
                      onChange={(e) => setNewQuestionMandatory(e.target.value === 'true')}
                      className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="true">Mandatory</option>
                      <option value="false">Optional</option>
                    </select>
                  </div>
                  <Button onClick={handleAddQuestion} className="shrink-0 flex items-center gap-2 w-full md:w-auto justify-center">
                    <Plus className="w-4 h-4" /> Add Question
                  </Button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <tr>
                        <th className="px-6 py-3 w-16 text-center">#</th>
                        <th className="px-6 py-3">Question Text</th>
                        <th className="px-6 py-3 w-32">Type</th>
                        <th className="px-6 py-3 w-32">Requirement</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {isLoadingQuestions ? (
                        <tr><td colSpan={3} className="px-6 py-8 text-center text-slate-500">Loading questions...</td></tr>
                      ) : questions.length === 0 ? (
                        <tr><td colSpan={3} className="px-6 py-8 text-center text-slate-500">No questions found. Add one above!</td></tr>
                      ) : (
                        questions.map((q, index) => (
                          <tr key={q.id} className="hover:bg-slate-50">
                            <td className="px-6 py-4 text-center font-medium text-slate-500">{index + 1}</td>
                            
                            {editingId === q.id ? (
                              <>
                                <td className="px-6 py-4">
                                  <input 
                                    type="text" 
                                    value={editQuestionText}
                                    onChange={(e) => setEditQuestionText(e.target.value)}
                                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                  />
                                </td>
                                <td className="px-6 py-4">
                                  <select
                                    value={editQuestionType}
                                    onChange={(e) => setEditQuestionType(e.target.value)}
                                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                  >
                                    <option value="RATING">1-5 Rating</option>
                                    <option value="YES_NO">Yes / No</option>
                                    <option value="TEXT">Text Answer</option>
                                  </select>
                                </td>
                                <td className="px-6 py-4">
                                  <select
                                    value={editQuestionMandatory ? 'true' : 'false'}
                                    onChange={(e) => setEditQuestionMandatory(e.target.value === 'true')}
                                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                  >
                                    <option value="true">Mandatory</option>
                                    <option value="false">Optional</option>
                                  </select>
                                </td>
                                <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                  <button 
                                    onClick={() => handleUpdateQuestion(q.id)}
                                    className="text-emerald-600 hover:text-emerald-800 p-1.5 rounded-md hover:bg-emerald-50 transition-colors inline-flex items-center gap-1 text-xs font-medium"
                                  >
                                    <Save className="w-4 h-4" /> Save
                                  </button>
                                  <button 
                                    onClick={() => setEditingId(null)}
                                    className="text-slate-500 hover:text-slate-700 p-1.5 rounded-md hover:bg-slate-100 transition-colors inline-flex items-center gap-1 text-xs font-medium"
                                  >
                                    Cancel
                                  </button>
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="px-6 py-4 text-slate-800">{q.text}</td>
                                <td className="px-6 py-4 text-slate-500 text-xs font-semibold">
                                  <span className="bg-slate-100 px-2 py-1 rounded-md">{q.type === 'YES_NO' ? 'Yes/No' : q.type === 'TEXT' ? 'Text' : 'Rating'}</span>
                                </td>
                                <td className="px-6 py-4 text-slate-500 text-xs font-semibold">
                                  <span className={`px-2 py-1 rounded-md ${q.isMandatory ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {q.isMandatory ? 'Mandatory' : 'Optional'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-right flex justify-end gap-2">
                                  <button 
                                    onClick={() => startEditing(q)}
                                    className="text-blue-500 hover:text-blue-700 p-1.5 rounded-md hover:bg-blue-50 transition-colors inline-flex items-center gap-1 text-xs font-medium"
                                  >
                                    Edit
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteQuestion(q.id)}
                                    className="text-red-500 hover:text-red-700 p-1.5 rounded-md hover:bg-red-50 transition-colors inline-flex items-center gap-1 text-xs font-medium"
                                  >
                                    <Trash2 className="w-4 h-4" /> Remove
                                  </button>
                                </td>
                              </>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="max-w-md animate-in slide-in-from-right-2">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Key className="w-5 h-5 text-slate-400" /> Admin Password
              </h3>
              <p className="text-slate-500 text-sm mb-6">Update your principal administrator password.</p>

              {securityMessage.text && (
                <div className={`px-4 py-3 rounded-lg mb-6 flex items-center gap-3 text-sm font-medium ${securityMessage.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  {securityMessage.text}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                  <input 
                    type="password" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                
                <Button 
                  onClick={handleUpdatePassword} 
                  disabled={isUpdatingPassword}
                  className="w-full mt-2 flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" /> 
                  {isUpdatingPassword ? 'Updating...' : 'Save New Password'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
