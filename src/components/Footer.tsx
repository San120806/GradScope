import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-12 md:flex md:items-center md:justify-between lg:px-8">
        <div className="flex justify-center space-x-6 md:order-2">
          <Link href="/#features" className="text-sm text-gray-500 hover:text-indigo-600 transition-colors">
            Features
          </Link>
          <Link href="/mentors" className="text-sm text-gray-500 hover:text-indigo-600 transition-colors">
            Mentors
          </Link>
          <Link href="/universities" className="text-sm text-gray-500 hover:text-indigo-600 transition-colors">
            Universities
          </Link>
        </div>
        <div className="mt-8 md:order-1 md:mt-0 flex flex-col md:flex-row items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center h-7 w-7 bg-indigo-600 rounded-lg shadow-sm">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-sm tracking-tight text-gray-950 font-sans">
              GradScope
            </span>
          </div>
          <p className="text-center text-xs leading-5 text-gray-500">
            &copy; {new Date().getFullYear()} GradScope Inc. All rights reserved. Empowering future leaders.
          </p>
        </div>
      </div>
    </footer>
  );
}
