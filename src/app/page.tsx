'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useSession } from '@/lib/session';
import { 
  ClipboardList, 
  Map, 
  TrendingUp, 
  Globe, 
  Search, 
  LayoutDashboard, 
  ArrowRight, 
  CheckCircle,
  Users,
  Compass,
  GraduationCap
} from 'lucide-react';

const CursorIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M3 3l7.07 16.97 2.51-6.89 6.89-2.51L3 3z" />
  </svg>
);

const FLOATING_TAGS = [
  {
    text: 'Product Manager',
    color: 'bg-[#00a3ff]',
    shadow: 'shadow-[0_4px_14px_rgba(0,163,255,0.35)]',
    cursorColor: 'text-[#00a3ff]',
    top: '18%',
    left: '22%',
    delay: 0,
    multiplier: 1.4
  },
  {
    text: 'UX Designer',
    color: 'bg-[#10b981]',
    shadow: 'shadow-[0_4px_14px_rgba(16,185,129,0.35)]',
    cursorColor: 'text-[#10b981]',
    top: '25%',
    right: '20%',
    delay: 0.8,
    multiplier: -1.0
  },
  {
    text: 'Developer',
    color: 'bg-[#f59e0b]',
    shadow: 'shadow-[0_4px_14px_rgba(245,158,11,0.35)]',
    cursorColor: 'text-[#f59e0b]',
    top: '52%',
    left: '10%',
    delay: 0.4,
    multiplier: 1.7
  },
  {
    text: 'Student',
    color: 'bg-[#ef4444]',
    shadow: 'shadow-[0_4px_14px_rgba(239,68,68,0.35)]',
    cursorColor: 'text-[#ef4444]',
    top: '76%',
    right: '25%',
    delay: 1.2,
    multiplier: -1.3
  },
  {
    text: 'Graphic Designer',
    color: 'bg-[#ec4899]',
    shadow: 'shadow-[0_4px_14px_rgba(236,72,153,0.35)]',
    cursorColor: 'text-[#ec4899]',
    top: '84%',
    left: '18%',
    delay: 1.6,
    multiplier: 1.2
  }
];

const STATS = [
  { label: 'Students Guided', value: '1,000+' },
  { label: 'Verified Mentors', value: '50+' },
  { label: 'Career Paths Covered', value: '20+' },
  { label: 'Global Universities', value: '15+' }
];

const FEATURES = [
  {
    icon: ClipboardList,
    title: 'Career Assessment',
    desc: 'Uncover your compatibility score across software engineering, data science, product management, and more with our custom questionnaire.',
    link: '/assessment',
    color: 'from-blue-500 to-indigo-500'
  },
  {
    icon: Map,
    title: 'Personalized Roadmaps',
    desc: 'Generate interactive step-by-step career blueprints tailored to your current degree, target role, and existing skills.',
    link: '/roadmaps',
    color: 'from-violet-500 to-purple-500'
  },
  {
    icon: TrendingUp,
    title: 'Skill Gap Analysis',
    desc: 'Evaluate how your current technical and interpersonal skills stack up against industry-standard requirements for premium roles.',
    link: '/dashboard',
    color: 'from-pink-500 to-rose-500'
  },
  {
    icon: Globe,
    title: 'Study Abroad Connect',
    desc: 'Bypass LinkedIn cold-outreach and Reddit forum clutter. Request a direct 1-on-1 mentorship link with verified seniors studying abroad.',
    link: '/mentors',
    color: 'from-amber-500 to-orange-500'
  },
  {
    icon: Search,
    title: 'University Explorer',
    desc: 'Search and filter world-class graduate and business programs, complete with tuition details, acceptance rates, and ranking metrics.',
    link: '/universities',
    color: 'from-teal-500 to-emerald-500'
  },
  {
    icon: LayoutDashboard,
    title: 'Student Dashboard',
    desc: 'Access your persistent roadmap tracking, assessment scorecards, mentor connection histories, and university logs in a sleek hub.',
    link: '/dashboard',
    color: 'from-indigo-500 to-violet-500'
  }
];

export default function Home() {
  const { user } = useSession();
  const router = useRouter();
  const [mouseCoords, setMouseCoords] = useState({ x: 0, y: 0 });

  // Gate feature links — redirect to signup if not logged in
  const handleFeatureClick = (href: string) => {
    if (!user) {
      router.push('/signup');
    } else {
      router.push(href);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientWidth, clientHeight } = document.documentElement;
    // Map coords from -1 to 1
    const x = (e.clientX - clientWidth / 2) / (clientWidth / 2);
    const y = (e.clientY - clientHeight / 2) / (clientHeight / 2);
    setMouseCoords({ x, y });
  };

  const handleMouseLeave = () => {
    // Reset to center
    setMouseCoords({ x: 0, y: 0 });
  };

  return (
    <div 
      className="relative overflow-hidden bg-white"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >

      {/* Background radial glow */}
      <div className="absolute top-0 left-1/2 -z-10 h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-indigo-50/40 opacity-70 blur-3xl" />

      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-6 pt-20 pb-16 lg:px-8 lg:pt-32 lg:pb-24">
        {/* Floating Career Tags (Figma cursor collaboration style) */}
        <div className="absolute inset-0 z-10 hidden md:block overflow-hidden pointer-events-none">
          {FLOATING_TAGS.map((tag, idx) => (
            <motion.div
              key={idx}
              className="absolute pointer-events-none cursor-default"
              style={{
                top: tag.top,
                left: tag.left,
                right: tag.right,
              }}
              animate={{
                // General parallax based on cursor coordinates, moving significantly more vertically
                y: mouseCoords.y * 80 * tag.multiplier,
                x: mouseCoords.x * 24 * tag.multiplier
              }}
              transition={{
                type: 'spring',
                stiffness: 85,
                damping: 25,
                mass: 0.6
              }}
            >
              <div className="relative flex items-start select-none">
                {/* The Cursor Pointer */}
                <div className={`shrink-0 z-10 -mr-0.5 -mt-0.5 ${tag.cursorColor}`}>
                  <CursorIcon className="h-4.5 w-4.5 drop-shadow-[0_2px_3px_rgba(0,0,0,0.15)]" />
                </div>
                {/* The Pill Label */}
                <div className={`px-3.5 py-1.5 rounded-sm text-white text-[11px] font-extrabold tracking-wide ${tag.color} ${tag.shadow} whitespace-nowrap -ml-0.5 mt-2.5`}>
                  {tag.text}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mx-auto max-w-3xl text-center">
          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl font-sans leading-tight sm:leading-[1.1] py-2"
          >
            Find Your <span 
              className="text-[#2b4df2] text-5xl sm:text-7xl font-bold tracking-normal inline-block transform -rotate-3 select-none mx-2 relative top-1"
              style={{ fontFamily: 'var(--font-caveat)' }}
            >Future</span> <br className="hidden sm:inline" />
            With Confidence
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-lg leading-8 text-gray-600 max-w-2xl mx-auto"
          >
            AI-powered career guidance, personalized roadmaps, skill-gap analysis, study-abroad mentorship, and university insights for students and graduates.
          </motion.p>

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex items-center justify-center gap-x-4"
          >
            <button
              onClick={() => router.push(user ? '/assessment' : '/signup')}
              className="flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all hover:-translate-y-0.5 duration-200"
            >
              {user ? 'Go to Assessment' : 'Get Started'} <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              href="/universities"
              className="rounded-full border border-gray-250 bg-white px-6 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all hover:-translate-y-0.5 duration-200"
            >
              Explore Careers
            </Link>
          </motion.div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="border-y border-gray-100 bg-gray-50/50 py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-y-12 md:grid-cols-4 text-center">
            {STATS.map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="flex flex-col items-center justify-center"
              >
                <div className="text-3xl font-extrabold tracking-tight text-indigo-600 sm:text-4xl">
                  {stat.value}
                </div>
                <div className="mt-2 text-sm font-medium text-gray-500">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Everything you need to step forward
          </h2>
          <p className="mt-4 text-base text-gray-600">
            No more fragmented advice. Get structured direction from career diagnostics through university placements.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-gray-150 p-8 hover:border-gray-200 transition-all hover:shadow-xl hover:shadow-indigo-50/20"
              >
                <div>
                  <div className={`inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-gradient-to-br ${feature.color} text-white shadow-md mb-6 transition-transform group-hover:scale-105`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed mb-6">
                    {feature.desc}
                  </p>
                </div>
                <button
                  onClick={() => handleFeatureClick(feature.link)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-all"
                >
                  Learn more <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* PRIMARY DIFFERENTIATOR / ABOUT SECTION */}
      <section id="about" className="border-t border-gray-100 py-24 sm:py-32 bg-slate-50/30">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-5xl rounded-3xl border border-gray-150 bg-white p-8 sm:p-12 shadow-xl shadow-slate-100/40 relative overflow-hidden">
            {/* Background design accents */}
            <div className="absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-indigo-50/30 blur-2xl" />
            <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-50/20 blur-2xl" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
              <div className="lg:col-span-7">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Primary Differentiator</span>
                <h2 className="mt-3 text-3xl font-extrabold text-gray-950 sm:text-4xl">
                  Bypass the Forum Noise. <br className="hidden sm:inline" />
                  Connect With Verified Seniors.
                </h2>
                <p className="mt-4 text-base text-gray-600 leading-relaxed">
                  Students spend hundreds of hours scrolling through unverified Reddit threads, cold messaging alumni on LinkedIn with low reply rates, and watching generic YouTube vlogs.
                </p>
                <p className="mt-3 text-base text-gray-600 leading-relaxed">
                  GradScope bridges this gap. We verify students studying at target global universities and provide a structured, high-reply mechanism to request 1-on-1 peer mentorship.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                    <span className="text-sm font-semibold text-gray-700">Verified LinkedIn Credentials</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                    <span className="text-sm font-semibold text-gray-700">Academic & Visa Guidance</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                    <span className="text-sm font-semibold text-gray-700">Housing & Internships Prep</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                    <span className="text-sm font-semibold text-gray-700">Dedicated 1-on-1 Time</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-center items-stretch gap-6">
                <div className="rounded-2xl border border-gray-150 p-6 bg-gray-50/50 flex items-start gap-4">
                  <Users className="h-6 w-6 text-indigo-600 shrink-0 mt-1" />
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">Verified Mentors Network</h4>
                    <p className="text-xs text-gray-500 mt-1 leading-normal">
                      Connect with students at NYU, Stanford, Oxford, Toronto, TUM, NUS, and more.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-150 p-6 bg-gray-50/50 flex items-start gap-4">
                  <GraduationCap className="h-6 w-6 text-indigo-600 shrink-0 mt-1" />
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">Tailored Peer Insights</h4>
                    <p className="text-xs text-gray-500 mt-1 leading-normal">
                      Understand real student life, actual course workloads, and localized job markets.
                    </p>
                  </div>
                </div>

                <Link
                  href="/mentors"
                  className="flex items-center justify-center gap-2 rounded-xl bg-gray-900 text-white font-semibold text-sm py-3.5 hover:bg-gray-800 transition-colors shadow-md mt-2"
                >
                  Meet Our Mentors <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
