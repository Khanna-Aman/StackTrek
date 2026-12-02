import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { Download, Upload, Trash2 } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  PageSub,
  Card,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { useProgress } from '@/state/ProgressContext';
import { CHALLENGES } from '@/engine/challenges';
import { TUTORIAL_TRACKS } from '@/data/tutorials';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 0.9rem;
  margin-bottom: 1rem;
`;

const BarTrack = styled.div`
  height: 8px;
  border-radius: 999px;
  background-color: ${({ theme }) => theme.colors.elevated};
  overflow: hidden;
`;

const BarFill = styled.div<{ $pct: number }>`
  height: 100%;
  width: ${({ $pct }) => Math.min(100, Math.max(0, $pct))}%;
  background-color: ${({ theme }) => theme.colors.emerald};
`;

export const ProgressPage: React.FC = () => {
  const {
    progress,
    level,
    levelProgressPct,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  } = useProgress();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stacktrek-progress-v2.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Exported progress JSON.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importProgressJson(String(reader.result ?? ''));
      setStatusMsg(res.ok ? 'Imported progress JSON cleanly.' : res.error ?? 'Import failed.');
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      <PageHeader>
        <div>
          <Eyebrow>Zero-Backend Local Telemetry</Eyebrow>
          <PageTitle>Mastery &amp; Progress Ledger</PageTitle>
          <PageSub>
            All progress is persisted locally in your browser&apos;s <code>localStorage</code>.
            Export or restore your state as portable JSON anytime.
          </PageSub>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button $size="sm" onClick={handleExport}>
            <Download size={14} /> Export JSON
          </Button>
          <Button $size="sm" $variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload size={14} /> Import JSON
          </Button>
          <Button
            $size="sm"
            $variant="danger"
            onClick={() => {
              resetProgress();
              setStatusMsg('Local progress reset.');
            }}
          >
            <Trash2 size={14} /> Reset
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            aria-label="Import progress JSON file"
          />
        </div>
      </PageHeader>

      {statusMsg && (
        <div style={{ marginBottom: '1rem' }}>
          <MonoTag $tone="accent">{statusMsg}</MonoTag>
        </div>
      )}

      <Grid>
        <Card>
          <Eyebrow>Level &amp; Streak</Eyebrow>
          <strong style={{ fontSize: '1.5rem', fontFamily: 'JetBrains Mono, monospace' }}>
            Level {level} · {progress.xp} XP
          </strong>
          <BarTrack>
            <BarFill $pct={levelProgressPct} />
          </BarTrack>
          <MonoTag>{levelProgressPct}% to Level {level + 1} · Streak: {progress.streakDays}d</MonoTag>
        </Card>

        <Card>
          <Eyebrow>Structures &amp; Retrieval Explored</Eyebrow>
          <strong style={{ fontSize: '1.5rem', fontFamily: 'JetBrains Mono, monospace' }}>
            {progress.visitedStructures.length} / 8 DS · {progress.visitedRetrieval.length} / 4 AI
          </strong>
          <MonoTag $tone="accent">
            DS: {progress.visitedStructures.join(', ') || 'none yet'}
          </MonoTag>
          <MonoTag $tone="emerald">
            AI: {progress.visitedRetrieval.join(', ') || 'none yet'}
          </MonoTag>
        </Card>

        <Card>
          <Eyebrow>Tutorials &amp; Challenges</Eyebrow>
          <strong style={{ fontSize: '1.5rem', fontFamily: 'JetBrains Mono, monospace' }}>
            {progress.completedTutorials.length}/{TUTORIAL_TRACKS.length} Tut ·{' '}
            {Object.keys(progress.solvedChallenges).length}/{CHALLENGES.length} JS
          </strong>
          <MonoTag $tone="emerald">Stored under stacktrek_progress_v2</MonoTag>
        </Card>
      </Grid>

      <Card>
        <h2 style={{ fontSize: '1.05rem' }}>Solved Challenges</h2>
        {Object.keys(progress.solvedChallenges).length === 0 ? (
          <p style={{ fontSize: '0.86rem', opacity: 0.75 }}>
            No challenges solved yet. Visit /challenges to run your first Web-Worker test suite.
          </p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {Object.entries(progress.solvedChallenges).map(([id, rec]) => (
              <MonoTag key={id} $tone="emerald">
                {id} ({rec.bestMs}ms)
              </MonoTag>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
