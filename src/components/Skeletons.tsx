// Reusable skeleton shimmer components for loading states

const shimmer = "shimmer-bg rounded-lg";

export function SkeletonText({ w = 'w-full', h = 'h-4' }: { w?: string; h?: string }) {
  return <div className={`${shimmer} ${w} ${h} rounded-lg`} />;
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-3xl p-6 mb-5 shadow-xl overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <SkeletonText w="w-32" h="h-3" />
        <div className={`${shimmer} w-5 h-5 rounded`} />
      </div>
      <SkeletonText w="w-48" h="h-10" />
      <SkeletonText w="w-28" h="h-3" />
      <div className={`${shimmer} w-full h-12 rounded-2xl mt-5`} />
    </div>
  );
}

export function SkeletonGrantDetails() {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-5 mb-5">
      <div className="flex items-center gap-2 mb-4">
        <div className={`${shimmer} w-4 h-4 rounded`} />
        <SkeletonText w="w-40" h="h-4" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-slate-50 rounded-xl p-3 space-y-1.5">
            <SkeletonText w="w-16" h="h-2" />
            <SkeletonText w="w-20" h="h-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonActivityRow() {
  return (
    <div className="flex items-center gap-3 p-4 border-b border-slate-100 last:border-none">
      <div className={`${shimmer} w-9 h-9 rounded-full flex-shrink-0`} />
      <div className="flex-1 space-y-1.5">
        <SkeletonText w="w-36" h="h-3.5" />
        <SkeletonText w="w-20" h="h-2.5" />
      </div>
      <div className="space-y-1">
        <SkeletonText w="w-16" h="h-3" />
        <SkeletonText w="w-14" h="h-5" />
      </div>
    </div>
  );
}

export function SkeletonActivity() {
  return (
    <div className="bg-white/95 rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
      {[...Array(3)].map((_, i) => <SkeletonActivityRow key={i} />)}
    </div>
  );
}

export function SkeletonStatBar() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl p-4 shadow-sm">
          <div className={`${shimmer} w-8 h-8 rounded-lg mb-2`} />
          <SkeletonText w="w-12" h="h-7" />
          <SkeletonText w="w-16" h="h-2.5" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonAdminRow() {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm mb-3">
      <div className="flex items-start gap-4">
        <div className={`${shimmer} w-9 h-9 rounded-full flex-shrink-0`} />
        <div className="flex-1 space-y-2">
          <SkeletonText w="w-40" h="h-4" />
          <SkeletonText w="w-56" h="h-3" />
          <div className="grid grid-cols-4 gap-2 mt-2">
            {[...Array(4)].map((_, i) => <SkeletonText key={i} h="h-8" />)}
          </div>
        </div>
        <div className="space-y-2">
          <SkeletonText w="w-20" h="h-8" />
          <SkeletonText w="w-20" h="h-8" />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen px-4 py-6 md:py-8">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-5">
          <div className={`${shimmer} w-8 h-8 rounded-full`} />
          <div className={`${shimmer} w-36 h-12 rounded-2xl`} />
        </div>
        <div className="flex justify-end gap-2 mb-5">
          {[...Array(3)].map((_, i) => <div key={i} className={`${shimmer} w-9 h-9 rounded-full`} />)}
        </div>
        <div className="mb-6 space-y-1.5">
          <SkeletonText w="w-20" h="h-3.5" />
          <SkeletonText w="w-64" h="h-5" />
        </div>
        <SkeletonCard />
        <SkeletonGrantDetails />
        <div className="mb-5">
          <SkeletonText w="w-28" h="h-4" />
          <div className="grid grid-cols-3 gap-3 mt-3">
            {[...Array(3)].map((_, i) => <div key={i} className={`${shimmer} h-20 rounded-2xl`} />)}
          </div>
        </div>
        <div>
          <SkeletonText w="w-32" h="h-4" />
          <div className="mt-3">
            <SkeletonActivity />
          </div>
        </div>
      </div>
    </div>
  );
}
