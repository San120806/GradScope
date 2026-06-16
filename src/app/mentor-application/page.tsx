'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, Globe, FileText, ArrowRight,
  CheckCircle, AlertCircle, Loader2, Users
} from 'lucide-react';
import Link from 'next/link';
import { submitMentorApplicationClient } from '@/lib/services/clientService';

const COUNTRIES = [
  'USA', 'Canada', 'UK', 'Germany', 'Australia',
  'France', 'Netherlands', 'Singapore', 'Japan', 'India', 'Other'
];

export default function MentorApplicationPage() {
  const [form, setForm] = useState({
    name: '',
    university: '',
    program: '',
    country: '',
    linkedin: '',
    reason: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, university, program, country, linkedin, reason } = form;
    if (!name || !university || !program || !country || !linkedin || !reason) {
      setError('Please fill in all fields.');
      return;
    }
    if (!linkedin.startsWith('http')) {
      setError('Please enter a valid LinkedIn URL (starting with http).');
      return;
    }
    if (reason.trim().length < 50) {
      setError('Please write at least 50 characters explaining why you want to be a mentor.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await submitMentorApplicationClient(form);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-gray-150 p-10 bg-white shadow-2xl shadow-indigo-50/30"
        >
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-emerald-50 text-emerald-600 mb-6">
            <CheckCircle className="h-9 w-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900">Application Submitted!</h2>
          <p className="mt-3 text-sm text-gray-600 leading-relaxed">
            Thank you for applying to be a GradScope mentor. Our team will review your application and get back to you within <strong>3–5 business days</strong>.
          </p>
          <div className="mt-4 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 text-left">
            <p className="text-xs font-bold text-indigo-700">What happens next?</p>
            <ul className="mt-2 space-y-1.5 text-xs text-gray-600">
              <li>→ Admin team reviews your profile</li>
              <li>→ Your LinkedIn is verified</li>
              <li>→ If approved, your mentor card goes live</li>
              <li>→ Students will be able to request sessions with you</li>
            </ul>
          </div>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/mentors"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              View Mentor Directory <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

        {/* Left: Hero content */}
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 border border-indigo-100/50 mb-6">
            <Users className="h-3.5 w-3.5" /> Mentor Network
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl leading-tight">
            Share Your Journey. <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Become a GradScope Mentor.
            </span>
          </h1>
          <p className="mt-5 text-sm text-gray-600 leading-relaxed">
            You worked hard to get where you are. Help the next generation of students navigate the same journey with clarity, real insights, and peer-to-peer support.
          </p>

          <div className="mt-8 space-y-4">
            {[
              {
                icon: GraduationCap,
                title: 'Share Academic Insights',
                desc: 'Guide students through applications, coursework, and scholarships at your university.'
              },
              {
                icon: Globe,
                title: 'Demystify Student Life Abroad',
                desc: 'Help students understand visas, housing, internships, and daily life in a new country.'
              },
              {
                icon: Users,
                title: 'Build Your Network',
                desc: 'Connect with thousands of ambitious students and grow your professional presence.'
              }
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
                  <item.icon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900">{item.title}</h4>
                  <p className="text-xs text-gray-500 mt-0.5 leading-normal">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-5 rounded-2xl border border-gray-150 bg-gray-50/40">
            <p className="text-xs font-bold text-gray-800 mb-2">Who should apply?</p>
            <ul className="space-y-1.5 text-xs text-gray-600">
              <li className="flex gap-2"><CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />Currently enrolled in an overseas graduate program</li>
              <li className="flex gap-2"><CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />Have a verified LinkedIn profile</li>
              <li className="flex gap-2"><CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />Willing to spend 1–2 hours/month helping students</li>
            </ul>
          </div>
        </div>

        {/* Right: Application Form */}
        <motion.div
          className="lg:col-span-7"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="rounded-3xl border border-gray-150 p-6 sm:p-8 bg-white shadow-xl shadow-slate-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Mentor Application Form</h2>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Name + Country (2 col) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Rahul Sharma"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                    Country *
                  </label>
                  <select
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white transition-colors"
                  >
                    <option value="">Select country</option>
                    {COUNTRIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* University */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                  University / Institution *
                </label>
                <input
                  type="text"
                  name="university"
                  value={form.university}
                  onChange={handleChange}
                  placeholder="e.g. New York University"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>

              {/* Program */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Program / Course *
                </label>
                <input
                  type="text"
                  name="program"
                  value={form.program}
                  onChange={handleChange}
                  placeholder="e.g. MS Data Science"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>

              {/* LinkedIn */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                  LinkedIn Profile URL *
                </label>
                <div className="relative">
                  <input
                    type="url"
                    name="linkedin"
                    value={form.linkedin}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/yourprofile"
                    required
                    className="w-full rounded-xl border border-gray-200 pl-11 pr-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
                  />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Why do you want to be a mentor? *
                </label>
                <textarea
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Tell us about your journey, what you wish you had known, and how you can help prospective students..."
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  {form.reason.length} / 50 characters minimum
                </p>
              </div>

              {/* Error state */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs font-medium"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting Application...
                  </>
                ) : (
                  <>
                    Submit Application
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                By submitting, you agree to allow GradScope to display your profile and university information publicly if approved.
              </p>
            </form>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
