import React from 'react';
import styled from 'styled-components';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { Button } from '@/components/common/Button';

interface PlaybackControlsProps {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  onStepBack: () => void;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onScrub: (index: number) => void;
  onSpeedChange: (speed: number) => void;
}

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  padding: 0.7rem 0.85rem;
  background-color: ${({ theme }) => theme.colors.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  max-width: 100%;
  min-width: 0;
`;

const ButtonGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
`;

const ScrubberWrap = styled.div`
  flex: 1 1 160px;
  min-width: 0;
  max-width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Scrubber = styled.input`
  flex: 1 1 60px;
  min-width: 0;
  width: 100%;
  accent-color: ${({ theme }) => theme.colors.accent};
  cursor: pointer;
`;

const StepBadge = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.78rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  min-width: 42px;
  flex-shrink: 0;
  white-space: nowrap;
  text-align: right;
`;

const SpeedGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
`;

const SpeedButton = styled.button<{ $active: boolean }>`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.75rem;
  padding: 0.25rem 0.45rem;
  border-radius: ${({ theme }) => theme.radii.sm};
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.accent : theme.colors.border)};
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.accentSoft : 'transparent'};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.textSecondary};
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const SPEEDS = [0.5, 1, 2, 4];

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  stepIndex,
  totalSteps,
  isPlaying,
  speed,
  onStepBack,
  onTogglePlay,
  onStepForward,
  onReset,
  onScrub,
  onSpeedChange,
}) => {
  const maxIdx = Math.max(0, totalSteps - 1);

  return (
    <Bar aria-label="Trace playback controls">
      <ButtonGroup>
        <Button
          $variant="secondary"
          $size="sm"
          onClick={onStepBack}
          disabled={stepIndex <= 0}
          aria-label="Step backward"
          title="Step back (Left Arrow)"
        >
          <SkipBack size={14} />
        </Button>
        <Button
          $variant="primary"
          $size="sm"
          onClick={onTogglePlay}
          disabled={totalSteps <= 1}
          aria-label={isPlaying ? 'Pause playback' : 'Play trace'}
          title="Play / Pause (Space)"
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          <span>{isPlaying ? 'Pause' : 'Run'}</span>
        </Button>
        <Button
          $variant="secondary"
          $size="sm"
          onClick={onStepForward}
          disabled={stepIndex >= maxIdx}
          aria-label="Step forward"
          title="Step forward (Right Arrow)"
        >
          <SkipForward size={14} />
        </Button>
        <Button
          $variant="ghost"
          $size="sm"
          onClick={onReset}
          aria-label="Reset trace"
          title="Reset trace (R)"
        >
          <RotateCcw size={14} />
        </Button>
      </ButtonGroup>

      <ScrubberWrap>
        <Scrubber
          type="range"
          min={0}
          max={maxIdx}
          value={Math.min(stepIndex, maxIdx)}
          onChange={e => onScrub(Number(e.target.value))}
          aria-label="Trace step scrubber"
          disabled={totalSteps <= 1}
        />
        <StepBadge>
          {totalSteps > 0 ? `${stepIndex + 1}/${totalSteps}` : '0/0'}
        </StepBadge>
      </ScrubberWrap>

      <SpeedGroup role="group" aria-label="Playback speed">
        {SPEEDS.map(s => (
          <SpeedButton
            key={s}
            type="button"
            $active={speed === s}
            onClick={() => onSpeedChange(s)}
            aria-label={`Set playback speed ${s}x`}
          >
            {s}x
          </SpeedButton>
        ))}
      </SpeedGroup>
    </Bar>
  );
};
