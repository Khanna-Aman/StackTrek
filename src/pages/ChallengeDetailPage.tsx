import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, Play, RotateCcw, Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  WorkbenchGrid,
  Card,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import {
  CHALLENGES,
  WorkerExecutionResult,
  runChallengeInWorker,
} from '@/engine/challenges';
import { useProgress } from '@/state/ProgressContext';

const Editor = styled.textarea`
  width: 100%;
  min-height: 270px;
  padding: 0.9rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background-color: ${({ theme }) => theme.colors.codeBg};
  color: #e2e8f0;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.84rem;
  line-height: 1.55;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

const CaseBox = styled.div<{ $passed: boolean }>`
  padding: 0.55rem 0.75rem;
  border-radius: 6px;
  border-left: 3px solid
    ${({ $passed, theme }) => ($passed ? theme.colors.emerald : theme.colors.coral)};
  background-color: ${({ $passed, theme }) =>
    $passed ? theme.colors.emeraldSoft : theme.colors.coralSoft};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.77rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
`;

const HintBox = styled.div`
  padding: 0.65rem 0.85rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.amber};
  background-color: ${({ theme }) => theme.colors.amberSoft};
  font-size: 0.84rem;
`;

export const ChallengeDetailPage: React.FC = () => {
  const { challengeId } = useParams<{ challengeId: string }>();
  const navigate = useNavigate();
  const { progress, recordChallengeSolved } = useProgress();

  const spec = CHALLENGES.find(c => c.id === challengeId);
  const [code, setCode] = useState(spec?.starterCode ?? '');
  const [running, setRunning] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [output, setOutput] = useState<WorkerExecutionResult | null>(null);

  useEffect(() => {
    if (spec) {
      setCode(spec.starterCode);
      setOutput(null);
      setShowHint(false);
    }
  }, [spec]);

  if (!spec) {
    return (
      <Card>
        <PageTitle>Challenge Not Found</PageTitle>
        <div>
          <Button onClick={() => navigate('/challenges')}>
            <ArrowLeft size={14} /> Back to Challenges
          </Button>
        </div>
      </Card>
    );
  }

  const handleRun = async () => {
    setRunning(true);
    const res = await runChallengeInWorker(spec, code, 2000);
    setOutput(res);
    setRunning(false);
    if (res.allPassed) {
      recordChallengeSolved(spec.id, res.runtimeMs, spec.xpReward);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${code.slice(0, start)}  ${code.slice(end)}`;
      setCode(next);
      window.requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!running && code.trim()) {
        void handleRun();
      }
    }
  };

  const solvedRecord = progress.solvedChallenges[spec.id];

  return (
    <div>
      <PageHeader>
        <div>
          <Button
            $variant="ghost"
            $size="sm"
            onClick={() => navigate('/challenges')}
            style={{ marginBottom: '0.4rem' }}
          >
            <ArrowLeft size={14} /> All Challenges
          </Button>
          <Eyebrow>
            {spec.category} · {spec.difficulty} · +{spec.xpReward} XP
          </Eyebrow>
          <PageTitle>{spec.title}</PageTitle>
        </div>
        {solvedRecord && (
          <MonoTag $tone="emerald">Solved · Best {solvedRecord.bestMs}ms</MonoTag>
        )}
      </PageHeader>

      <WorkbenchGrid>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.9rem' }}>JavaScript Solution (`{spec.functionName}`)</strong>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <Button
                $size="sm"
                $variant="ghost"
                onClick={() => setCode(spec.referenceSolution)}
              >
                Load Reference
              </Button>
              <Button
                $size="sm"
                $variant="ghost"
                onClick={() => {
                  setCode(spec.starterCode);
                  setOutput(null);
                }}
              >
                <RotateCcw size={13} /> Reset
              </Button>
            </div>
          </div>

          <Editor
            value={code}
            onChange={e => setCode(e.target.value)}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            aria-label="Challenge code editor"
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <Button onClick={handleRun} disabled={running || !code.trim()}>
              <Play size={14} />
              {running ? 'Running in Worker...' : 'Run Tests in Sandbox'}
            </Button>
            <Button $variant="outline" onClick={() => setShowHint(h => !h)}>
              <Lightbulb size={14} />
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </Button>
            <MonoTag>Tab indent · ⌘↵ run</MonoTag>
          </div>

          {showHint && <HintBox>{spec.hints.join(' ')}</HintBox>}
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Card>
            <h2 style={{ fontSize: '1rem' }}>Problem Specification</h2>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>{spec.summary}</p>
            <ul style={{ paddingLeft: '1.1rem', fontSize: '0.82rem', opacity: 0.85 }}>
              {spec.constraints.map(c => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Card>

          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1rem' }}>Worker Test Results</h2>
              {output && (
                <MonoTag $tone={output.allPassed ? 'emerald' : 'coral'}>
                  {output.allPassed ? 'ALL PASSED' : 'FAILED'} · {output.runtimeMs}ms
                </MonoTag>
              )}
            </div>

            {!output && (
              <p style={{ fontSize: '0.84rem', opacity: 0.72 }}>
                Click &quot;Run Tests in Sandbox&quot; to evaluate against {spec.testCases.length}{' '}
                verified test cases.
              </p>
            )}

            {output?.compileError && (
              <CaseBox $passed={false}>
                <strong>Compilation / Definition Error</strong>
                <span>{output.compileError}</span>
              </CaseBox>
            )}

            {output?.results.map(r => (
              <CaseBox key={r.index} $passed={r.passed}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {r.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                  <strong>{r.description}</strong>
                </div>
                <div>expected: {r.expected}</div>
                <div>actual: {r.actual}</div>
                {r.error && <div>error: {r.error}</div>}
              </CaseBox>
            ))}
          </Card>
        </div>
      </WorkbenchGrid>
    </div>
  );
};
