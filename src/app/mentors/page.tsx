'use client';
import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useSession } from '@/lib/session';
import { 
  Search, 
  MapPin, 
  BookOpen, 
  Send, 
  CheckCircle,
  X,
  UserCheck,
  Compass,
  ArrowRight,
  HelpCircle,
  Globe
} from 'lucide-react';

import { motion as motionFramer } from 'framer-motion';
import { getMentorsClient, getMentorFiltersClient, createMentorshipRequestClient } from '@/lib/services/clientService';
import { SkeletonGrid } from '@/components/ui/SkeletonCard';

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function MentorsPage() {
  const { user } = useSession();

  // Mentors state
  const [mentors, setMentors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedUniversity, setSelectedUniversity] = useState('');

  // Form Request Modal
  const [activeMentor, setActiveMentor] = useState<any | null>(null);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);

  // Dynamic filters state
  const [filterOptions, setFilterOptions] = useState<{ countries: string[]; universities: string[] }>({
    countries: [],
    universities: []
  });

  // Prefill details if user logged in
  useEffect(() => {
    if (user) {
      setStudentName(user.name);
      setStudentEmail(user.email);
    }
  }, [user]);

  // Load dynamic filters
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const filters = await getMentorFiltersClient();
        setFilterOptions(filters);
      } catch (err) {
        console.error('Failed to load mentor filters:', err);
      }
    };
    fetchFilters();
  }, []);

  // Fetch mentors
  const fetchMentors = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMentorsClient({
        country: selectedCountry || undefined,
        university: selectedUniversity || undefined
      });
      setMentors(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch mentors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, [selectedCountry, selectedUniversity]);

  // Dynamic filter options with hardcoded fallback
  const countries = filterOptions.countries.length > 0 
    ? filterOptions.countries 
    : ['USA', 'Canada', 'UK', 'Germany', 'Singapore'];

  const universities = filterOptions.universities.length > 0 
    ? filterOptions.universities 
    : [
        'New York University',
        'Stanford University',
        'University of Toronto',
        'University of Oxford',
        'Technical University of Munich',
        'National University of Singapore'
      ];

  // Submit mentorship request
  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentEmail.trim() || !message.trim()) {
      alert('Please fill out all fields.');
      return;
    }

    setSubmittingRequest(true);
    try {
      await createMentorshipRequestClient({
        mentorId: activeMentor._id,
        studentName,
        studentEmail,
        message
      });
      setRequestSuccess(true);
      setTimeout(() => {
        setRequestSuccess(false);
        setActiveMentor(null);
        setMessage('');
      }, 2500);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to submit mentorship request.');
    } finally {
      setSubmittingRequest(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:py-20 relative">
      
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center mb-12 lg:mb-16">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 border border-indigo-100/50 mb-4">
          <Globe className="h-3.5 w-3.5" /> Peer Connect Network
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
          Connect with Verified Seniors
        </h1>
        <p className="mt-4 text-sm text-gray-600">
          Get real guidance on admissions, scholarship profiles, coursework loads, visa interviews, and student life straight from seniors at your dream universities.
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-10 p-6 rounded-2xl border border-gray-150 bg-gray-50/50 justify-between items-center">
        <div className="flex items-center gap-2 text-sm font-bold text-gray-800 self-start sm:self-center">
          <Search className="h-4 w-4 text-gray-400" /> Filter Mentors
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          {/* Country filter */}
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-medium focus:border-indigo-500 focus:outline-none bg-white min-w-[150px] transition-colors"
          >
            <option value="">All Countries</option>
            {countries.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* University filter */}
          <select
            value={selectedUniversity}
            onChange={(e) => setSelectedUniversity(e.target.value)}
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-medium focus:border-indigo-500 focus:outline-none bg-white min-w-[200px] transition-colors"
          >
            <option value="">All Universities</option>
            {universities.map(u => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Mentors Grid */}
      {loading ? (
        <SkeletonGrid count={6} cols={3} />
      ) : error ? (
        <div className="text-center py-20 border border-red-100 rounded-3xl bg-red-50/20">
          <p className="text-sm text-red-600 font-medium">{error}</p>
          <button onClick={fetchMentors} className="mt-3 text-xs text-red-500 underline">Try again</button>
        </div>
      ) : mentors.length === 0 ? (
        <div className="text-center py-20 text-sm text-gray-500 border border-dashed border-gray-200 rounded-3xl bg-gray-50/20">
          No mentors match the selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {mentors.map((mentor, idx) => (
            <motionFramer.div
              key={mentor._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="flex flex-col justify-between rounded-3xl border border-gray-150 bg-white p-6 hover:border-gray-200 hover:shadow-xl hover:shadow-indigo-50/20 transition-all"
            >
              <div>
                {/* Header card details */}
                <div className="flex items-center gap-4 border-b border-gray-100 pb-4 mb-4">
                  <div className="h-12 w-12 rounded-full overflow-hidden bg-gray-100 border border-gray-150 shrink-0">
                    <img 
                      src={mentor.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${mentor.name}`} 
                      alt={mentor.name} 
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-base">{mentor.name}</h3>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded-full">
                      {mentor.country}
                    </span>
                  </div>
                </div>

                {/* Body details */}
                <div className="space-y-3 mb-6 text-sm">
                  <div className="flex items-start gap-2">
                    <BookOpen className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-gray-800">{mentor.university}</span>
                      <p className="text-xs text-gray-500 mt-0.5">{mentor.course}</p>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-gray-650 bg-slate-50/50 border border-slate-100 rounded-xl p-3">
                    &ldquo;{mentor.bio || mentor.about}&rdquo;
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between mt-2 pt-4 border-t border-gray-50">
                <a 
                  href={mentor.linkedin} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-indigo-600 font-semibold transition-colors"
                >
                  <LinkedinIcon className="h-4 w-4 text-[#0A66C2]" /> Profile
                </a>
                <button
                  onClick={() => setActiveMentor(mentor)}
                  className="rounded-full bg-indigo-600 text-white font-semibold text-xs px-4 py-2 hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Request Mentorship
                </button>
              </div>
            </motionFramer.div>
          ))}
        </div>
      )}

      {/* Connection Form Request Dialog Modal */}
      <AnimatePresence>
        {activeMentor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
            <motionFramer.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white border border-gray-150 rounded-3xl p-6 sm:p-8 shadow-2xl"
            >
              {/* Close Button */}
              <button 
                onClick={() => setActiveMentor(null)} 
                className="absolute top-4 right-4 p-1.5 text-gray-400 hover:bg-gray-50 rounded-full transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              {requestSuccess ? (
                <div className="text-center py-6">
                  <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-emerald-50 text-emerald-600 mb-4">
                    <UserCheck className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Request Logged!</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Your request to connect with {activeMentor.name} has been sent successfully. Check your dashboard for status updates.
                  </p>
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-1">Request Connection</h3>
                  <p className="text-xs text-gray-500">
                    Send a connection request to {activeMentor.name} studying {activeMentor.course} at {activeMentor.university}.
                  </p>

                  <form onSubmit={handleRequestSubmit} className="mt-5 space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Your Name</label>
                      <input
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Rahul Sharma"
                        className="w-full rounded-xl border border-gray-250 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none transition-colors bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Your Email</label>
                      <input
                        type="email"
                        required
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        placeholder="student@example.com"
                        className="w-full rounded-xl border border-gray-250 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none transition-colors bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Your Message / Questions</label>
                      <textarea
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={4}
                        placeholder="Introduce yourself. What would you like to discuss? (admissions, visa, housing, internships, etc.)"
                        className="w-full rounded-xl border border-gray-250 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none transition-colors resize-none bg-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingRequest}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors"
                    >
                      {submittingRequest ? 'Logging request...' : 'Send Request'}
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </motionFramer.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
