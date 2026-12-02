import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  Card,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { CodeBlock } from '@/components/workbench/CodeBlock';
import { TUTORIAL_TRACKS } from '@/data/tutorials';
import { useProgress } from '@/state/ProgressContext';

const OptionBtn = styled.button<{ $state: 'idle' | 'correct' | 'wrong' }>`
  width: 100%;
  text-align: left;
  padding: 0.65rem 0.85rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1.5px solid
    ${({ $state, theme }) => {
      if ($state === 'correct') return theme.colors.emerald;
      if ($state === 'wrong') return theme.colors.coral;
      return theme.colors.borderStrong;
    }};
  background-color: ${({ $state, theme }) => {
    if ($state === 'correct') return theme.colors.emeraldSoft;
    if ($state === 'wrong') return theme.colors.coralSoft;
    return theme.colors.elevated;
  }};
  cursor: pointer;
  font-size: 0.88rem;
`;

const TakeawayBox = styled.div`
  padding: 0.7rem 0.9rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.accent};
  background-color: ${({ theme }) => theme.colors.accentSoft};
  font-size: 0.86rem;
`;

export const TutorialDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { progress, completeTutorial } = useProgress();

  const track = TUTORIAL_TRACKS.find(t => t.id === id);
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);

  useEffect(() => {
    setStepIdx(0);
    setSelectedOpt(null);
  }, [id]);

  if (!track) {
    return (
      <Card>
        <PageTitle>Tutorial Not Found</PageTitle>
        <div>
          <Button onClick={() => navigate('/tutorials')}>
            <ArrowLeft size={14} /> Back to Tutorials
          </Button>
        </div>
      </Card>
    );
  }

  const step = track.steps[stepIdx];
  const isCompleted = progress.completedTutorials.includes(track.id);
  const isCorrect = selectedOpt === step.correctIndex;

  const handleNext = () => {
    if (stepIdx < track.steps.length - 1) {
      setStepIdx(s => s + 1);
      setSelectedOpt(null);
    } else {
      completeTutorial(track.id);
    }
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto' }}>
      <PageHeader>
        <div>
          <Button
            $variant="ghost"
            $size="sm"
            onClick={() => navigate('/tutorials')}
            style={{ marginBottom: '0.5rem' }}
          >
            <ArrowLeft size={14} /> All Tutorials
          </Button>
          <Eyebrow>
            Step {stepIdx + 1} of {track.steps.length} · {track.difficulty}
          </Eyebrow>
          <PageTitle>{track.title}</PageTitle>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {isCompleted && (
            <MonoTag $tone="emerald">
              <CheckCircle2 size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              Completed (+50 XP)
            </MonoTag>
          )}
          <Button
            $variant="outline"
            $size="sm"
            onClick={() => navigate(track.workbenchPath)}
          >
            Open Live Workbench <ExternalLink size={13} />
          </Button>
        </div>
      </PageHeader>

      <Card>
        <h2 style={{ fontSize: '1.15rem' }}>{step.title}</h2>
        <p style={{ fontSize: '0.94rem', lineHeight: 1.65 }}>{step.concept}</p>

        <TakeawayBox>
          <strong>Key Takeaway:</strong> {step.keyTakeaway}
        </TakeawayBox>

        <CodeBlock code={step.codeSnippet} language="TypeScript / Pseudocode" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.35rem' }}>
          <strong style={{ fontSize: '0.92rem' }}>Knowledge Check: {step.checkQuestion}</strong>
          {step.options.map((opt, idx) => {
            const state =
              selectedOpt === null
                ? 'idle'
                : idx === step.correctIndex && selectedOpt === idx
                  ? 'correct'
                  : selectedOpt === idx
                    ? 'wrong'
                    : 'idle';
            return (
              <OptionBtn key={opt} type="button" $state={state} onClick={() => setSelectedOpt(idx)}>
                {opt}
              </OptionBtn>
            );
          })}
          {selectedOpt !== null && (
            <MonoTag $tone={isCorrect ? 'emerald' : 'coral'}>
              {isCorrect
                ? 'Correct — continue to next step.'
                : 'Not quite — review the takeaway above and retry.'}
            </MonoTag>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
          <Button
            $variant="secondary"
            disabled={stepIdx === 0}
            onClick={() => {
              setStepIdx(s => Math.max(0, s - 1));
              setSelectedOpt(null);
            }}
          >
            <ArrowLeft size={14} /> Previous
          </Button>

          <Button onClick={handleNext} disabled={!isCorrect && !isCompleted}>
            {stepIdx === track.steps.length - 1 ? (
              isCompleted ? (
                'Module Complete'
              ) : (
                'Complete Tutorial (+50 XP)'
              )
            ) : (
              <>
                Next Step <ArrowRight size={14} />
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
};
