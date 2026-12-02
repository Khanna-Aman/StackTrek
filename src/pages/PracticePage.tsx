import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Terminal, Gamepad2, Code, ArrowRight } from 'lucide-react';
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

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;

  @media (max-width: 780px) {
    grid-template-columns: 1fr;
  }
`;

export const PracticePage: React.FC = () => {
  const navigate = useNavigate();
  const { progress } = useProgress();

  return (
    <div>
      <PageHeader>
        <div>
          <Eyebrow>Applied Mastery &amp; Verification</Eyebrow>
          <PageTitle>Practice Hub</PageTitle>
          <PageSub>
            Guided concept walkthroughs, Web-Worker coding challenges, algorithmic mini-games, and
            multi-language reference implementations.
          </PageSub>
        </div>
      </PageHeader>

      <Grid>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={18} />
              <h2 style={{ fontSize: '1.1rem' }}>Guided Tutorials</h2>
            </div>
            <MonoTag $tone="accent">{progress.completedTutorials.length}/8 complete</MonoTag>
          </div>
          <p style={{ fontSize: '0.88rem', opacity: 0.85 }}>
            Interactive walkthroughs for all 8 core data structures with embedded concept checks
            and direct links to each live visualizer.
          </p>
          <div>
            <Button onClick={() => navigate('/tutorials')}>
              Browse Tutorials
              <ArrowRight size={15} />
            </Button>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Terminal size={18} />
              <h2 style={{ fontSize: '1.1rem' }}>Sandboxed JS Challenges</h2>
            </div>
            <MonoTag $tone="emerald">{Object.keys(progress.solvedChallenges).length}/10 solved</MonoTag>
          </div>
          <p style={{ fontSize: '0.88rem', opacity: 0.85 }}>
            Write JavaScript functions and run real unit test suites inside an isolated Web
            Worker with a 2000ms timeout guard.
          </p>
          <div>
            <Button onClick={() => navigate('/challenges')}>
              Open Challenge Runner
              <ArrowRight size={15} />
            </Button>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Gamepad2 size={18} />
              <h2 style={{ fontSize: '1.1rem' }}>Algorithmic Mini-Games</h2>
            </div>
            <MonoTag $tone="amber">4 Playable</MonoTag>
          </div>
          <p style={{ fontSize: '0.88rem', opacity: 0.85 }}>
            Tower of Hanoi, Hidden Array Binary Search, Side-by-Side Sorting Race, and Interactive
            BST Builder.
          </p>
          <div>
            <Button onClick={() => navigate('/games')}>
              Launch Games
              <ArrowRight size={15} />
            </Button>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Code size={18} />
              <h2 style={{ fontSize: '1.1rem' }}>Multi-Language Code Atlas</h2>
            </div>
            <MonoTag>Python · TS · C++ · Java</MonoTag>
          </div>
          <p style={{ fontSize: '0.88rem', opacity: 0.85 }}>
            Clean, copyable reference implementations across all 8 data structures in four
            production languages.
          </p>
          <div>
            <Button onClick={() => navigate('/code-examples')}>
              Inspect Code Atlas
              <ArrowRight size={15} />
            </Button>
          </div>
        </Card>
      </Grid>
    </div>
  );
};
