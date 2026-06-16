'use client';
import { useState, useEffect } from 'react';
import { useSession } from '@/lib/session';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { GraduationCap, Mail, Lock, ArrowRight, Eye, EyeOff, Zap } from 'lucide-react';
import Link from 'next/link';
import { authenticateUserClient } from '@/lib/services/clientService';

const ADMIN_EMAIL = 'admin@gmail.com';

export default function LoginPage() {
  const { user, login } = useSession();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isAdminEmail = email.toLowerCase() === ADMIN_EMAIL;

  useEffect(() => {
    if (user) router.replace('/dashboard');
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError('Please enter your email.'); return; }
    if (!password.trim()) { setError('Please enter your password.'); return; }

    setLoading(true);
    setError('');
    try {
      const mode = isAdminEmail ? undefined : 'login';
      const userObj = await authenticateUserClient('', email, password, mode as any);
      login(userObj);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-md shadow-indigo-200">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-2xl tracking-tight text-gray-900">
            Grad<span className="text-indigo-600">Scope</span>
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-3xl border border-gray-150 bg-white p-8 shadow-2xl shadow-slate-100/60"
        >
          <div className="text-center mb-8">
            <h1 className="text-2xl font-extrabold text-gray-900">Welcome back</h1>
            <p className="text-sm text-gray-500 mt-1.5">
              Sign in to access your GradScope account
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">

            {/* Email */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  placeholder="e.g. rahul@example.com"
                  required
                  className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isAdminEmail ? 'text-amber-600' : 'text-gray-500'}`}>
                {isAdminEmail ? 'Admin Password' : 'Password'}
              </label>
              <div className="relative">
                <Lock className={`absolute left-3.5 top-3.5 h-4 w-4 ${isAdminEmail ? 'text-amber-400' : 'text-gray-400'}`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  placeholder={isAdminEmail ? 'Enter admin password' : 'Enter your password'}
                  required
                  className={`w-full rounded-xl border pl-10 pr-11 py-3 text-sm focus:outline-none focus:ring-1 transition-colors ${
                    isAdminEmail
                      ? 'border-amber-200 bg-amber-50/30 focus:border-amber-400 focus:ring-amber-400'
                      : 'border-gray-200 focus:border-indigo-500 focus:ring-indigo-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {isAdminEmail && (
                <p className="flex items-center gap-1 text-[10px] text-amber-600 mt-1.5 font-semibold">
                  <Zap className="h-3 w-3" /> Admin login detected
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs font-semibold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5"
              >
                {error}
              </motion.p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors mt-2"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Signing in...
                </span>
              ) : (
                <>Sign In <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center text-sm text-gray-500">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
              Sign up free →
            </Link>
          </div>
        </motion.div>

        <p className="text-center text-xs text-gray-400 mt-6">
          By signing in you agree to our Terms & Privacy Policy.
        </p>
      </div>
    </div>
  );
}
