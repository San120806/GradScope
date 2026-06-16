'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/session';
import { useState, useRef, useEffect } from 'react';
import {
  Menu, X, GraduationCap, LayoutDashboard, LogOut,
  Map, BookOpen, Users, Bookmark, ClipboardList, ShieldCheck, ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => {
    if (path === '/' && pathname !== '/') return false;
    return pathname.startsWith(path);
  };

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Features', href: '/#features' },
    { name: 'Mentors', href: '/mentors' },
    { name: 'Universities', href: '/universities' },
    { name: 'Pricing', href: '/pricing' },
    { name: 'Become a Mentor', href: '/mentor-application' },
  ];

  const ADMIN_EMAIL = 'admin@gmail.com';
  const isAdmin = user?.email === ADMIN_EMAIL;

  const accountLinks = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, desc: 'Overview & analytics', adminOnly: false },
    { name: 'My Roadmaps', href: '/roadmaps', icon: Map, desc: 'Career learning plans', adminOnly: false },
    { name: 'Assessments', href: '/assessment', icon: ClipboardList, desc: 'Career compatibility tests', adminOnly: false },
    { name: 'Saved Universities', href: '/universities', icon: Bookmark, desc: 'Bookmarked institutions', adminOnly: false },
    { name: 'Mentor Requests', href: '/mentors', icon: Users, desc: 'Connection requests sent', adminOnly: false },
    { name: 'Admin Panel', href: '/admin/mentor-applications', icon: ShieldCheck, desc: 'Manage mentors & apps', adminOnly: true },
  ].filter(link => !link.adminOnly || isAdmin);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-md shadow-indigo-100">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-gray-900 font-sans">
            Grad<span className="text-indigo-600">Scope</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-indigo-600 ${
                isActive(link.href) ? 'text-indigo-600 font-semibold' : 'text-gray-600'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA / Profile */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="relative" ref={profileRef}>
              {/* Avatar button */}
              <button
                onClick={() => setProfileOpen(v => !v)}
                className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm group"
              >
                {/* Avatar circle */}
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden lg:block">
                  <div className="text-xs font-bold text-gray-900 leading-tight">{user.name}</div>
                  <div className="text-[10px] text-gray-400 leading-tight truncate max-w-[100px]">{user.email}</div>
                </div>
                <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown panel */}
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-gray-150 bg-white shadow-2xl shadow-gray-200/60 overflow-hidden z-50"
                  >
                    {/* User info header */}
                    <div className="px-4 py-4 border-b border-gray-100 bg-gradient-to-br from-indigo-50/60 to-violet-50/40">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-extrabold text-lg shadow-md shrink-0">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-gray-900">{user.name}</div>
                          <div className="text-xs text-gray-500">{user.email}</div>
                          <div className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                            isAdmin
                              ? 'bg-amber-50 border-amber-100 text-amber-700'
                              : 'bg-indigo-50 border-indigo-100 text-indigo-600'
                          }`}>
                            {isAdmin ? '⚡ Admin Account' : '● Student Account'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Activity links */}
                    <div className="px-2 py-2">
                      <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">Account Activity</p>
                      {accountLinks.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors group"
                        >
                          <div className="h-8 w-8 rounded-lg bg-indigo-50 group-hover:bg-indigo-100 flex items-center justify-center shrink-0 transition-colors">
                            <item.icon className="h-4 w-4 text-indigo-600" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-800 group-hover:text-indigo-700 transition-colors leading-tight">
                              {item.name}
                            </div>
                            <div className="text-[10px] text-gray-400 leading-tight">{item.desc}</div>
                          </div>
                        </Link>
                      ))}
                    </div>

                    {/* Sign out */}
                    <div className="px-3 py-2 border-t border-gray-100">
                      <button
                        onClick={() => { setProfileOpen(false); logout(); }}
                        className="flex w-full items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2.5 text-sm font-semibold text-gray-700 border border-gray-200 rounded-full hover:bg-gray-50 hover:border-gray-300 transition-all"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 transition-all shadow-md hover:shadow-indigo-100 duration-200"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 md:hidden text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-gray-100 bg-white px-6 py-4 overflow-hidden"
          >
            <nav className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-base font-medium py-1 transition-colors hover:text-indigo-600 ${
                    isActive(link.href) ? 'text-indigo-600 font-semibold' : 'text-gray-600'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <hr className="my-2 border-gray-100" />

              {user ? (
                <div className="flex flex-col gap-2">
                  {/* User info */}
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100/50">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-base shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-gray-900">{user.name}</div>
                      <div className="text-xs text-gray-500">{user.email}</div>
                    </div>
                  </div>

                  {/* Mobile activity links */}
                  {accountLinks.slice(0, 4).map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 border border-gray-100 transition-colors"
                    >
                      <item.icon className="h-4 w-4 text-indigo-600" />
                      <span className="text-sm font-semibold text-gray-700">{item.name}</span>
                    </Link>
                  ))}

                  <button
                    onClick={() => { setMobileMenuOpen(false); logout(); }}
                    className="flex items-center justify-center gap-1.5 w-full py-2.5 text-sm font-medium text-red-600 bg-red-50 rounded-full hover:bg-red-100 transition-all mt-1"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center w-full py-3 text-sm font-semibold text-gray-700 border border-gray-200 rounded-full hover:bg-gray-50 transition-all"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center w-full py-3 text-sm font-semibold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 transition-all shadow-md"
                  >
                    Sign Up Free
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
