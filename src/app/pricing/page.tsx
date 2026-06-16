'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, X, Sparkles, Zap, Globe, ArrowRight,
  GraduationCap, Map, Users, Bookmark, BarChart2,
  FileDown, ShieldCheck, Star, Clock, Bell, ChevronDown
} from 'lucide-react';
import Link from 'next/link';

/* ─────────────────────────────────────────
   DATA
───────────────────────────────────────── */
const PLANS = [
  {
    id: 'explore',
    name: 'Explore',
    price: 'Free',
    period: '',
    tag: 'Perfect for getting started',
    tagColor: 'bg-gray-100 text-gray-600',
    cta: 'Start Free',
    ctaStyle: 'border border-gray-200 text-gray-800 hover:bg-gray-50',
    href: '/signup',
    featured: false,
    dark: false,
    features: [
      'Career Assessment',
      '1 Personalized Career Roadmap',
      'University Explorer Access',
      'Save up to 5 Universities',
      '2 Mentor Requests per Month',
      'Dashboard Access',
      'Skill Gap Analysis',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₹299',
    period: '/month',
    tag: 'Most Popular',
    tagColor: 'bg-white/20 text-white',
    cta: 'Upgrade to Pro',
    ctaStyle: 'bg-white text-indigo-700 hover:bg-indigo-50 font-bold shadow-lg',
    href: '#',
    featured: true,
    dark: false,
    features: [
      'Unlimited Career Assessments',
      'Unlimited Personalized Roadmaps',
      'Advanced Skill Gap Analysis',
      'Unlimited University Saves',
      'Unlimited Mentor Requests',
      'Progress Tracking Dashboard',
      'Roadmap Completion Tracking',
      'Priority Email Support',
      'Download Roadmaps as PDF',
    ],
  },
  {
    id: 'abroad',
    name: 'Study Abroad+',
    price: '₹999',
    period: '/month',
    altPrice: '₹4,999 one-time',
    tag: 'For serious international applicants',
    tagColor: 'bg-violet-500/20 text-violet-300',
    cta: 'Get Study Abroad+',
    ctaStyle: 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white hover:opacity-90 shadow-xl shadow-violet-900/30',
    href: '#',
    featured: false,
    dark: true,
    features: [
      'Everything in Pro',
      'Direct Access to Verified Student Mentors',
      'Priority Mentor Matching',
      'University Shortlisting Assistance',
      'Application Timeline Planner',
      'SOP & Resume Checklist',
      'Application Tracker',
      'Premium Study Abroad Resources',
      'Early Access to New Features',
    ],
  },
];

const COMPARISON = [
  { feature: 'Career Assessment',      explore: true,  pro: true,  abroad: true },
  { feature: 'Roadmap Generator',      explore: '1',   pro: '∞',   abroad: '∞' },
  { feature: 'University Explorer',    explore: true,  pro: true,  abroad: true },
  { feature: 'Saved Universities',     explore: '5',   pro: '∞',   abroad: '∞' },
  { feature: 'Mentor Requests/Month',  explore: '2',   pro: '∞',   abroad: '∞' },
  { feature: 'Skill Gap Analysis',     explore: true,  pro: true,  abroad: true },
  { feature: 'Progress Tracking',      explore: false, pro: true,  abroad: true },
  { feature: 'PDF Downloads',          explore: false, pro: true,  abroad: true },
  { feature: 'Priority Support',       explore: false, pro: true,  abroad: true },
  { feature: 'Verified Mentor Access', explore: false, pro: false, abroad: true },
  { feature: 'Application Planning',   explore: false, pro: false, abroad: true },
];

const STATS = [
  { value: '500+', label: 'Students Guided', icon: Users },
  { value: '100+', label: 'Roadmaps Generated', icon: Map },
  { value: '50+',  label: 'Mentor Connections', icon: Star },
  { value: '10+',  label: 'Global Universities', icon: Globe },
];

/* ─────────────────────────────────────────
   COMING SOON MODAL
───────────────────────────────────────── */
function ComingSoonModal({ plan, onClose }: { plan: string; onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center px-4"
        onClick={onClose}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-gray-950/50 backdrop-blur-sm" />

        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="relative w-full max-w-md rounded-3xl bg-white border border-gray-150 p-8 shadow-2xl text-center z-10"
          onClick={e => e.stopPropagation()}
        >
          {/* Icon */}
          <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200">
            <Bell className="h-8 w-8 text-white" />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-100 px-3 py-1 text-xs font-bold text-amber-700 mb-4">
            <Clock className="h-3 w-3" /> Coming Soon
          </div>

          <h3 className="text-xl font-extrabold text-gray-900 mb-2">
            {plan} is launching soon!
          </h3>
          <p className="text-sm text-gray-500 leading-relaxed mb-6">
            Payments are being integrated. Drop your email below and we'll notify you the moment <span className="font-semibold text-indigo-600">{plan}</span> goes live — with an exclusive early-bird discount.
          </p>

          <form
            onSubmit={e => { e.preventDefault(); onClose(); }}
            className="flex gap-2"
          >
            <input
              type="email"
              placeholder="your@email.com"
              className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
            >
              Notify Me
            </button>
          </form>

          <button
            onClick={onClose}
            className="mt-4 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            Maybe later
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─────────────────────────────────────────
   CELL HELPER
───────────────────────────────────────── */
function Cell({ val }: { val: boolean | string }) {
  if (val === true)
    return <Check className="h-5 w-5 text-indigo-600 mx-auto" />;
  if (val === false)
    return <X className="h-4 w-4 text-gray-300 mx-auto" />;
  return <span className="text-sm font-bold text-gray-800">{val}</span>;
}

/* ─────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────── */
export default function PricingPage() {
  const [modal, setModal] = useState<string | null>(null);
  const [tableOpen, setTableOpen] = useState(false);

  const handleCTA = (plan: typeof PLANS[0]) => {
    if (plan.href === '/signup') return; // free plan goes to signup normally
    setModal(plan.name);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* ── HERO ───────────────────────────── */}
      <section className="relative overflow-hidden pt-20 pb-10 px-6">
        {/* Background blobs */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-indigo-100/60 blur-3xl" />
          <div className="absolute top-10 right-10 h-64 w-64 rounded-full bg-violet-100/40 blur-3xl" />
        </div>

        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 mb-5">
              <Sparkles className="h-3.5 w-3.5" /> Simple, transparent pricing
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 leading-tight">
              Choose Your Future<br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                {' '}With Confidence
              </span>
            </h1>
            <p className="mt-5 text-base text-gray-500 max-w-xl mx-auto leading-relaxed">
              Start for free and unlock personalized career guidance, roadmaps, university insights, and mentorship as you grow.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── PRICING CARDS ──────────────────── */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-start">
            {PLANS.map((plan, i) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className={`relative flex flex-col rounded-3xl p-7 border transition-all duration-300 ${
                  plan.dark
                    ? 'bg-gray-950 border-gray-800 shadow-2xl shadow-violet-900/20 hover:shadow-violet-800/30'
                    : plan.featured
                    ? 'bg-gradient-to-b from-indigo-600 to-violet-700 border-transparent shadow-2xl shadow-indigo-200/60 scale-[1.03] z-10'
                    : 'bg-white border-gray-150 shadow-lg shadow-gray-100/50 hover:shadow-xl hover:border-gray-200'
                }`}
              >
                {/* Most Popular badge */}
                {plan.featured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white text-indigo-700 border border-indigo-100 px-4 py-1 text-xs font-extrabold shadow-md">
                      <Zap className="h-3 w-3 fill-indigo-500 text-indigo-500" /> Most Popular
                    </span>
                  </div>
                )}

                {/* Plan header */}
                <div className="mb-6">
                  <span className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider mb-3 ${plan.tagColor} ${plan.featured ? '' : plan.dark ? '' : 'border border-gray-200'}`}>
                    {plan.tag}
                  </span>
                  <h2 className={`text-xl font-extrabold mb-1 ${plan.dark ? 'text-white' : plan.featured ? 'text-white' : 'text-gray-900'}`}>
                    {plan.name}
                  </h2>
                  <div className="flex items-end gap-1 mt-3">
                    <span className={`text-4xl font-extrabold tracking-tight ${plan.dark ? 'text-white' : plan.featured ? 'text-white' : 'text-gray-900'}`}>
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className={`text-sm font-medium mb-1.5 ${plan.dark ? 'text-gray-400' : plan.featured ? 'text-indigo-200' : 'text-gray-400'}`}>
                        {plan.period}
                      </span>
                    )}
                  </div>
                  {'altPrice' in plan && plan.altPrice && (
                    <p className="text-xs text-violet-400 mt-1 font-medium">or {plan.altPrice}</p>
                  )}
                </div>

                {/* CTA */}
                {plan.href === '/signup' ? (
                  <Link
                    href="/signup"
                    className={`flex items-center justify-center gap-2 w-full rounded-2xl py-3 text-sm font-semibold transition-all mb-7 ${plan.ctaStyle}`}
                  >
                    {plan.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button
                    onClick={() => handleCTA(plan)}
                    className={`flex items-center justify-center gap-2 w-full rounded-2xl py-3 text-sm font-semibold transition-all mb-7 ${plan.ctaStyle}`}
                  >
                    {plan.cta} <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                {/* Divider */}
                <div className={`h-px mb-6 ${plan.dark ? 'bg-gray-800' : plan.featured ? 'bg-white/20' : 'bg-gray-100'}`} />

                {/* Features */}
                <ul className="space-y-3.5 flex-1">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-3">
                      <div className={`mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${
                        plan.dark ? 'bg-violet-500/20' : plan.featured ? 'bg-white/20' : 'bg-indigo-50'
                      }`}>
                        <Check className={`h-3 w-3 ${plan.dark ? 'text-violet-400' : plan.featured ? 'text-white' : 'text-indigo-600'}`} />
                      </div>
                      <span className={`text-sm leading-snug ${
                        plan.dark ? 'text-gray-300' : plan.featured ? 'text-indigo-50' : 'text-gray-700'
                      }`}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURE COMPARISON TABLE ───────── */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-4xl">
          {/* Toggle */}
          <button
            onClick={() => setTableOpen(v => !v)}
            className="flex items-center gap-2 mx-auto mb-6 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            {tableOpen ? 'Hide' : 'Show'} full feature comparison
            <ChevronDown className={`h-4 w-4 transition-transform ${tableOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {tableOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="rounded-3xl border border-gray-150 overflow-hidden shadow-lg">
                  {/* Header */}
                  <div className="grid grid-cols-4 bg-gray-50 border-b border-gray-150 px-6 py-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-gray-400">Feature</div>
                    {PLANS.map(p => (
                      <div key={p.id} className={`text-center text-sm font-bold ${p.featured ? 'text-indigo-600' : 'text-gray-800'}`}>
                        {p.name}
                      </div>
                    ))}
                  </div>

                  {COMPARISON.map((row, i) => (
                    <div
                      key={row.feature}
                      className={`grid grid-cols-4 px-6 py-3.5 border-b border-gray-100 last:border-0 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                    >
                      <div className="text-sm font-medium text-gray-700 flex items-center">{row.feature}</div>
                      <div className="flex items-center justify-center"><Cell val={row.explore} /></div>
                      <div className="flex items-center justify-center"><Cell val={row.pro} /></div>
                      <div className="flex items-center justify-center"><Cell val={row.abroad} /></div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ── TRUST SECTION ──────────────────── */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 px-8 py-12 text-center text-white shadow-2xl shadow-indigo-200/50"
          >
            <GraduationCap className="h-10 w-10 mx-auto mb-5 text-indigo-200" />
            <p className="text-lg sm:text-xl font-bold text-white max-w-xl mx-auto leading-relaxed mb-10">
              Trusted by students planning careers, master's programs, and study abroad journeys.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
              {STATS.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex flex-col items-center"
                >
                  <s.icon className="h-6 w-6 text-indigo-300 mb-2" />
                  <div className="text-3xl font-extrabold text-white">{s.value}</div>
                  <div className="text-xs text-indigo-200 font-medium mt-0.5 text-center">{s.label}</div>
                </motion.div>
              ))}
            </div>

            <div className="mt-10">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-white text-indigo-700 px-6 py-3 text-sm font-bold shadow-lg hover:bg-indigo-50 transition-colors"
              >
                <Sparkles className="h-4 w-4" /> Start Free Today
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── COMING SOON MODAL ──────────────── */}
      {modal && <ComingSoonModal plan={modal} onClose={() => setModal(null)} />}
    </div>
  );
}
