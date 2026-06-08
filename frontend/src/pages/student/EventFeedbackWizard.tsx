import React, { useState, useEffect } from 'react';
import { CheckCircle2, Save, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { apiClient } from '../../api/client';

interface EventFeedbackWizardProps {
  onComplete: () => void;
  onCancel?: () => void;
}

export const EventFeedbackWizard: React.FC<EventFeedbackWizardProps> = ({ onComplete, onCancel }) => {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [responses, setResponses] = useState<Record<number, string | number>>({}); // questionId -> response
  const [questions, setQuestions] = useState<any[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await apiClient.get('/student-feedback/event/questions');
        setQuestions(response.data);
      } catch (error) {
        console.error("Failed to load event questions", error);
      } finally {
        setIsLoadingQuestions(false);
      }
    };
    fetchQuestions();
  }, []);

  const handleResponse = (qId: number, value: string | number) => {
    setResponses(prev => ({
      ...prev,
      [qId]: value
    }));
  };

  const handleSubmit = async () => {
    // Basic validation: ensure all mandatory questions have responses
    const missingMandatory = questions.filter(q => q.isMandatory && responses[q.id] === undefined);
    
    if (missingMandatory.length > 0) {
      alert("Please provide a response for all mandatory questions before proceeding.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiClient.post('/student-feedback/event/submit', { responses });
      setSubmitted(true);
      setTimeout(() => {
        onComplete();
      }, 3000);
    } catch (error: any) {
      console.error("Failed to submit event feedback", error);
      alert(error.response?.data?.message || "Failed to submit feedback. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center animate-in zoom-in duration-500">
        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-12 h-12 text-emerald-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Thank You!</h2>
        <p className="text-slate-500 text-lg max-w-md mx-auto">Your event feedback has been submitted successfully.</p>
      </div>
    );
  }

  if (isLoadingQuestions) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">No Event Questions</h2>
        <p className="text-slate-500 mb-6">The administrator has not set up any event feedback questions yet.</p>
        {onCancel && <Button variant="outline" onClick={onCancel}>Go Back</Button>}
      </div>
    );
  }

  return (
    <div className="w-full h-full py-8 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">College Event Feedback</h1>
          <p className="text-slate-500 mt-1">Please provide your feedback for the recent college event.</p>
        </div>
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
        )}
      </div>

      <div className="space-y-6">
        {questions.map((q, index) => (
          <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm shrink-0 mt-0.5">
                {index + 1}
              </span>
              <span>{q.text} {q.isMandatory && <span className="text-red-500">*</span>}</span>
            </h3>

            {q.type === 'RATING' && (
              <div className="flex justify-between max-w-md mx-auto">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => handleResponse(q.id, rating)}
                    className={`w-12 h-12 rounded-full font-bold text-lg transition-all ${
                      responses[q.id] === rating 
                        ? 'bg-indigo-600 text-white shadow-md transform scale-110' 
                        : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    {rating}
                  </button>
                ))}
              </div>
            )}

            {q.type === 'YES_NO' && (
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => handleResponse(q.id, 1)} // 1 for Yes
                  className={`px-8 py-3 rounded-lg font-bold transition-all ${
                    responses[q.id] === 1 
                      ? 'bg-emerald-600 text-white shadow-md' 
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  Yes
                </button>
                <button
                  onClick={() => handleResponse(q.id, 0)} // 0 for No
                  className={`px-8 py-3 rounded-lg font-bold transition-all ${
                    responses[q.id] === 0 
                      ? 'bg-red-600 text-white shadow-md' 
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  No
                </button>
              </div>
            )}

            {q.type === 'TEXT' && (
              <textarea
                value={responses[q.id] || ''}
                onChange={(e) => handleResponse(q.id, e.target.value)}
                placeholder="Type your answer here..."
                className="w-full min-h-[100px] p-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 resize-y"
              />
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-end">
        <Button 
          onClick={handleSubmit} 
          disabled={isSubmitting} 
          className="flex items-center gap-2 px-8 py-3 text-lg"
        >
          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Submit Event Feedback
        </Button>
      </div>
    </div>
  );
};
