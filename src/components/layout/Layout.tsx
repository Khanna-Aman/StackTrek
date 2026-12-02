import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useLocation } from 'react-router-dom';
import { TopBar } from './TopBar';
import { CommandPalette } from './CommandPalette';
import { Footer } from './Footer';

const Shell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.bg};
  background-image: radial-gradient(
    ${({ theme }) => theme.colors.gridDot} 1px,
    transparent 1px
  );
  background-size: 22px 22px;
`;

const Main = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
  padding: 1.5rem 1.25rem 2.5rem;

  @media (max-width: 640px) {
    padding: 1rem 0.85rem 2rem;
  }
`;

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { pathname } = useLocation();

  const groupKey = pathname.startsWith('/structures')
    ? '/structures'
    : pathname.startsWith('/retrieval')
      ? '/retrieval'
      : pathname.startsWith('/algorithms')
        ? '/algorithms'
        : pathname;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [groupKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <Shell>
      <TopBar onOpenPalette={() => setPaletteOpen(true)} />
      <Main>{children}</Main>
      <Footer />
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </Shell>
  );
};
