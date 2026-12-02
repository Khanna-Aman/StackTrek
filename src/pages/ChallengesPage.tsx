import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Terminal, ArrowRight } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  PageSub,
  TabRow,
  TabBtn,
  Card,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { CHALLENGES } from '@/engine/challenges';
import { useProgress } from '@/state/ProgressContext';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 0.9rem;
`;

export const ChallengesPage: React.FC = () => {
  const navigate = useNavigate();
  const { progress } = useProgress();
  const [filter, setFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');

  const items = CHALLENGES.filter(c => filter === 'all' || c.difficulty === filter);
  const solvedCount = Object.keys(progress.solvedChallenges).length;

  return (
    <div>
      <PageHeader>
        <div>
          <Eyebrow>Isolated Web-Worker Execution</Eyebrow>
          <PageTitle>JavaScript Coding Challenges</PageTitle>
          <PageSub>
            Solve algorithmic and ranking problems directly in the browser. Tests execute inside a
            sandboxed Web Worker with a 2000ms infinite-loop guard.
          </PageSub>
        </div>
        <MonoTag $tone="emerald">
          {solvedCount} / {CHALLENGES.length} Solved
        </MonoTag>
      </PageHeader>

      <TabRow role="tablist" aria-label="Filter challenges by difficulty">
        {(['all', 'easy', 'medium', 'hard'] as const).map(level => (
          <TabBtn
            key={level}
            type="button"
            role="tab"
            aria-selected={filter === level}
            $active={filter === level}
            onClick={() => setFilter(level)}
          >
            {level.toUpperCase()}
          </TabBtn>
        ))}
      </TabRow>

      <Grid>
        {items.map(ch => {
          const solved = progress.solvedChallenges[ch.id];
          return (
            <Card key={ch.id} style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <MonoTag
                    $tone={
                      ch.difficulty === 'easy'
                        ? 'emerald'
                        : ch.difficulty === 'medium'
                          ? 'amber'
                          : 'coral'
                    }
                  >
                    {ch.difficulty}
                  </MonoTag>
                  <MonoTag>+{ch.xpReward} XP</MonoTag>
                </div>

                <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Terminal size={15} />
                  {ch.title}
                </h2>
                <p style={{ fontSize: '0.84rem', opacity: 0.82 }}>{ch.summary}</p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {solved ? (
                  <MonoTag $tone="emerald">
                    <CheckCircle2 size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                    {solved.bestMs}ms
                  </MonoTag>
                ) : (
                  <span style={{ fontSize: '0.76rem', opacity: 0.72 }}>
                    {ch.testCases.length} test cases
                  </span>
                )}
                <Button $size="sm" onClick={() => navigate(`/challenges/${ch.id}`)}>
                  {solved ? 'Re-open' : 'Solve'} <ArrowRight size={14} />
                </Button>
              </div>
            </Card>
          );
        })}
      </Grid>
    </div>
  );
};
