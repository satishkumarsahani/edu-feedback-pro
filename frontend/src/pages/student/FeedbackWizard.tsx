import React, { useState, useEffect } from 'react';
import { CheckCircle2, ChevronRight, Save, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

interface Teacher {
  id: number;
  name: string;
  subject: string;
}

interface FeedbackWizardProps {
  teachers: Teacher[];
  onComplete: () => void;
  onCancel?: () => void;
}

export const FeedbackWizard: React.FC<FeedbackWizardProps> = ({ teachers, onComplete, onCancel }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [responses, setResponses] = useState<Record<number, Record<number, string | number>>>({}); // teacherId -> questionId -> response
  const [comments, setComments] = useState<Record<number, string>>({}); // teacherId -> comment
  const [questions, setQuestions] = useState<any[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await apiClient.get('/student-feedback/questions');
        setQuestions(response.data);
      } catch (error) {
        console.error("Failed to load questions", error);
      } finally {
        setIsLoadingQuestions(false);
      }
    };
    fetchQuestions();
  }, []);

  const currentTeacher = teachers[currentIndex];

  const handleResponse = (qIndex: number, value: string | number) => {
    setResponses(prev => ({
      ...prev,
      [currentTeacher.id]: {
        ...prev[currentTeacher.id],
        [qIndex]: value
      }
    }));
  };

  const handleSubmit = async () => {
    // Basic validation: ensure all mandatory questions have responses
    const currentResponses = responses[currentTeacher.id] || {};
    const missingMandatory = questions.filter(q => q.isMandatory && currentResponses[q.id] === undefined);
    
    if (missingMandatory.length > 0) {
      alert("Please provide a response for all mandatory questions before proceeding.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: Record<number, any> = {};
      teachers.forEach(t => {
        payload[t.id] = {
          responses: responses[t.id] || {},
          comments: comments[t.id] || ''
        };
      });

      await apiClient.post('/student-feedback/submit', { teacherRatings: payload });
      setSubmitted(true);
      setTimeout(() => {
        onComplete();
      }, 3000);
    } catch (error) {
      console.error("Failed to submit feedback", error);
      alert("Failed to submit feedback. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex justify-center items-center p-4 font-sans">
        <div className="bg-white p-12 rounded-3xl shadow-xl max-w-md w-full text-center space-y-6 animate-in zoom-in duration-500 border border-slate-100">
          <CheckCircle2 className="w-24 h-24 text-emerald-500 mx-auto" />
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Feedback Submitted!</h2>
          <p className="text-slate-500 text-lg">Thank you for your valuable feedback. Your responses are anonymous and will help improve our teaching quality.</p>
        </div>
      </div>
    );
  }

  const currentTeacherResponses = responses[currentTeacher.id] || {};

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-8 px-4 pb-16 font-sans">
      <div className="w-full h-full mx-auto">
        <div className="flex justify-between items-center mb-6">
           <button onClick={onCancel} className="text-slate-500 hover:text-slate-800 font-medium transition-colors">
              ← Back to Dashboard
           </button>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
          <div className="bg-indigo-900 p-10 text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 opacity-10 transform translate-x-1/4 -translate-y-1/4">
               <svg width="300" height="300" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                  <path fill="#ffffff" d="M45.7,-76.1C58.9,-69.3,69.1,-55.3,77.3,-40.8C85.5,-26.3,91.8,-11.3,90.4,3.2C89.1,17.7,80.1,31.7,70.5,44.2C60.9,56.7,50.7,67.7,37.8,74.9C24.9,82.1,9.4,85.5,-6,87.6C-21.4,89.7,-36.8,90.5,-50.2,84.1C-63.6,77.7,-75,64.1,-82.5,49.1C-90,34.1,-93.6,17.7,-91.6,2.3C-89.6,-13.1,-82,-27.5,-73.2,-40C-64.4,-52.5,-54.4,-63.1,-41.8,-70.5C-29.2,-77.9,-14.6,-82.1,0.9,-83.4C16.4,-84.7,32.5,-82.9,45.7,-76.1Z" transform="translate(100 100)" />
                </svg>
            </div>
            <div className="relative z-10">
              <p className="text-indigo-200 font-medium mb-1 uppercase tracking-wider text-sm">Providing Feedback For</p>
              <h2 className="text-4xl font-bold tracking-tight">{currentTeacher.name}</h2>
              <p className="text-indigo-300 font-medium text-xl mt-2">{currentTeacher.subject}</p>
            </div>
          </div>

          <div className="p-8 space-y-8">
            {isLoadingQuestions ? (
              <div className="py-12 flex justify-center text-slate-500">Loading questions...</div>
            ) : questions.map((q, idx) => (
              <div key={q.id} className="border-b border-slate-100 pb-8 last:border-0">
                <p className="text-lg font-medium text-slate-800 mb-5">{idx + 1}. {q.text} {q.isMandatory && <span className="text-red-500">*</span>}</p>
                
                {(!q.type || q.type === 'RATING') && (
                  <>
                    <div className="flex justify-between w-full max-w-lg">
                      {[1, 2, 3, 4, 5].map(rating => {
                        const isSelected = currentTeacherResponses[q.id] === rating;
                        return (
                          <label key={rating} className="flex flex-col items-center gap-2 cursor-pointer group">
                            <input 
                              type="radio" 
                              name={`q-${q.id}`} 
                              className="hidden" 
                              checked={isSelected}
                              onChange={() => handleResponse(q.id, rating)}
                            />
                            <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold transition-all duration-200 shadow-sm
                              ${isSelected 
                                ? 'border-blue-600 bg-blue-600 text-white transform scale-110' 
                                : 'border-slate-200 text-slate-400 bg-white group-hover:border-blue-400 group-hover:text-blue-500'}`}
                            >
                              {rating}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-xs font-semibold text-slate-400 mt-3 w-full max-w-lg uppercase tracking-wider">
                      <span>Poor (1)</span>
                      <span>Excellent (5)</span>
                    </div>
                  </>
                )}

                {q.type === 'YES_NO' && (
                  <div className="flex gap-4">
                    <button
                      className={`flex-1 py-3 px-6 rounded-xl font-bold border-2 transition-all ${currentTeacherResponses[q.id] === 5 ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 text-slate-500 hover:border-emerald-300 hover:bg-emerald-50'}`}
                      onClick={() => handleResponse(q.id, 5)}
                    >
                      Yes
                    </button>
                    <button
                      className={`flex-1 py-3 px-6 rounded-xl font-bold border-2 transition-all ${currentTeacherResponses[q.id] === 1 ? 'border-red-500 bg-red-500 text-white' : 'border-slate-200 text-slate-500 hover:border-red-300 hover:bg-red-50'}`}
                      onClick={() => handleResponse(q.id, 1)}
                    >
                      No
                    </button>
                  </div>
                )}

                {q.type === 'TEXT' && (
                  <textarea
                    className="w-full border border-slate-300 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    rows={3}
                    placeholder="Enter your response here..."
                    value={(currentTeacherResponses[q.id] as string) || ''}
                    onChange={(e) => handleResponse(q.id, e.target.value)}
                  ></textarea>
                )}

              </div>
            ))}


            <div className="flex justify-end pt-8 border-t border-slate-100">
              <Button size="lg" className="flex items-center gap-2 shadow-md hover:shadow-lg transition-all bg-indigo-600 hover:bg-indigo-700 text-white" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Final Feedback'} <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
