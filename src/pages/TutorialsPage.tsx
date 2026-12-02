import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  PageSub,
  Card,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { TUTORIAL_TRACKS } from '@/data/tutorials';
import { useProgress } from '@/state/ProgressContext';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 0.9rem;
`;

const TrackCard = styled(Card)<{ $done: boolean }>`
  justify-content: space-between;
  border-color: ${({ $done, theme }) =>
    $done ? theme.colors.emerald : theme.colors.border};
`;

export const TutorialsPage: React.FC = () => {
  const navigate = useNavigate();
  const { progress } = useProgress();

  return (
    <div>
      <PageHeader>
        <div>
          <Eyebrow>8 Interactive Concept Modules</Eyebrow>
          <PageTitle>Guided Data Structure Tutorials</PageTitle>
          <PageSub>
            Each track includes step-by-step explanations, live knowledge checks, and direct links
            to the interactive workbench.
          </PageSub>
        </div>
        <MonoTag $tone="emerald">
          {progress.completedTutorials.length} / {TUTORIAL_TRACKS.length} Completed
        </MonoTag>
      </PageHeader>

      <Grid>
        {TUTORIAL_TRACKS.map(track => {
          const isDone = progress.completedTutorials.includes(track.id);
          return (
            <TrackCard key={track.id} $done={isDone}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <MonoTag
                    $tone={
                      track.difficulty === 'Beginner'
                        ? 'emerald'
                        : track.difficulty === 'Intermediate'
                          ? 'amber'
                          : 'coral'
                    }
                  >
                    {track.difficulty}
                  </MonoTag>
                  <span
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: '0.74rem',
                      opacity: 0.75,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                    }}
                  >
                    <Clock size={12} /> {track.duration}
                  </span>
                </div>

                <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <BookOpen size={16} />
                  {track.title}
                </h2>
                <p style={{ fontSize: '0.84rem', opacity: 0.82 }}>{track.summary}</p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.76rem', opacity: 0.75 }}>
                  {track.steps.length} check steps
                </span>
                <Button
                  $size="sm"
                  $variant={isDone ? 'secondary' : 'primary'}
                  onClick={() => navigate(`/tutorials/${track.id}`)}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 size={14} /> Review
                    </>
                  ) : (
                    <>
                      Start Tutorial <ArrowRight size={14} />
                    </>
                  )}
                </Button>
              </div>
            </TrackCard>
          );
        })}
      </Grid>
    </div>
  );
};
