import { lazy, Suspense } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';

// Import Pages
import { Dashboard } from './pages/Dashboard';
const Progress = lazy(() => import('./pages/Progress').then(m => ({ default: m.Progress })));
const WorkoutDetail = lazy(() => import('./pages/WorkoutDetail').then(m => ({ default: m.WorkoutDetail })));
const WorkoutForm = lazy(() => import('./pages/WorkoutForm').then(m => ({ default: m.WorkoutForm })));
const ExerciseSearch = lazy(() => import('./pages/ExerciseSearch').then(m => ({ default: m.ExerciseSearch })));
const ExerciseDetail = lazy(() => import('./pages/ExerciseDetail').then(m => ({ default: m.ExerciseDetail })));

// Initialize TanStack Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Layout>
          <Suspense fallback={<p className="py-12 text-center text-sm text-zinc-500" role="status">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/workouts/new" element={<WorkoutForm />} />
            <Route path="/workouts/:id" element={<WorkoutDetail />} />
            <Route path="/workouts/:id/edit" element={<WorkoutForm />} />
            <Route path="/exercises" element={<ExerciseSearch />} />
            <Route path="/exercises/:name" element={<ExerciseDetail />} />
            <Route path="/progress" element={<Progress />} />
          </Routes>
          </Suspense>
        </Layout>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
