import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Layers, Search, Zap, GitBranch, ArrowRight } from 'lucide-react';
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
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 0.9rem;
`;

export const GamesPage: React.FC = () => {
  const navigate = useNavigate();
  const { progress } = useProgress();
  const { gameBestScores } = progress;

  const games = [
    {
      id: 'tower-of-hanoi',
      title: 'Tower of Hanoi',
      concept: 'Recursion · Optimal 2^n - 1',
      description:
        'Move stacked disks from Peg A to Peg C without placing a larger disk onto a smaller one. Includes step-by-step optimal solver.',
      icon: Layers,
      tone: 'accent' as const,
      best: gameBestScores.towerOfHanoi
        ? `Best: ${gameBestScores.towerOfHanoi.minMoves} moves (${gameBestScores.towerOfHanoi.disks}d)`
        : 'Unplayed',
    },
    {
      id: 'hidden-array',
      title: 'Hidden Array Search',
      concept: 'Binary Search · ceil(log2 N) Probes',
      description:
        'Locate the target integer in a hidden sorted array within the information-theoretic probe budget.',
      icon: Search,
      tone: 'emerald' as const,
      best: gameBestScores.hiddenArray
        ? `Best: ${gameBestScores.hiddenArray.minProbes} probes`
        : 'Unplayed',
    },
    {
      id: 'sorting-race',
      title: 'Sorting Algorithm Race',
      concept: 'Quick vs Merge vs Heap vs Bubble',
      description:
        'Predict which algorithm finishes with fewest comparisons across Random, Nearly Sorted, or Reversed inputs, then watch them race live.',
      icon: Zap,
      tone: 'amber' as const,
      best: gameBestScores.sortingRace
        ? `${gameBestScores.sortingRace.wins}/${gameBestScores.sortingRace.races} predictions won`
        : 'Unplayed',
    },
    {
      id: 'tree-builder',
      title: 'Interactive BST Builder',
      concept: 'Binary Search Tree Insertion & Balance',
      description:
        'Click the exact left/right child slot on the SVG tree to insert each incoming key while tracking tree height and balance factor.',
      icon: GitBranch,
      tone: 'coral' as const,
      best: gameBestScores.treeBuilder
        ? `Best streak: ${gameBestScores.treeBuilder.bestStreak}`
        : 'Unplayed',
    },
  ];

  return (
    <div>
      <PageHeader>
        <div>
          <Eyebrow>4 Interactive Algorithmic Games</Eyebrow>
          <PageTitle>Algorithmic Mini-Games</PageTitle>
          <PageSub>
            Reinforce recursion, logarithmic search, empirical sorting tradeoffs, and BST pointer
            placement.
          </PageSub>
        </div>
      </PageHeader>

      <Grid>
        {games.map(g => (
          <Card key={g.id} style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <MonoTag $tone={g.tone}>{g.concept}</MonoTag>
              </div>
              <h2 style={{ fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <g.icon size={17} />
                {g.title}
              </h2>
              <p style={{ fontSize: '0.84rem', opacity: 0.84 }}>{g.description}</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <MonoTag>{g.best}</MonoTag>
              <Button $size="sm" onClick={() => navigate(`/games/${g.id}`)}>
                Play Now <ArrowRight size={14} />
              </Button>
            </div>
          </Card>
        ))}
      </Grid>
    </div>
  );
};
