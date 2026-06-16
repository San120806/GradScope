'use client';
import { useState, useEffect } from 'react';
import { useSession } from '@/lib/session';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  ChevronRight, 
  Brain, 
  ClipboardList, 
  GraduationCap, 
  TrendingUp, 
  UserPlus
} from 'lucide-react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { authenticateUserClient, createAssessmentClient } from '@/lib/services/clientService';

const QUESTIONS = [
  {
    key: 'coding',
    label: 'Do you enjoy coding?',
    desc: 'Writing code, learning syntax, debugging errors, and building software systems.',
  },
  {
    key: 'problemSolving',
    label: 'Do you enjoy problem solving?',
    desc: 'Dissecting complex logic puzzles, optimizing solutions, and finding efficient answers.',
  },
  {
    key: 'leadership',
    label: 'Do you enjoy leading teams?',
    desc: 'Guiding projects, coordinating team members, public speaking, and taking ownership of goals.',
  },
  {
    key: 'analytical',
    label: 'Do you prefer analytical work?',
    desc: 'Working with structured numbers, querying data, compiling reports, and drawing math-based insights.',
  },
  {
    key: 'creativity',
    label: 'Do you enjoy creativity and design?',
    desc: 'Sketching layouts, formatting styles, creating user interactions, and visual storytelling.',
  }
];

export default function AssessmentPage() {
  const { user, login } = useSession();
  const router = useRouter();
  
  // Registration state if not signed in
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const ADMIN_EMAIL = 'admin@gmail.com';
  const isAdminEmail = email.toLowerCase() === ADMIN_EMAIL;

  // Assessment state
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({
    coding: 3,
    problemSolving: 3,
    leadership: 3,
    analytical: 3,
    creativity: 3
  });
  const [submittingAssessment, setSubmittingAssessment] = useState(false);
  const [results, setResults] = useState<any[] | null>(null);

  // If user changes, reset results
  useEffect(() => {
    setResults(null);
    setCurrentStep(0);
  }, [user]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setAuthError('Please enter your name and email.');
      return;
    }
    if (isAdminEmail && !password.trim()) {
      setAuthError('Please enter the admin password.');
      return;
    }
    setSubmittingAuth(true);
    setAuthError('');
    try {
      const userObj = await authenticateUserClient(name, email, isAdminEmail ? password : undefined);
      login(userObj);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  // Stepper answers setter
  const handleScoreSelect = (score: number) => {
    const key = QUESTIONS[currentStep].key;
    setAnswers(prev => ({ ...prev, [key]: score }));
  };

  const handleNext = () => {
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      submitAssessment();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const submitAssessment = async () => {
    if (!user) return;
    setSubmittingAssessment(true);
    try {
      const assessment = await createAssessmentClient(user._id, answers as any);
      setResults(assessment.recommendations);
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
      // Redirect to dashboard after a short delay to let confetti burst
      setTimeout(() => {
        router.push('/dashboard');
      }, 700);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Network error. Please try again.');
    } finally {
      setSubmittingAssessment(false);
    }
  };

  // Render sign-in gate if not logged in
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20">
        <div className="rounded-3xl border border-gray-150 p-8 shadow-xl shadow-slate-100 bg-white text-center">
          <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 mb-6 mx-auto">
            <UserPlus className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Sign in to take the assessment</h2>
          <p className="mt-2 text-sm text-gray-500 max-w-xs mx-auto">
            Create an account or log in to save your results and personalise your dashboard.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/signup"
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 transition-colors"
            >
              Create Free Account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Already have an account? Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Render recommendation results
  if (results) {
    const topMatch = results[0];
    return (
      <div className="mx-auto max-w-2xl px-6 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-gray-150 p-8 sm:p-12 shadow-2xl shadow-indigo-50/30 bg-white text-center"
        >
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-emerald-50 text-emerald-600 mb-6">
            <CheckCircle className="h-10 w-10" />
          </div>
          
          <h2 className="text-3xl font-extrabold text-gray-900">Assessment Complete!</h2>
          <p className="mt-2 text-sm text-gray-500">
            Based on your answers, here is your career compatibility breakdown:
          </p>

          {/* Results graph */}
          <div className="mt-8 space-y-6 text-left">
            {results.map((rec, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-gray-800">{rec.careerName}</span>
                  <span className="font-extrabold text-indigo-600">{rec.score}% match</span>
                </div>
                <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${rec.score}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className={`h-full rounded-full ${
                      idx === 0 
                        ? 'bg-gradient-to-r from-indigo-500 to-violet-500' 
                        : 'bg-indigo-400/70'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 p-6 rounded-2xl bg-indigo-50/50 border border-indigo-100/50 text-left flex items-start gap-4">
            <Brain className="h-6 w-6 text-indigo-600 shrink-0 mt-1" />
            <div>
              <h4 className="text-sm font-bold text-gray-900">Your Primary Recommendation: {topMatch.careerName}</h4>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                You show a strong profile for this role. We recommend establishing a step-by-step learning roadmap and matching with mentors in this career domain.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={`/roadmaps?career=${encodeURIComponent(topMatch.careerName)}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 transition-colors"
            >
              Generate Roadmap <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-250 bg-white px-6 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Go to Dashboard
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Stepper UI
  const currentQuestion = QUESTIONS[currentStep];
  const percentComplete = Math.round(((currentStep) / QUESTIONS.length) * 100);

  return (
    <div className="mx-auto max-w-xl px-6 py-20">
      <div className="rounded-3xl border border-gray-150 p-8 shadow-xl shadow-slate-100 bg-white">
        
        {/* Step Indicator */}
        <div className="flex items-center justify-between text-xs text-gray-400 mb-6 font-semibold">
          <span>QUESTION {currentStep + 1} OF {QUESTIONS.length}</span>
          <span>{percentComplete}% COMPLETE</span>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-gray-100 rounded-full mb-8 overflow-hidden">
          <div 
            className="h-full bg-indigo-600 rounded-full transition-all duration-300"
            style={{ width: `${percentComplete}%` }}
          />
        </div>

        {/* Question Stepper Container */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
            className="min-h-[160px]"
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 font-bold text-sm">
                Q{currentStep + 1}
              </span>
              <h3 className="text-xl font-bold text-gray-900">{currentQuestion.label}</h3>
            </div>
            <p className="text-sm text-gray-500 pl-10">{currentQuestion.desc}</p>

            {/* Bubble Selector */}
            <div className="mt-8 flex justify-between items-center px-2">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => handleScoreSelect(score)}
                  className={`flex flex-col items-center justify-center h-12 w-12 rounded-full border transition-all ${
                    answers[currentQuestion.key] === score
                      ? 'border-indigo-600 bg-indigo-600 text-white font-bold scale-110 shadow-md shadow-indigo-100'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300 bg-white'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-[10px] font-bold text-gray-400 mt-3 px-1">
              <span>STRONGLY DISAGREE</span>
              <span>STRONGLY AGREE</span>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Buttons */}
        <div className="mt-10 pt-6 border-t border-gray-100 flex justify-between">
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          
          <button
            onClick={handleNext}
            disabled={submittingAssessment}
            className="flex items-center gap-1.5 rounded-full bg-gray-950 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
          >
            {currentStep === QUESTIONS.length - 1 
              ? (submittingAssessment ? 'Submitting...' : 'Submit Assessment') 
              : 'Next'} 
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
