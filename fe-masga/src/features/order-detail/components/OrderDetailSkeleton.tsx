'use client';

import React from 'react';

export const OrderDetailSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Top Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-4 w-40 bg-slate-200 rounded-lg" />
        <div className="h-8 w-28 bg-slate-200 rounded-xl" />
      </div>

      {/* Main Order Card Skeleton */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col md:flex-row justify-between gap-4">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-slate-200 rounded" />
          <div className="h-7 w-56 bg-slate-200 rounded-lg" />
          <div className="h-4 w-48 bg-slate-100 rounded" />
        </div>
        <div className="h-10 w-36 bg-slate-200 rounded-2xl" />
      </div>

      {/* Stepper Skeleton */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
        <div className="h-4 w-48 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex md:flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-slate-200" />
              <div className="h-3 w-20 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Body Columns Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
            <div className="h-5 w-40 bg-slate-200 rounded" />
            <div className="divide-y divide-slate-100">
              {[1, 2].map((i) => (
                <div key={i} className="py-4 flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-200 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-48 bg-slate-200 rounded" />
                    <div className="h-3 w-32 bg-slate-100 rounded" />
                  </div>
                  <div className="h-5 w-24 bg-slate-200 rounded" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-3">
            <div className="h-5 w-48 bg-slate-200 rounded" />
            <div className="h-16 w-full bg-slate-100 rounded-2xl" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4">
            <div className="h-5 w-36 bg-slate-200 rounded" />
            <div className="space-y-2">
              <div className="h-3 w-full bg-slate-100 rounded" />
              <div className="h-3 w-full bg-slate-100 rounded" />
              <div className="h-3 w-2/3 bg-slate-100 rounded" />
            </div>
            <div className="h-10 w-full bg-slate-200 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
};
