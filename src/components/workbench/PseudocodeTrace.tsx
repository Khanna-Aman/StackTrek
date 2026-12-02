import React from 'react';
import styled from 'styled-components';

export interface PseudocodeTraceProps {
  title?: string;
  lines: string[];
  activeLine: number;
  explanation?: string;
  variables?: Record<string, string | number>;
}

const Panel = styled.div`
  background-color: ${({ theme }) => theme.colors.codeBg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const PanelHeader = styled.div`
  padding: 0.5rem 0.85rem;
  background-color: ${({ theme }) => theme.colors.codeHeader};
  border-bottom: 1px solid #1e293b;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
`;

const CodeLines = styled.div`
  padding: 0.55rem 0;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.79rem;
  line-height: 1.55;
  overflow-x: auto;
`;

const LineRow = styled.div<{ $active: boolean }>`
  display: flex;
  gap: 0.75rem;
  padding: 0.14rem 0.85rem;
  background-color: ${({ $active }) =>
    $active ? 'rgba(34, 211, 238, 0.15)' : 'transparent'};
  border-left: 3px solid
    ${({ $active }) => ($active ? '#22D3EE' : 'transparent')};
  color: ${({ $active }) => ($active ? '#F8FAFC' : '#94A3B8')};
`;

const LineNo = styled.span`
  user-select: none;
  color: #475569;
  min-width: 18px;
  text-align: right;
`;

const ExplanationBox = styled.div`
  padding: 0.65rem 0.85rem;
  border-top: 1px solid #1e293b;
  background-color: rgba(15, 23, 42, 0.65);
  color: #e2e8f0;
  font-size: 0.8125rem;
`;

const VarsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  padding: 0.5rem 0.85rem;
  border-top: 1px solid #1e293b;
  background-color: #0b1016;
`;

const VarChip = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.74rem;
  padding: 0.15rem 0.45rem;
  border-radius: 4px;
  background-color: #17202b;
  border: 1px solid #263242;
  color: #22d3ee;
`;

export const PseudocodeTrace: React.FC<PseudocodeTraceProps> = ({
  title = 'Execution Trace',
  lines,
  activeLine,
  explanation,
  variables,
}) => {
  const entries = variables ? Object.entries(variables) : [];

  return (
    <Panel>
      <PanelHeader>
        <span>{title}</span>
        <span>line {activeLine >= 0 ? activeLine + 1 : '—'}</span>
      </PanelHeader>
      <CodeLines>
        {lines.map((line, idx) => (
          <LineRow key={idx} $active={idx === activeLine}>
            <LineNo>{idx + 1}</LineNo>
            <span style={{ whiteSpace: 'pre' }}>{line}</span>
          </LineRow>
        ))}
      </CodeLines>
      {explanation && <ExplanationBox>{explanation}</ExplanationBox>}
      {entries.length > 0 && (
        <VarsRow aria-label="Variable watch">
          {entries.map(([k, v]) => (
            <VarChip key={k}>
              {k}={String(v)}
            </VarChip>
          ))}
        </VarsRow>
      )}
    </Panel>
  );
};
