import React from 'react';
import styled from 'styled-components';

export interface TelemetryMetric {
  label: string;
  value: string | number;
  tone?: 'default' | 'accent' | 'amber' | 'emerald' | 'coral';
}

const Strip = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const Cell = styled.div<{ $tone: TelemetryMetric['tone'] }>`
  flex: 1 1 115px;
  padding: 0.5rem 0.75rem;
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: ${({ theme }) => theme.colors.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  gap: 0.15rem;

  strong {
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 0.92rem;
    font-weight: 600;
    color: ${({ $tone, theme }) => {
      switch ($tone) {
        case 'accent':
          return theme.colors.accent;
        case 'amber':
          return theme.colors.amber;
        case 'emerald':
          return theme.colors.emerald;
        case 'coral':
          return theme.colors.coral;
        default:
          return theme.colors.text;
      }
    }};
  }
`;

const Label = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const TelemetryStrip: React.FC<{ metrics: TelemetryMetric[] }> = ({ metrics }) => (
  <Strip>
    {metrics.map(m => (
      <Cell key={m.label} $tone={m.tone ?? 'default'}>
        <Label>{m.label}</Label>
        <strong>{m.value}</strong>
      </Cell>
    ))}
  </Strip>
);
