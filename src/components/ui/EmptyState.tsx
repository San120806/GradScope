import Link from 'next/link';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  ctaHref,
  onCtaClick,
  className = ''
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl border border-dashed border-gray-200 bg-gray-50/20 ${className}`}>
      <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-gray-100 text-gray-400 mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-bold text-gray-800 mb-1">{title}</h3>
      <p className="text-xs text-gray-500 max-w-xs leading-relaxed">{description}</p>
      {ctaLabel && (
        ctaHref ? (
          <Link
            href={ctaHref}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            {ctaLabel} →
          </Link>
        ) : (
          <button
            onClick={onCtaClick}
            className="mt-4 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            {ctaLabel} →
          </button>
        )
      )}
    </div>
  );
}

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ message = 'Something went wrong.', onRetry, className = '' }: ErrorStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl border border-red-100 bg-red-50/20 ${className}`}>
      <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-red-100 text-red-400 mb-4 text-xl font-bold">
        !
      </div>
      <h3 className="text-sm font-bold text-red-700 mb-1">Failed to load</h3>
      <p className="text-xs text-red-500 max-w-xs leading-relaxed">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 text-xs font-semibold text-red-600 hover:text-red-700 underline transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
