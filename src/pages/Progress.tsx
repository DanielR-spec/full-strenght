import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Trophy, Flame, CalendarDays, TrendingUp } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiClient, getApiUrl } from '../api/client';
import {
  estimatedOneRepMaxKg,
  personalRecords,
  toLoggedEntries,
  weeklyFrequency,
  weeklyVolume,
} from '../domain/analytics';

const tooltipStyle = { background: '#18181b', border: '1px solid #27272a', borderRadius: 12, fontSize: 12 };

const Stat: React.FC<{ icon: React.ReactNode; label: string; value: string; sub?: string }> = ({ icon, label, value, sub }) => (
  <div className="rounded-2xl border border-zinc-900 bg-zinc-900/40 p-3">
    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">{icon}{label}</div>
    <div className="mt-1 text-xl font-extrabold font-heading text-zinc-100">{value}</div>
    {sub && <div className="text-[10px] text-zinc-500">{sub}</div>}
  </div>
);

export const Progress: React.FC = () => {
  const enabled = !!getApiUrl();
  const [selected, setSelected] = useState('');

  const workouts = useQuery({ queryKey: ['workouts'], queryFn: apiClient.getWorkouts, enabled });
  const suggestions = useQuery({ queryKey: ['exerciseSuggestions'], queryFn: apiClient.getExerciseSuggestions, enabled });

  const names = useMemo(
    () => [...new Set((suggestions.data ?? []).map(s => s.name))].sort((a, b) => a.localeCompare(b)),
    [suggestions.data]
  );
  const exercise = selected || names[0] || '';

  const history = useQuery({
    queryKey: ['exerciseHistory', exercise],
    queryFn: () => apiClient.getExerciseHistory(exercise),
    enabled: enabled && !!exercise,
  });

  const entries = useMemo(() => toLoggedEntries(history.data ?? []), [history.data]);
  const records = useMemo(() => personalRecords(entries), [entries]);
  const strength = useMemo(
    () => [...entries]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(e => ({ date: e.date.slice(5, 10), e1rm: Math.round(estimatedOneRepMaxKg(e) * 10) / 10 }))
      .filter(p => p.e1rm > 0),
    [entries]
  );
  const volume = useMemo(
    () => weeklyVolume(entries).map(v => ({ week: v.week.slice(5), volume: Math.round(v.volumeKg) })),
    [entries]
  );
  const frequency = useMemo(
    () => weeklyFrequency((workouts.data ?? []).map(w => w.date)).slice(-12).map(f => ({ week: f.week.slice(5), sessions: f.sessions })),
    [workouts.data]
  );

  if (!enabled) {
    return <p className="py-12 text-center text-sm text-zinc-400">Connect your data source to see progress.</p>;
  }
  if (workouts.isLoading || suggestions.isLoading) {
    return <p className="py-12 text-center text-sm text-zinc-500" role="status">Loading your progress…</p>;
  }
  if (workouts.isError || suggestions.isError) {
    return <p className="py-12 text-center text-sm text-rose-400" role="alert">Could not load progress data. Try again later.</p>;
  }
  if (!names.length) {
    return (
      <div className="py-12 text-center space-y-2">
        <p className="text-sm text-zinc-400">No training data yet.</p>
        <Link to="/workouts/new" className="text-sm font-semibold text-emerald-500">Log your first workout</Link>
      </div>
    );
  }

  const sessionsThisWeek = frequency.length ? frequency[frequency.length - 1].sessions : 0;

  return (
    <div className="space-y-6 pb-6">
      <div>
        <h1 className="text-2xl font-extrabold font-heading tracking-tight text-zinc-100">Progress</h1>
        <p className="text-xs text-zinc-500 mt-0.5">Strength, volume and consistency</p>
      </div>

      <div>
        <label htmlFor="progress-exercise" className="sr-only">Exercise</label>
        <select
          id="progress-exercise"
          value={exercise}
          onChange={e => setSelected(e.target.value)}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-3 text-sm text-zinc-100"
        >
          {names.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat icon={<Trophy className="h-3 w-3" />} label="Heaviest" value={records.heaviest ? `${Math.round(records.heaviest.weightKg * 10) / 10} kg` : '—'} sub={records.heaviest?.date} />
        <Stat icon={<TrendingUp className="h-3 w-3" />} label="Best est. 1RM" value={records.bestOneRepMax ? `${Math.round(records.bestOneRepMax.estimatedOneRepMaxKg)} kg` : '—'} sub={records.bestOneRepMax?.date} />
        <Stat icon={<Flame className="h-3 w-3" />} label="Best volume" value={records.bestVolume ? `${Math.round(records.bestVolume.volumeKg).toLocaleString()} kg` : '—'} sub={records.bestVolume?.date} />
        <Stat icon={<CalendarDays className="h-3 w-3" />} label="This week" value={`${sessionsThisWeek} session${sessionsThisWeek === 1 ? '' : 's'}`} />
      </div>

      {history.isLoading ? (
        <p className="text-center text-sm text-zinc-500" role="status">Loading {exercise}…</p>
      ) : (
        <>
          <section aria-label="Estimated one-rep max over time">
            <h2 className="mb-2 text-sm font-bold text-zinc-300">Strength (est. 1RM, kg)</h2>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={strength}>
                  <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={10} />
                  <YAxis stroke="#71717a" fontSize={10} width={36} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="e1rm" stroke="#10b981" fill="#10b98133" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section aria-label="Weekly training volume">
            <h2 className="mb-2 text-sm font-bold text-zinc-300">Weekly volume (kg)</h2>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={volume}>
                  <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="week" stroke="#71717a" fontSize={10} />
                  <YAxis stroke="#71717a" fontSize={10} width={44} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="volume" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}

      <section aria-label="Training frequency">
        <h2 className="mb-2 text-sm font-bold text-zinc-300">Training frequency (last 12 weeks)</h2>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={frequency}>
              <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="week" stroke="#71717a" fontSize={10} />
              <YAxis stroke="#71717a" fontSize={10} width={24} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="sessions" fill="#34d399" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
