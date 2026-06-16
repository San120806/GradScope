'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  MapPin, 
  DollarSign, 
  Award, 
  TrendingUp, 
  Bookmark, 
  BookmarkCheck,
  CheckCircle,
  GraduationCap,
  Globe
} from 'lucide-react';
import { getUniversitiesClient, getUniversityFiltersClient, saveUniversityClient, removeSavedUniversityClient, getSavedUniversitiesClient } from '@/lib/services/clientService';
import { useSession } from '@/lib/session';
import { SkeletonGrid } from '@/components/ui/SkeletonCard';

export default function UniversitiesPage() {
  const { user } = useSession();
  const [universities, setUniversities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters state
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedProgram, setSelectedProgram] = useState('');
  const [selectedDegreeType, setSelectedDegreeType] = useState('');
  // Map of universityId -> boolean for DB-backed saves
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  // Local saved interests
  const [savedInterests, setSavedInterests] = useState<string[]>([]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Dynamic filter options state
  const [filterOptions, setFilterOptions] = useState<{
    countries: string[];
    programs: string[];
    degreeTypes: string[];
  }>({
    countries: [],
    programs: [],
    degreeTypes: []
  });

  // Load saved universities: DB if logged in, localStorage fallback
  useEffect(() => {
    const loadSaved = async () => {
      if (user?._id) {
        try {
          const saved = await getSavedUniversitiesClient(user._id);
          const map: Record<string, boolean> = {};
          const names: string[] = [];
          saved.forEach((s: any) => {
            map[s.universityId?._id || s.universityId] = true;
            names.push(s.universityName);
          });
          setSavedIds(map);
          setSavedInterests(names);
          return;
        } catch (e) {
          console.error('Failed to load DB saved universities, falling back to localStorage');
        }
      }
      // localStorage fallback
      const stored = localStorage.getItem('gradscope_university_interests');
      if (stored) {
        try { setSavedInterests(JSON.parse(stored)); } catch { }
      }
    };
    loadSaved();
  }, [user]);

  // Fetch filter options dynamically
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const filters = await getUniversityFiltersClient();
        setFilterOptions(filters);
      } catch (err) {
        console.error('Failed to load university filters:', err);
      }
    };
    fetchFilters();
  }, []);

  // Fetch universities
  const fetchUniversities = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getUniversitiesClient({
        search: search || undefined,
        country: selectedCountry || undefined,
        program: selectedProgram || undefined,
        degreeType: selectedDegreeType || undefined
      });
      setUniversities(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to query universities.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUniversities();
    }, 300); // debouncing searches

    return () => clearTimeout(timer);
  }, [search, selectedCountry, selectedProgram, selectedDegreeType]);

  // Handle toggling university interest (DB + localStorage)
  const toggleInterest = async (uni: any) => {
    const uniName: string = uni.name;
    const uniId: string = uni._id;
    const isCurrentlySaved = user?._id ? !!savedIds[uniId] : savedInterests.includes(uniName);

    // Optimistic UI
    if (isCurrentlySaved) {
      setToastMessage(`Removed ${uniName} from interests.`);
      setSavedIds(prev => { const n = { ...prev }; delete n[uniId]; return n; });
      setSavedInterests(prev => prev.filter(n => n !== uniName));
    } else {
      setToastMessage(`Added ${uniName} to interests!`);
      setSavedIds(prev => ({ ...prev, [uniId]: true }));
      setSavedInterests(prev => [...prev, uniName]);
    }

    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);

    // Persist
    if (user?._id) {
      try {
        if (isCurrentlySaved) {
          await removeSavedUniversityClient(user._id, uniId);
        } else {
          await saveUniversityClient(user._id, uniId);
        }
      } catch (e) {
        console.error('Failed to sync saved university to DB');
      }
    } else {
      // localStorage only
      const updated = isCurrentlySaved
        ? savedInterests.filter(n => n !== uniName)
        : [...savedInterests, uniName];
      localStorage.setItem('gradscope_university_interests', JSON.stringify(updated));
    }
  };

  // Dynamic filter options with hardcoded fallback
  const countries = filterOptions.countries.length > 0 
    ? filterOptions.countries 
    : ['USA', 'Canada', 'UK', 'Germany', 'Singapore', 'Switzerland'];

  const programs = filterOptions.programs.length > 0 
    ? filterOptions.programs 
    : [
        'Computer Science',
        'MS Data Science',
        'MBA',
        'MSc Software Engineering',
        'MSc Informatics',
        'Master of Computing',
        'MSc Computer Science',
        'MS Artificial Intelligence'
      ];

  const degreeTypes = filterOptions.degreeTypes.length > 0 
    ? filterOptions.degreeTypes 
    : ['Graduate', 'MS', 'MBA'];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:py-20 relative">
      
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center mb-12 lg:mb-16">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 border border-indigo-100/50 mb-4">
          <GraduationCap className="h-3.5 w-3.5" /> University Insights
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
          Explore World-Class Universities
        </h1>
        <p className="mt-4 text-sm text-gray-600">
          Analyze ranking metrics, tuition expenses, and admissions selectivity. Click the bookmark icon to save universities of interest to your dashboard.
        </p>
      </div>

      {/* Search & Filter Section */}
      <div className="p-6 rounded-3xl border border-gray-150 bg-gray-50/50 mb-10 space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search universities by name, country, or program..."
            className="w-full rounded-2xl border border-gray-200 pl-11 pr-4 py-3 text-sm focus:border-indigo-500 focus:outline-none bg-white transition-colors"
          />
        </div>

        {/* Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Country filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Country</label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-medium focus:border-indigo-500 focus:outline-none bg-white transition-colors"
            >
              <option value="">All Countries</option>
              {countries.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Program filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Program Subject</label>
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-medium focus:border-indigo-500 focus:outline-none bg-white transition-colors"
            >
              <option value="">All Programs</option>
              {programs.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Degree type filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Degree Type</label>
            <select
              value={selectedDegreeType}
              onChange={(e) => setSelectedDegreeType(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-medium focus:border-indigo-500 focus:outline-none bg-white transition-colors"
            >
              <option value="">All Degrees</option>
              {degreeTypes.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* University list grid */}
      {loading ? (
        <SkeletonGrid count={6} cols={3} />
      ) : error ? (
        <div className="text-center py-20 border border-red-100 rounded-3xl bg-red-50/20">
          <p className="text-sm text-red-600 font-medium">{error}</p>
          <button onClick={fetchUniversities} className="mt-3 text-xs text-red-500 underline">Try again</button>
        </div>
      ) : universities.length === 0 ? (
        <div className="text-center py-20 text-sm text-gray-550 border border-dashed border-gray-200 rounded-3xl bg-gray-50/20">
          No universities match your criteria. Try adjusting filters or search term.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {universities.map((uni, idx) => {
            const isSaved = user?._id ? !!savedIds[uni._id] : savedInterests.includes(uni.name);
            return (
              <motion.div
                key={uni._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="group relative flex flex-col justify-between rounded-3xl border border-gray-150 bg-white p-6 hover:border-gray-200 hover:shadow-xl hover:shadow-indigo-50/20 transition-all"
              >
                <div>
                  {/* Card header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded-full">
                      <Award className="h-3 w-3" /> Rank #{uni.ranking}
                    </div>
                    
                    {/* Bookmark Toggle */}
                    <button
                      onClick={() => toggleInterest(uni)}
                      className={`p-1.5 rounded-full border transition-all ${
                        isSaved 
                          ? 'border-indigo-200 bg-indigo-50 text-indigo-600' 
                          : 'border-gray-200 text-gray-400 hover:text-gray-650 hover:bg-gray-50'
                      }`}
                      title={isSaved ? "Remove from Interests" : "Bookmark Interest"}
                    >
                      {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Program and Name */}
                  <h3 className="font-extrabold text-gray-900 text-base leading-snug group-hover:text-indigo-600 transition-colors">
                    {uni.name}
                  </h3>
                  
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-2 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-gray-400" /> {uni.country}
                  </div>

                  <hr className="my-4 border-gray-100" />

                  {/* Specs */}
                  <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs mb-4">
                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-gray-400">Course Program</span>
                      <span className="font-bold text-gray-800 line-clamp-1">{uni.program}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-gray-400">Degree Type</span>
                      <span className="font-bold text-gray-800">{uni.degreeType}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-gray-400">Est. Tuition</span>
                      <span className="font-bold text-gray-800 flex items-center gap-0.5">
                        <DollarSign className="h-3.5 w-3.5 text-gray-500" /> {uni.fees}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-gray-400">Acceptance Rate</span>
                      <span className="font-bold text-gray-800 flex items-center gap-1">
                        <TrendingUp className="h-3.5 w-3.5 text-gray-500" /> {uni.acceptanceRate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-50">
                  <button
                    onClick={() => toggleInterest(uni)}
                    className={`w-full py-2 rounded-xl text-xs font-semibold border transition-all ${
                      isSaved
                        ? 'border-indigo-600 text-indigo-600 bg-indigo-50/25 hover:bg-indigo-50/50'
                        : 'border-gray-250 text-gray-700 bg-white hover:bg-gray-50'
                    }`}
                  >
                    {isSaved ? 'Bookmarked ✓' : 'I am Interested'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-50 flex items-center gap-2 rounded-2xl bg-gray-900 border border-gray-800 px-5 py-3 text-xs font-semibold text-white shadow-xl"
          >
            <CheckCircle className="h-4 w-4 text-emerald-400" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
