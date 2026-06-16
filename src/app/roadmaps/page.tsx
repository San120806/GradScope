'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSession } from '@/lib/session';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  MapPin, 
  BookOpen, 
  Code, 
  Sparkles, 
  CheckCircle,
  Calendar,
  AlertCircle,
  Map,
  UserPlus
} from 'lucide-react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { authenticateUserClient, createRoadmapClient, updateRoadmapStepClient } from '@/lib/services/clientService';

const CAREERS = [
  'Software Engineer',
  'Data Scientist',
  'Product Manager',
  'Business Analyst'
];

function RoadmapForm() {
  const { user, login } = useSession();
  const searchParams = useSearchParams();

  // Auth inputs if needed
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const ADMIN_EMAIL = 'admin@gmail.com';
  const isAdminEmail = email.toLowerCase() === ADMIN_EMAIL;

  // Form inputs
  const [degree, setDegree] = useState('B.Tech');
  const [skillsText, setSkillsText] = useState('');
  const [targetCareer, setTargetCareer] = useState('Software Engineer');
  const [submitting, setSubmitting] = useState(false);

  // Output roadmap
  const [roadmap, setRoadmap] = useState<any | null>(null);

  // Pre-select career from URL parameter
  useEffect(() => {
    const careerParam = searchParams.get('career');
    if (careerParam && CAREERS.includes(careerParam)) {
      setTargetCareer(careerParam);
    }
  }, [searchParams]);

  const handleToggleStep = async (stepNumber: number, currentCompleted: boolean) => {
    if (!roadmap) return;
    try {
      const updated = await updateRoadmapStepClient(roadmap._id, stepNumber, !currentCompleted);
      setRoadmap(updated);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to update step progress.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setAuthError('Please fill in name and email.');
      return;
    }
    setSubmittingAuth(true);
    setAuthError('');
    try {
      const userObj = await authenticateUserClient(name, email, isAdminEmail ? password : undefined);
      login(userObj);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Failed to authenticate.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);

    const skills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    try {
      const roadmapData = await createRoadmapClient({
        userId: user._id,
        currentDegree: degree,
        currentSkills: skills,
        targetCareer
      });
      setRoadmap(roadmapData);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to generate roadmap. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20">
        <div className="rounded-3xl border border-gray-150 p-8 shadow-xl shadow-slate-100 bg-white text-center">
          <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 mb-6 mx-auto">
            <UserPlus className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Sign in to generate roadmaps</h2>
          <p className="mt-2 text-sm text-gray-500 max-w-xs mx-auto">
            Create an account or log in to generate and save your career roadmap.
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <Link href="/signup" className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 transition-colors">
              Create Free Account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
              Already have an account? Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Form panel */}
        <div className="lg:col-span-5 rounded-3xl border border-gray-150 p-6 sm:p-8 bg-white shadow-xl shadow-slate-100">
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600">
              <Map className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Roadmap Parameters</h2>
              <p className="text-xs text-gray-500">Configure your target career path</p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Current Degree</label>
              <input
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="e.g. B.Tech Computer Science, BBA, B.Sc"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Current Skills (comma-separated)
              </label>
              <textarea
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="e.g. Python, Git, HTML, Excel"
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"
              />
              <span className="text-[10px] text-gray-400 font-medium">
                We will check matching skills to skip or customize steps.
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Target Career</label>
              <select
                value={targetCareer}
                onChange={(e) => setTargetCareer(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white transition-colors"
              >
                {CAREERS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors mt-6"
            >
              {submitting ? 'Generating roadmap...' : 'Generate Roadmap'}
              <Sparkles className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Output timeline panel */}
        <div className="lg:col-span-7">
          {roadmap ? (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border border-gray-150 p-6 sm:p-8 bg-white shadow-xl shadow-slate-100"
            >
              <div className="border-b border-gray-100 pb-5 mb-8 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-extrabold text-gray-900">{roadmap.targetCareer} Roadmap</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Custom-built for a {roadmap.currentDegree} candidate
                  </p>
                </div>
                <div className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 text-xs font-semibold flex items-center gap-1">
                  <CheckCircle className="h-3.5 w-3.5" /> Generated
                </div>
              </div>

              {/* Roadmap Timeline steps */}
              <div className="relative border-l-2 border-indigo-100 pl-6 ml-4 space-y-10">
                {roadmap.steps.map((step: any, idx: number) => {
                  // Check if this step is personalized / has skill overrides
                  const isPersonalized = step.description.startsWith('[Completed');
                  
                  return (
                    <motion.div
                      key={step.stepNumber}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.1 }}
                      className={`relative transition-all duration-300 ${step.completed ? 'opacity-80' : ''}`}
                    >
                      {/* Interactive Circle Toggle Button */}
                      <button
                        type="button"
                        onClick={() => handleToggleStep(step.stepNumber, step.completed)}
                        className={`absolute -left-[35px] top-1 flex items-center justify-center h-6 w-6 rounded-full ring-4 ring-white transition-all shadow-sm font-sans ${
                          step.completed
                            ? 'bg-emerald-500 border-2 border-emerald-500 text-white font-extrabold text-xs'
                            : 'bg-white border-2 border-indigo-500 text-indigo-600 font-bold text-xs hover:bg-indigo-50'
                        }`}
                        title={step.completed ? 'Mark incomplete' : 'Mark complete'}
                      >
                        {step.completed ? '✓' : step.stepNumber}
                      </button>

                      <div className="space-y-1">
                        <h4 className={`text-base font-bold text-gray-900 flex items-center gap-2 ${step.completed ? 'line-through text-gray-450' : ''}`}>
                          {step.title}
                          {isPersonalized && (
                            <span className="inline-block text-[9px] bg-emerald-550/10 text-emerald-700 border border-emerald-550/25 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider scale-90">
                              Prior Skill Matching
                            </span>
                          )}
                        </h4>
                        <p className={`text-sm leading-relaxed ${step.completed ? 'text-gray-400' : isPersonalized ? 'text-gray-500 italic' : 'text-gray-600'}`}>
                          {step.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-12 pt-6 border-t border-gray-100 flex items-center justify-between">
                <p className="text-xs text-gray-400 font-medium">Saved to your Profile Dashboard</p>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="h-full min-h-[350px] rounded-3xl border-2 border-dashed border-gray-200 flex flex-col justify-center items-center p-8 text-center bg-gray-50/50">
              <div className="h-12 w-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mb-4">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-gray-800">Your roadmap will load here</h3>
              <p className="text-xs text-gray-550 max-w-sm mt-1 leading-normal">
                Submit the form on the left with your current skills and target career path to see a structured timeline.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RoadmapsPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-sm text-gray-500 font-medium">Loading parameters...</div>}>
      <RoadmapForm />
    </Suspense>
  );
}
