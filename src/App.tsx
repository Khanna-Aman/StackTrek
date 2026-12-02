import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

const HomePage = lazy(() => import('@/pages/HomePage').then(m => ({ default: m.HomePage })));
const DataStructuresPage = lazy(() =>
  import('@/pages/DataStructuresPage').then(m => ({ default: m.DataStructuresPage }))
);
const RetrievalPage = lazy(() =>
  import('@/pages/RetrievalPage').then(m => ({ default: m.RetrievalPage }))
);
const AlgorithmsPage = lazy(() =>
  import('@/pages/AlgorithmsPage').then(m => ({ default: m.AlgorithmsPage }))
);
const BenchmarksPage = lazy(() =>
  import('@/pages/BenchmarksPage').then(m => ({ default: m.BenchmarksPage }))
);
const PracticePage = lazy(() =>
  import('@/pages/PracticePage').then(m => ({ default: m.PracticePage }))
);
const TutorialsPage = lazy(() =>
  import('@/pages/TutorialsPage').then(m => ({ default: m.TutorialsPage }))
);
const TutorialDetailPage = lazy(() =>
  import('@/pages/TutorialDetailPage').then(m => ({ default: m.TutorialDetailPage }))
);
const ChallengesPage = lazy(() =>
  import('@/pages/ChallengesPage').then(m => ({ default: m.ChallengesPage }))
);
const ChallengeDetailPage = lazy(() =>
  import('@/pages/ChallengeDetailPage').then(m => ({ default: m.ChallengeDetailPage }))
);
const GamesPage = lazy(() => import('@/pages/GamesPage').then(m => ({ default: m.GamesPage })));
const TowerOfHanoiGame = lazy(() =>
  import('@/pages/games/TowerOfHanoiGame').then(m => ({ default: m.TowerOfHanoiGame }))
);
const HiddenArrayGame = lazy(() =>
  import('@/pages/games/HiddenArrayGame').then(m => ({ default: m.HiddenArrayGame }))
);
const SortingRaceGame = lazy(() =>
  import('@/pages/games/SortingRaceGame').then(m => ({ default: m.SortingRaceGame }))
);
const TreeBuilderGame = lazy(() =>
  import('@/pages/games/TreeBuilderGame').then(m => ({ default: m.TreeBuilderGame }))
);
const CodeExamplesPage = lazy(() =>
  import('@/pages/CodeExamplesPage').then(m => ({ default: m.CodeExamplesPage }))
);
const ProgressPage = lazy(() =>
  import('@/pages/ProgressPage').then(m => ({ default: m.ProgressPage }))
);
const AboutPage = lazy(() => import('@/pages/AboutPage').then(m => ({ default: m.AboutPage })));
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then(m => ({ default: m.NotFoundPage }))
);

const LegacyDsTypeRedirect: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  return <Navigate to={`/structures/${type ?? 'array'}`} replace />;
};

export function App() {
  return (
    <ErrorBoundary>
      <Layout>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/structures" element={<DataStructuresPage />} />
            <Route path="/structures/:type" element={<DataStructuresPage />} />
            <Route path="/data-structures" element={<Navigate to="/structures" replace />} />
            <Route path="/data-structures/:type" element={<LegacyDsTypeRedirect />} />

            <Route path="/retrieval" element={<RetrievalPage />} />
            <Route path="/retrieval/:module" element={<RetrievalPage />} />

            <Route path="/algorithms" element={<AlgorithmsPage />} />
            <Route path="/algorithms/:category" element={<AlgorithmsPage />} />

            <Route path="/benchmarks" element={<BenchmarksPage />} />
            <Route path="/practice" element={<PracticePage />} />

            <Route path="/tutorials" element={<TutorialsPage />} />
            <Route path="/tutorials/:id" element={<TutorialDetailPage />} />

            <Route path="/challenges" element={<ChallengesPage />} />
            <Route path="/challenges/:challengeId" element={<ChallengeDetailPage />} />

            <Route path="/games" element={<GamesPage />} />
            <Route path="/games/tower-of-hanoi" element={<TowerOfHanoiGame />} />
            <Route path="/games/hidden-array" element={<HiddenArrayGame />} />
            <Route path="/games/sorting-race" element={<SortingRaceGame />} />
            <Route path="/games/tree-builder" element={<TreeBuilderGame />} />

            <Route path="/code-examples" element={<CodeExamplesPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/profile" element={<Navigate to="/progress" replace />} />
            <Route path="/leaderboard" element={<Navigate to="/benchmarks" replace />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </Layout>
    </ErrorBoundary>
  );
}

export default App;
