/**
 * Reusable animated skeleton card for loading states.
 * Usage: <SkeletonCard lines={3} />
 */

interface SkeletonCardProps {
  lines?: number;
  className?: string;
}

export function SkeletonCard({ lines = 3, className = '' }: SkeletonCardProps) {
  return (
    <div className={`rounded-3xl border border-gray-100 bg-white p-6 space-y-4 ${className}`}>
      {/* Avatar + header */}
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-gray-100 animate-pulse shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 bg-gray-100 rounded-full w-2/3 animate-pulse" />
          <div className="h-2.5 bg-gray-100 rounded-full w-1/3 animate-pulse" />
        </div>
      </div>
      {/* Body lines */}
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-2.5 bg-gray-100 rounded-full animate-pulse"
          style={{ width: `${85 - i * 12}%` }}
        />
      ))}
      {/* Footer button */}
      <div className="h-8 bg-gray-100 rounded-full w-1/3 animate-pulse mt-2" />
    </div>
  );
}

export function SkeletonGrid({ count = 6, cols = 3 }: { count?: number; cols?: number }) {
  const gridClass = cols === 3
    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'
    : cols === 2
      ? 'grid grid-cols-1 md:grid-cols-2 gap-8'
      : 'grid grid-cols-1 gap-6';

  return (
    <div className={gridClass}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

/** Compact skeleton row for list items */
export function SkeletonRow({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 p-4 rounded-2xl border border-gray-100 ${className}`}>
      <div className="h-8 w-8 rounded-lg bg-gray-100 animate-pulse shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-gray-100 rounded-full w-1/2 animate-pulse" />
        <div className="h-2.5 bg-gray-100 rounded-full w-1/4 animate-pulse" />
      </div>
    </div>
  );
}

/** Dashboard section skeleton */
export function SkeletonDashboardCard({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-3xl border border-gray-100 bg-white p-6 space-y-5 ${className}`}>
      <div className="flex items-center gap-2 mb-2">
        <div className="h-8 w-8 rounded-lg bg-gray-100 animate-pulse" />
        <div className="h-3.5 bg-gray-100 rounded-full w-32 animate-pulse" />
      </div>
      <div className="h-12 bg-gray-50 rounded-2xl animate-pulse" />
      <div className="space-y-3">
        {[85, 65, 50].map((w, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-3 bg-gray-100 rounded-full animate-pulse" style={{ width: `${w}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
