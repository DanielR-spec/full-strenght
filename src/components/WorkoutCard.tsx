import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Trophy } from 'lucide-react';
import type { WorkoutSummary } from '../types';
import { formatDate } from '../utils/date';

interface WorkoutCardProps {
  workout: WorkoutSummary;
}

export const WorkoutCard: React.FC<WorkoutCardProps> = ({ workout }) => {
  const { topLift, prCount = 0 } = workout;
  const exerciseLabel = `${workout.exerciseCount} ${workout.exerciseCount === 1 ? 'exercise' : 'exercises'}`;

  return (
    <Link 
      to={`/workouts/${workout.id}`}
      className="block bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-900 hover:border-zinc-800 rounded-2xl p-4 transition-colors duration-200 group active:bg-zinc-900/90"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="font-heading text-2xl font-bold uppercase leading-none tracking-wide text-zinc-100">
            {workout.name}
          </div>
          <div className="text-xs text-zinc-400">
            {formatDate(workout.date, { weekday: 'short', month: 'short', day: 'numeric' })} · {exerciseLabel}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {prCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-signal/15 px-2 py-1 text-xs font-bold text-signal">
              <Trophy className="h-3 w-3" aria-hidden />
              {prCount} PR{prCount === 1 ? '' : 's'}
            </span>
          )}
          <ChevronRight className="h-5 w-5 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-300" aria-hidden />
        </div>
      </div>

      {topLift && (
        <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-zinc-800 pt-3 text-xs">
          <span className="truncate text-zinc-400">Top lift · {topLift.name}</span>
          <span className="shrink-0 font-heading text-lg font-semibold leading-none text-zinc-100">
            {topLift.weight} <span className="text-xs font-sans font-medium text-zinc-400">{topLift.unit}</span>
          </span>
        </div>
      )}
    </Link>
  );
};
