'use client';
import { useState, useEffect } from 'react';
import { useSession } from '@/lib/session';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ClipboardList, 
  Map, 
  TrendingUp, 
  Globe, 
  Bookmark, 
  CheckCircle2, 
  XCircle, 
  User, 
  ArrowRight,
  BookOpen,
  Calendar,
  Layers,
  Activity,
  Award
} from 'lucide-react';
import Link from 'next/link';
import { getAssessmentsClient, getRoadmapsClient, getMentorshipRequestsClient, updateRoadmapStepClient, getSavedUniversitiesClient } from '@/lib/services/clientService';
import { SkeletonDashboardCard } from '@/components/ui/SkeletonCard';

// Core skill definitions for target careers
const SKILL_PROFILES: Record<string, string[]> = {
  'Software Engineer': ['Coding', 'Problem Solving', 'DSA', 'Web Frameworks', 'System Design'],
  'Data Scientist': ['Python', 'SQL', 'Statistics', 'Machine Learning', 'Data Visualization'],
  'Product Manager': ['Product Strategy', 'Analytics', 'Market Research', 'Communication', 'Teamwork'],
  'Business Analyst': ['Excel', 'SQL', 'Tableau', 'Requirements Gathering', 'Process Mapping']
};

export default function DashboardPage() {
  const { user, loading: sessionLoading } = useSession();

  // Data states
  const [assessments, setAssessments] = useState<any[]>([]);
  const [selectedAssessment, setSelectedAssessment] = useState<any | null>(null);
  const [roadmaps, setRoadmaps] = useState<any[]>([]);
  const [selectedRoadmap, setSelectedRoadmap] = useState<any | null>(null);
  const [mentorRequests, setMentorRequests] = useState<any[]>([]);
  const [universityInterests, setUniversityInterests] = useState<string[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Skill Gap profile state
  const [skillGapCareer, setSkillGapCareer] = useState('Product Manager');

  // Load dashboard data
  const loadDashboardData = async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      // 1. Fetch assessments
      const assessmentsList = await getAssessmentsClient(user._id);
      setAssessments(assessmentsList);
      if (assessmentsList.length > 0) {
        setSelectedAssessment(assessmentsList[0]);
      }

      // 2. Fetch roadmaps
      const roadmapsList = await getRoadmapsClient(user._id);
      setRoadmaps(roadmapsList);
      if (roadmapsList.length > 0) {
        setSelectedRoadmap(roadmapsList[0]);
        setSkillGapCareer(roadmapsList[0].targetCareer);
      }

      // 3. Fetch mentor requests
      const requestsList = await getMentorshipRequestsClient(user.email);
      setMentorRequests(requestsList);

      // 4. Fetch saved universities from DB
      try {
        const saved = await getSavedUniversitiesClient(user._id);
        setUniversityInterests(saved.map((s: any) => s.universityName || s.universityId?.name || '').filter(Boolean));
      } catch {
        // Fall back to localStorage
        const stored = localStorage.getItem('gradscope_university_interests');
        if (stored) {
          try { setUniversityInterests(JSON.parse(stored)); } catch {}
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleToggleRoadmapStep = async (roadmapId: string, stepNumber: number, currentCompleted: boolean) => {
    try {
      const updated = await updateRoadmapStepClient(roadmapId, stepNumber, !currentCompleted);
      setRoadmaps(prev => prev.map(r => r._id === roadmapId ? updated : r));
      if (selectedRoadmap && selectedRoadmap._id === roadmapId) {
        setSelectedRoadmap(updated);
      }
    } catch (err: any) {
      console.error('Failed to toggle step:', err);
      alert(err.message || 'Failed to update step progress.');
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);


  // Compute Skill Gap compatibility
  const getSkillGapDetails = () => {
    // 1. Get required skills for chosen career
    const requiredSkills = SKILL_PROFILES[skillGapCareer] || SKILL_PROFILES['Software Engineer'];

    // 2. Get user's current skills from roadmaps (or default to general student skills if none)
    let userSkills: string[] = [];
    if (roadmaps.length > 0) {
      // Collect all skills declared in roadmaps
      roadmaps.forEach(r => {
        if (r.currentSkills) {
          userSkills = [...userSkills, ...r.currentSkills];
        }
      });
    } else {
      // Default placeholder skills for demo purposes
      userSkills = ['Communication', 'Teamwork', 'Excel'];
    }

    // Convert everything to lowercase for match checking
    const userSkillsLower = userSkills.map(s => s.toLowerCase().trim());

    // 3. Check current vs missing
    const current: string[] = [];
    const missing: string[] = [];

    requiredSkills.forEach(skill => {
      if (userSkillsLower.includes(skill.toLowerCase())) {
        current.push(skill);
      } else {
        missing.push(skill);
      }
    });

    const totalCount = requiredSkills.length;
    const currentCount = current.length;
    const matchPercentage = totalCount > 0 ? Math.round((currentCount / totalCount) * 100) : 0;

    return {
      current,
      missing,
      matchPercentage
    };
  };

  const skillGapDetails = getSkillGapDetails();

  if (sessionLoading) {
    return (
      <div className="text-center py-20 text-sm text-gray-500 font-medium">Loading session...</div>
    );
  }

  // Not logged in empty state
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <div className="rounded-3xl border border-gray-150 p-8 sm:p-12 shadow-xl bg-white">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-indigo-50 text-indigo-600 mb-6">
            <User className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Welcome to GradScope</h2>
          <p className="mt-2 text-sm text-gray-500">
            Please complete a career assessment to create your student account and unlock your dashboard analytics.
          </p>
          <div className="mt-8">
            <Link
              href="/assessment"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 transition-colors"
            >
              Start Assessment <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const latestAssessment = assessments[0];
  const latestRoadmap = roadmaps[0];

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:py-16">
      
      {/* Dashboard Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-6 mb-10">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 font-sans tracking-tight flex items-center gap-2">
            Welcome back, {user.name}
          </h1>
          <p className="text-xs text-gray-550 mt-1 font-medium">{user.email} &bull; Student Account</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/assessment"
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 transition-colors shadow-sm"
          >
            New Assessment
          </Link>
          <Link
            href="/roadmaps"
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-250 rounded-full hover:bg-gray-50 transition-colors"
          >
            New Roadmap
          </Link>
        </div>
      </div>

      {/* Grid Layout */}
      {dataLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            <SkeletonDashboardCard />
            <SkeletonDashboardCard />
            <SkeletonDashboardCard />
          </div>
          <div className="lg:col-span-5 space-y-8">
            <SkeletonDashboardCard />
            <SkeletonDashboardCard />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Skill Gap & Assessments (Col span 7) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* 1. Skill Gap Analysis Card */}
            <div className="rounded-3xl border border-gray-150 p-6 bg-white shadow-xl shadow-slate-100/40">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">Skill Gap Analysis</h3>
                </div>
                
                {/* Career Selector Dropdown */}
                <select
                  value={skillGapCareer}
                  onChange={(e) => setSkillGapCareer(e.target.value)}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-750 focus:outline-none bg-white transition-colors"
                >
                  {Object.keys(SKILL_PROFILES).map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Progress bar and percentages */}
              <div className="mb-6">
                <div className="flex justify-between items-center text-xs font-bold mb-2">
                  <span className="text-gray-400">SKILL SET COMPLIANCE</span>
                  <span className="text-indigo-600">{skillGapDetails.matchPercentage}% MATCH</span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                    style={{ width: `${skillGapDetails.matchPercentage}%` }}
                  />
                </div>
              </div>

              {/* Checkmarks & Crosses lists */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                {/* Current skills */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600">Current Skills</h4>
                  {skillGapDetails.current.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No matching skills identified.</p>
                  ) : (
                    <ul className="space-y-2.5">
                      {skillGapDetails.current.map((skill, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-gray-700 font-semibold">
                          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Missing skills */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-rose-500">Missing Skills</h4>
                  {skillGapDetails.missing.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">You match all core requirements!</p>
                  ) : (
                    <ul className="space-y-2.5">
                      {skillGapDetails.missing.map((skill, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-gray-700 font-semibold">
                          <XCircle className="h-4.5 w-4.5 text-rose-400 shrink-0" />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Career Assessment Results */}
            <div className="rounded-3xl border border-gray-150 p-6 bg-white shadow-xl shadow-slate-100/40">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600">
                    <ClipboardList className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">Career Assessment Results</h3>
                </div>
                {selectedAssessment && (
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">
                    Completed: {new Date(selectedAssessment.completedAt || selectedAssessment.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>

              {selectedAssessment ? (
                <div>
                  <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl flex items-center justify-between mb-6">
                    <div>
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-gray-400">RECOMMENDED PATH</span>
                      <span className="font-extrabold text-gray-900">{selectedAssessment.recommendations[0].careerName}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-gray-400">SCORE</span>
                      <span className="font-extrabold text-indigo-600 text-lg">{selectedAssessment.recommendations[0].score}% Match</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Alternative Options</h4>
                    <div className="space-y-3.5">
                      {selectedAssessment.recommendations.slice(1).map((rec: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-gray-700">{rec.careerName}</span>
                          <span className="text-gray-500">{rec.score}% match</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {assessments.length > 1 && (
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                        View Previous Assessments
                      </label>
                      <select
                        value={selectedAssessment._id}
                        onChange={(e) => {
                          const selected = assessments.find(ass => ass._id === e.target.value);
                          if (selected) {
                            setSelectedAssessment(selected);
                          }
                        }}
                        className="w-full rounded-xl border border-gray-250 px-3 py-2 text-xs font-semibold text-gray-700 focus:border-indigo-500 focus:outline-none bg-white transition-colors animate-fade-in"
                      >
                        {assessments.map((ass) => (
                          <option key={ass._id} value={ass._id}>
                            {ass.recommendations[0].careerName} ({new Date(ass.completedAt || ass.createdAt).toLocaleDateString()})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-10 border border-dashed border-gray-200 rounded-2xl bg-gray-50/20">
                  <p className="text-xs text-gray-550">No assessment reports found.</p>
                  <Link href="/assessment" className="inline-flex gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 mt-2">
                    Take your first test <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* 3. Saved Roadmaps */}
            <div className="rounded-3xl border border-gray-150 p-6 bg-white shadow-xl shadow-slate-100/40">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600">
                    <Map className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 font-sans">Active Career Roadmap</h3>
                </div>
                
                {roadmaps.length > 1 && selectedRoadmap && (
                  <select
                    value={selectedRoadmap._id}
                    onChange={(e) => {
                      const found = roadmaps.find(r => r._id === e.target.value);
                      if (found) setSelectedRoadmap(found);
                    }}
                    className="rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-755 focus:outline-none bg-white transition-colors"
                  >
                    {roadmaps.map(r => (
                      <option key={r._id} value={r._id}>
                        {r.targetCareer}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {roadmaps.length > 0 && selectedRoadmap ? (
                <div>
                  {/* Progress Tracking Metric and Percentage */}
                  {(() => {
                    const totalSteps = selectedRoadmap.steps?.length || 0;
                    const completedSteps = selectedRoadmap.steps?.filter((s: any) => s.completed).length || 0;
                    const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

                    return (
                      <div className="mb-6">
                        <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl mb-4">
                          <div className="flex justify-between items-center text-xs font-bold mb-2">
                            <span className="text-gray-400">ROADMAP PROGRESS ({completedSteps}/{totalSteps} STEPS)</span>
                            <span className="text-indigo-650 font-extrabold">{progressPercent}%</span>
                          </div>
                          <div className="h-2 w-full bg-gray-150 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>

                        {/* Interactive Steps Checklist */}
                        <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                          {selectedRoadmap.steps?.map((step: any) => (
                            <div 
                              key={step.stepNumber}
                              className={`p-3 border border-gray-100 rounded-2xl flex items-start gap-3 transition-colors ${
                                step.completed ? 'bg-slate-50/40 border-gray-150/50' : 'bg-white hover:border-gray-150/70'
                              }`}
                            >
                              <input 
                                type="checkbox"
                                checked={step.completed}
                                onChange={() => handleToggleRoadmapStep(selectedRoadmap._id, step.stepNumber, step.completed)}
                                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer mt-0.5 shrink-0"
                              />
                              <div className="flex-1">
                                <h4 className={`text-xs font-bold leading-normal ${step.completed ? 'line-through text-gray-400 font-medium' : 'text-gray-900'}`}>
                                  {step.stepNumber}. {step.title}
                                </h4>
                                <p className={`text-[10px] mt-1 leading-relaxed ${step.completed ? 'text-gray-400' : 'text-gray-550'}`}>
                                  {step.description}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center text-[10px] font-medium text-gray-400">
                    <span>Auto-saves changes to MongoDB</span>
                    <Link
                      href={`/roadmaps?career=${encodeURIComponent(selectedRoadmap.targetCareer)}`}
                      className="text-xs font-bold text-indigo-650 hover:text-indigo-700 flex items-center gap-0.5 transition-colors"
                    >
                      Planner Timeline &rarr;
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 border border-dashed border-gray-200 rounded-2xl bg-gray-50/20">
                  <p className="text-xs text-gray-550">No roadmaps generated yet.</p>
                  <Link href="/roadmaps" className="inline-flex gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 mt-2">
                    Build learning roadmap <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT COLUMN: Mentor requests & University Interests (Col span 5) */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* 1. Mentor Requests */}
            <div className="rounded-3xl border border-gray-150 p-6 bg-white shadow-xl shadow-slate-100/40">
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600">
                  <Globe className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-gray-900">Mentor Connection Requests</h3>
              </div>

              {mentorRequests.length > 0 ? (
                <div className="space-y-4">
                  {mentorRequests.map((req) => (
                    <div 
                      key={req._id}
                      className="p-4 border border-gray-100 rounded-2xl space-y-2 bg-slate-50/20"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-gray-900">
                            {req.mentorId?.name || 'Verified Mentor'}
                          </h4>
                          <p className="text-[10px] text-gray-500">
                            {req.mentorId?.university || 'University Senior'}
                          </p>
                        </div>
                        <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full text-indigo-700 bg-indigo-50 border border-indigo-100/50 scale-90">
                          Pending
                        </span>
                      </div>
                      <p className="text-xs italic text-gray-500 border-l-2 border-gray-200 pl-2 line-clamp-2">
                        &ldquo;{req.question || req.message}&ldquo;
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 border border-dashed border-gray-200 rounded-2xl bg-gray-50/20">
                  <p className="text-xs text-gray-550">No active mentorship connections.</p>
                  <Link href="/mentors" className="inline-flex gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 mt-2">
                    Browse study abroad mentors <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* 2. University Interests */}
            <div className="rounded-3xl border border-gray-150 p-6 bg-white shadow-xl shadow-slate-100/40">
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600">
                  <Bookmark className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-gray-900">University Interests</h3>
              </div>

              {universityInterests.length > 0 ? (
                <div className="space-y-3">
                  {universityInterests.map((uniName, idx) => (
                    <div 
                      key={idx}
                      className="p-3.5 bg-slate-50/45 border border-slate-100 rounded-xl flex items-center justify-between"
                    >
                      <span className="text-xs font-semibold text-gray-800 line-clamp-1">{uniName}</span>
                      <Link
                        href="/universities"
                        className="text-[10px] uppercase font-bold text-indigo-650 hover:text-indigo-700 tracking-wider shrink-0"
                      >
                        Explore
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 border border-dashed border-gray-200 rounded-2xl bg-gray-50/20">
                  <p className="text-xs text-gray-550">No saved universities.</p>
                  <Link href="/universities" className="inline-flex gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 mt-2">
                    Explore universities <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
