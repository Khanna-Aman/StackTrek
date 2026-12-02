import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const PROGRESS_KEY = 'stacktrek_progress_v2';

export interface ChallengeRecord {
  bestMs: number;
  solvedAt: string;
}

export interface ProgressState {
  version: 2;
  xp: number;
  visitedStructures: string[];
  visitedRetrieval: string[];
  completedTutorials: string[];
  solvedChallenges: Record<string, ChallengeRecord>;
  gameBestScores: {
    towerOfHanoi?: { minMoves: number; disks: number };
    hiddenArray?: { minProbes: number; size: number };
    sortingRace?: { wins: number; races: number };
    treeBuilder?: { bestStreak: number; accuracy: number };
  };
  streakDays: number;
  lastActiveDate: string | null;
}

const DEFAULT_PROGRESS: ProgressState = {
  version: 2,
  xp: 0,
  visitedStructures: [],
  visitedRetrieval: [],
  completedTutorials: [],
  solvedChallenges: {},
  gameBestScores: {},
  streakDays: 0,
  lastActiveDate: null,
};

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function updateStreak(prev: ProgressState): Pick<ProgressState, 'streakDays' | 'lastActiveDate'> {
  const today = todayISO();
  if (prev.lastActiveDate === today) {
    return { streakDays: Math.max(1, prev.streakDays), lastActiveDate: today };
  }
  if (!prev.lastActiveDate) {
    return { streakDays: 1, lastActiveDate: today };
  }
  const prevTime = new Date(prev.lastActiveDate).getTime();
  const currTime = new Date(today).getTime();
  const diffDays = Math.round((currTime - prevTime) / (1000 * 60 * 60 * 24));
  return {
    streakDays: diffDays === 1 ? prev.streakDays + 1 : 1,
    lastActiveDate: today,
  };
}

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (parsed.version !== 2) return DEFAULT_PROGRESS;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      visitedStructures: Array.isArray(parsed.visitedStructures) ? parsed.visitedStructures : [],
      visitedRetrieval: Array.isArray(parsed.visitedRetrieval) ? parsed.visitedRetrieval : [],
      completedTutorials: Array.isArray(parsed.completedTutorials) ? parsed.completedTutorials : [],
      solvedChallenges:
        parsed.solvedChallenges && typeof parsed.solvedChallenges === 'object'
          ? parsed.solvedChallenges
          : {},
      gameBestScores:
        parsed.gameBestScores && typeof parsed.gameBestScores === 'object'
          ? parsed.gameBestScores
          : {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

interface ProgressContextValue {
  progress: ProgressState;
  level: number;
  levelProgressPct: number;
  markStructureVisited: (id: string) => void;
  markRetrievalVisited: (id: string) => void;
  completeTutorial: (id: string) => void;
  recordChallengeSolved: (id: string, runtimeMs: number, xpReward: number) => void;
  recordGameResult: <K extends keyof ProgressState['gameBestScores']>(
    game: K,
    updater: (
      prev: ProgressState['gameBestScores'][K]
    ) => ProgressState['gameBestScores'][K],
    xpBonus?: number
  ) => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: boolean; error?: string };
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  const markStructureVisited = useCallback((id: string) => {
    setProgress(prev => {
      if (prev.visitedStructures.includes(id)) return prev;
      return {
        ...prev,
        ...updateStreak(prev),
        xp: prev.xp + 15,
        visitedStructures: [...prev.visitedStructures, id],
      };
    });
  }, []);

  const markRetrievalVisited = useCallback((id: string) => {
    setProgress(prev => {
      if (prev.visitedRetrieval.includes(id)) return prev;
      return {
        ...prev,
        ...updateStreak(prev),
        xp: prev.xp + 25,
        visitedRetrieval: [...prev.visitedRetrieval, id],
      };
    });
  }, []);

  const completeTutorial = useCallback((id: string) => {
    setProgress(prev => {
      if (prev.completedTutorials.includes(id)) return prev;
      return {
        ...prev,
        ...updateStreak(prev),
        xp: prev.xp + 50,
        completedTutorials: [...prev.completedTutorials, id],
      };
    });
  }, []);

  const recordChallengeSolved = useCallback((id: string, runtimeMs: number, xpReward: number) => {
    setProgress(prev => {
      const existing = prev.solvedChallenges[id];
      const isFirstSolve = !existing;
      const bestMs = existing ? Math.min(existing.bestMs, runtimeMs) : runtimeMs;
      return {
        ...prev,
        ...updateStreak(prev),
        xp: prev.xp + (isFirstSolve ? xpReward : 0),
        solvedChallenges: {
          ...prev.solvedChallenges,
          [id]: {
            bestMs,
            solvedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const recordGameResult = useCallback(
    <K extends keyof ProgressState['gameBestScores']>(
      game: K,
      updater: (
        prev: ProgressState['gameBestScores'][K]
      ) => ProgressState['gameBestScores'][K],
      xpBonus = 40
    ) => {
      setProgress(prev => ({
        ...prev,
        ...updateStreak(prev),
        xp: prev.xp + xpBonus,
        gameBestScores: {
          ...prev.gameBestScores,
          [game]: updater(prev.gameBestScores[game]),
        },
      }));
    },
    []
  );

  const exportProgressJson = useCallback(() => JSON.stringify(progress, null, 2), [progress]);

  const importProgressJson = useCallback((raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      if (parsed.version !== 2 || typeof parsed.xp !== 'number') {
        return { ok: false, error: 'Invalid StackTrek v2 progress schema.' };
      }
      setProgress({
        ...DEFAULT_PROGRESS,
        ...parsed,
        version: 2,
      });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Malformed JSON file.',
      };
    }
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  const level = Math.floor(progress.xp / 200) + 1;
  const levelProgressPct = Math.round(((progress.xp % 200) / 200) * 100);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        level,
        levelProgressPct,
        markStructureVisited,
        markRetrievalVisited,
        completeTutorial,
        recordChallengeSolved,
        recordGameResult,
        exportProgressJson,
        importProgressJson,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useProgress = (): ProgressContextValue => {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return ctx;
};
