'use client';

import React from 'react';

export const OrderHistorySkeleton: React.FC = () => {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xs p-5 sm:p-6 space-y-4 animate-pulse"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#F1F5F9]">
            <div className="flex items-center gap-3">
              <div className="h-6 w-32 bg-slate-200 rounded-lg" />
              <div className="h-4 w-24 bg-slate-100 rounded-md" />
            </div>
            <div className="h-6 w-24 bg-slate-200 rounded-full" />
          </div>

          {/* Item Row */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-xl" />
              <div className="space-y-1.5">
                <div className="h-4 w-48 bg-slate-200 rounded-md" />
                <div className="h-3 w-32 bg-slate-100 rounded-md" />
              </div>
            </div>
            <div className="h-4 w-20 bg-slate-200 rounded-md" />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
            <div className="h-5 w-28 bg-slate-200 rounded-md" />
            <div className="h-9 w-32 bg-slate-200 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
};

