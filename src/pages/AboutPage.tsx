import React from 'react';
import styled from 'styled-components';
import { Github, ShieldCheck, Cpu, Keyboard } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  PageSub,
  Card,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 1rem;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.8rem;

  td {
    padding: 0.4rem 0.5rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }
`;

export const AboutPage: React.FC = () => (
  <div style={{ maxWidth: '980px', margin: '0 auto' }}>
    <PageHeader>
      <div>
        <Eyebrow>Engineering &amp; Architecture</Eyebrow>
        <PageTitle>About StackTrek v2.3</PageTitle>
        <PageSub>
          A zero-backend, deterministic workbench built with React 18, TypeScript, Vite, and
          Web Workers for inspecting core data structures and search/ranking primitives.
        </PageSub>
      </div>
      <a
        href="https://github.com/Khanna-Aman/StackTrek"
        target="_blank"
        rel="noopener noreferrer"
      >
        <MonoTag $tone="accent">
          <Github size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          github.com/Khanna-Aman/StackTrek
        </MonoTag>
      </a>
    </PageHeader>

    <Grid>
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Cpu size={18} />
          <h2 style={{ fontSize: '1.05rem' }}>Deterministic Simulation Core</h2>
        </div>
        <p style={{ fontSize: '0.86rem', opacity: 0.85 }}>
          Every visualization compiles a pure immutable frame array alongside pseudocode line
          numbers and variable watch state, enabling instant scrubbing, deterministic Vitest unit
          testing, and zero timer-race bugs.
        </p>
      </Card>

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={18} />
          <h2 style={{ fontSize: '1.05rem' }}>Zero-Backend Security Posture</h2>
        </div>
        <p style={{ fontSize: '0.86rem', opacity: 0.85 }}>
          All code challenges execute inside an isolated Web Worker with a 2000ms kill-switch. No
          external database, login wall, or API credentials are required or shipped.
        </p>
      </Card>

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Keyboard size={18} />
          <h2 style={{ fontSize: '1.05rem' }}>Keyboard Shortcuts</h2>
        </div>
        <Table>
          <tbody>
            <tr>
              <td>⌘K / Ctrl+K</td>
              <td>Open Command Palette</td>
            </tr>
            <tr>
              <td>Space</td>
              <td>Play / Pause trace</td>
            </tr>
            <tr>
              <td>Left / Right</td>
              <td>Step trace backward / forward</td>
            </tr>
            <tr>
              <td>R</td>
              <td>Reset current trace</td>
            </tr>
          </tbody>
        </Table>
      </Card>
    </Grid>
  </div>
);
