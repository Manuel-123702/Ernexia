'use client';

import { Sparkles } from 'lucide-react';

export function LoadingRadar({ label = 'Broadcasting signal...' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center p-8 text-center">
      {/* Concentric radar rings with pulse & aurora animation */}
      <div className="relative flex h-28 w-28 items-center justify-center">
        <span className="absolute h-full w-full animate-ping rounded-full bg-[var(--nova-cyan)]/25 duration-1000" />
        <span className="absolute h-20 w-20 animate-pulse rounded-full border border-[var(--nova-cyan)]/50 bg-gradient-to-tr from-[var(--nova-cyan)]/20 to-[var(--nova-plasma)]/20" />
        <span className="absolute h-14 w-14 animate-spin-slow rounded-full border-2 border-transparent border-t-[var(--nova-solar)] border-r-[var(--nova-cyan)]" />
        <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[var(--nova-panel)] to-[var(--nova-panel-solid)] shadow-xl shadow-[var(--nova-cyan)]/40 ring-1 ring-[var(--nova-cyan)]/50">
          <Sparkles className="h-5 w-5 animate-pulse text-[var(--nova-solar)]" />
        </div>
      </div>
      <p className="mt-6 font-display text-base font-bold tracking-wide bg-gradient-to-r from-[var(--nova-cyan)] via-[var(--nova-plasma)] to-[var(--nova-solar)] bg-clip-text text-transparent">
        {label}
      </p>
      <div className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-[var(--nova-line)] shadow-inner">
        <div className="h-full w-full animate-marquee bg-gradient-to-r from-[var(--nova-cyan)] via-[var(--nova-plasma)] to-[var(--nova-solar)]" />
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="panel flex h-full min-h-[18rem] animate-pulse flex-col overflow-hidden rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4">
      {/* Header image placeholder */}
      <div className="relative h-36 w-full rounded-xl bg-gradient-to-br from-[var(--nova-line)] via-[var(--nova-panel)] to-[var(--nova-line-strong)]">
        <div className="absolute left-3 top-3 h-5 w-20 rounded-full bg-white/20" />
        <div className="absolute bottom-3 left-3 h-10 w-10 rounded-xl bg-white/30" />
      </div>
      {/* Title & subtitle */}
      <div className="mt-4 space-y-2">
        <div className="h-5 w-3/4 rounded-md bg-[var(--nova-line-strong)]" />
        <div className="h-3 w-1/2 rounded-md bg-[var(--nova-line)]" />
      </div>
      {/* Description lines */}
      <div className="mt-4 space-y-1.5">
        <div className="h-3 w-full rounded bg-[var(--nova-line)]" />
        <div className="h-3 w-5/6 rounded bg-[var(--nova-line)]" />
      </div>
      {/* Footer chips */}
      <div className="mt-auto flex items-center justify-between pt-4">
        <div className="h-4 w-24 rounded-full bg-[var(--nova-line)]" />
        <div className="h-8 w-8 rounded-full bg-[var(--nova-line-strong)]" />
      </div>
    </div>
  );
}

export function DirectorySkeleton() {
  return (
    <div className="nova-container animate-pulse py-8">
      {/* Search & Filter Bar skeleton */}
      <div className="mb-8 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="h-11 flex-1 rounded-xl bg-[var(--nova-line-strong)]" />
          <div className="flex gap-2">
            <div className="h-11 w-32 rounded-xl bg-[var(--nova-line)]" />
            <div className="h-11 w-32 rounded-xl bg-[var(--nova-line)]" />
          </div>
        </div>
      </div>
      {/* Cards Grid skeleton */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function CategoriesSkeleton() {
  return (
    <div className="nova-container animate-pulse py-8">
      <div className="mb-6 h-8 w-64 rounded-xl bg-[var(--nova-line-strong)]" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="h-44 rounded-2xl border border-[var(--nova-line)] bg-gradient-to-br from-[var(--nova-panel-2)] to-[var(--nova-panel)] p-5"
          >
            <div className="flex justify-between">
              <div className="h-10 w-10 rounded-xl bg-[var(--nova-line-strong)]" />
              <div className="h-5 w-16 rounded-full bg-[var(--nova-line)]" />
            </div>
            <div className="mt-8 space-y-2">
              <div className="h-6 w-1/2 rounded bg-[var(--nova-line-strong)]" />
              <div className="h-3 w-3/4 rounded bg-[var(--nova-line)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="animate-pulse pb-12">
      {/* Hero Banner skeleton */}
      <div className="h-64 w-full bg-gradient-to-b from-[var(--nova-panel)] to-[var(--nova-bg-2)] p-6 sm:p-10">
        <div className="nova-container flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="h-20 w-20 rounded-2xl bg-[var(--nova-line-strong)]" />
          <div className="space-y-3">
            <div className="h-8 w-64 rounded-lg bg-[var(--nova-line-strong)]" />
            <div className="h-4 w-40 rounded bg-[var(--nova-line)]" />
          </div>
        </div>
      </div>
      {/* Offerings Grid skeleton */}
      <div className="nova-container mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-48 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4"
          >
            <div className="h-20 rounded-xl bg-[var(--nova-line)]" />
            <div className="mt-4 h-4 w-3/4 rounded bg-[var(--nova-line-strong)]" />
            <div className="mt-2 h-3 w-1/2 rounded bg-[var(--nova-line)]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="nova-container animate-pulse py-8">
      {/* Top HUD Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4"
          >
            <div className="flex justify-between">
              <div className="h-4 w-20 rounded bg-[var(--nova-line)]" />
              <div className="h-6 w-6 rounded-lg bg-[var(--nova-cyan)]/20" />
            </div>
            <div className="mt-4 h-8 w-16 rounded bg-[var(--nova-line-strong)]" />
          </div>
        ))}
      </div>
      {/* Main panel */}
      <div className="mt-6 h-96 rounded-2xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-6">
        <div className="h-6 w-48 rounded bg-[var(--nova-line-strong)]" />
        <div className="mt-6 h-64 rounded-xl bg-[var(--nova-line)]/40" />
      </div>
    </div>
  );
}
