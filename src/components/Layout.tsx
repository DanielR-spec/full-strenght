import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Dumbbell, Search, Database, TrendingUp, Plus } from 'lucide-react';
import { getApiUrl } from '../api/client';

interface LayoutProps {
  children: React.ReactNode;
}

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-w-16 flex-col items-center justify-center gap-1 rounded-xl px-3 py-2 transition-colors ${
    isActive ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
  }`;

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const isConnectedToSheets = !!getApiUrl();

  return (
    <div className="flex-1 bg-zinc-950 flex flex-col min-h-screen text-zinc-100 font-sans">
      {/* Header Container */}
      <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900 px-4 py-3 shrink-0">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-baseline gap-2 font-heading font-extrabold text-2xl leading-none tracking-wide text-zinc-100 select-none">
            <span>FULL STRENGTH</span>
            <span aria-hidden className="h-2 w-2 rounded-full bg-signal" />
          </Link>

          {!isConnectedToSheets && (
            <div role="alert" className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-rose-500/10 border-rose-500/30 text-rose-400">
              <Database className="h-3 w-3" />
              <span>API Unconfigured</span>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-md mx-auto w-full px-4 pt-6 pb-28 overflow-y-auto">
        {children}
      </main>

      <nav aria-label="Primary" className="fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/90 backdrop-blur-md border-t border-zinc-900 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shrink-0">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <NavLink to="/" end className={tabClass}>
            <Dumbbell className="h-5 w-5" />
            <span className="text-xs font-semibold tracking-wide">Workouts</span>
          </NavLink>

          <NavLink
            to="/workouts/new"
            aria-label="Log workout"
            className="flex h-12 w-16 items-center justify-center rounded-2xl bg-emerald-500 text-zinc-950 transition-colors hover:bg-emerald-400 active:bg-emerald-600"
          >
            <Plus className="h-6 w-6 stroke-[2.5]" />
          </NavLink>

          <NavLink to="/progress" className={tabClass}>
            <TrendingUp className="h-5 w-5" />
            <span className="text-xs font-semibold tracking-wide">Progress</span>
          </NavLink>

          <NavLink to="/exercises" className={tabClass}>
            <Search className="h-5 w-5" />
            <span className="text-xs font-semibold tracking-wide">Library</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
};
