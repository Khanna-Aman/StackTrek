import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { NavLink, useNavigate } from 'react-router-dom';
import { Search, Sun, Moon, Menu, X, Award } from 'lucide-react';
import { useTheme } from '@/state/ThemeContext';
import { useProgress } from '@/state/ProgressContext';

interface TopBarProps {
  onOpenPalette: () => void;
}

const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 100;
  height: 58px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.25rem;
  gap: 0.75rem;

  @media (max-width: 480px) {
    padding: 0 0.75rem;
    gap: 0.45rem;
  }
`;

const Left = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
  min-width: 0;
  flex-shrink: 1;
`;

const BrandLink = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 700;
  font-size: 1.05rem;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.text};
  white-space: nowrap;
  flex-shrink: 0;

  @media (max-width: 480px) {
    font-size: 0.95rem;
    gap: 0.38rem;
  }
`;

const VersionBadge = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.68rem;
  padding: 0.1rem 0.38rem;
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.accent};

  @media (max-width: 480px) {
    display: none;
  }
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 0.25rem;

  @media (max-width: 960px) {
    display: none;
  }
`;

const NavItem = styled(NavLink)`
  padding: 0.38rem 0.65rem;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 0.85rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: nowrap;
  transition: color 140ms ease, background-color 140ms ease;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    background-color: ${({ theme }) => theme.colors.elevated};
  }

  &.active {
    color: ${({ theme }) => theme.colors.accent};
    background-color: ${({ theme }) => theme.colors.accentSoft};
    font-weight: 600;
  }
`;

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
`;

const PaletteTrigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.34rem 0.65rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.elevated};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.8rem;
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.borderStrong};
    color: ${({ theme }) => theme.colors.text};
  }

  @media (max-width: 640px) {
    width: 32px;
    height: 32px;
    padding: 0;
    justify-content: center;
    span.label {
      display: none;
    }
  }
`;

const Kbd = styled.kbd`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.7rem;
  padding: 0.08rem 0.35rem;
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background-color: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textMuted};

  @media (max-width: 640px) {
    display: none;
  }
`;

const IconBtn = styled.button`
  width: 34px;
  height: 34px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.elevated};
  color: ${({ theme }) => theme.colors.textSecondary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  @media (max-width: 480px) {
    width: 32px;
    height: 32px;
  }

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    border-color: ${({ theme }) => theme.colors.borderStrong};
  }
`;

const XpPill = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.32rem 0.65rem;
  border-radius: ${({ theme }) => theme.radii.full};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.elevated};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.76rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.emerald};
  white-space: nowrap;
  cursor: pointer;

  @media (max-width: 480px) {
    padding: 0.24rem 0.42rem;
    font-size: 0.69rem;
    gap: 0.25rem;
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.emerald};
  }
`;

const MobileMenuBtn = styled(IconBtn)`
  display: none;
  @media (max-width: 960px) {
    display: inline-flex;
  }
`;

const MobileDrawer = styled.div`
  position: fixed;
  top: 58px;
  left: 0;
  right: 0;
  z-index: 95;
  background-color: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  padding: 0.75rem 1rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  box-shadow: ${({ theme }) => theme.colors.shadowMd};
`;

const NAV_LINKS = [
  { to: '/', label: 'Workbench', end: true },
  { to: '/structures', label: 'Data Structures' },
  { to: '/retrieval', label: 'AI Retrieval' },
  { to: '/algorithms', label: 'Algorithms' },
  { to: '/benchmarks', label: 'Benchmarks' },
  { to: '/practice', label: 'Practice' },
];

export const TopBar: React.FC<TopBarProps> = ({ onOpenPalette }) => {
  const { mode, toggleTheme } = useTheme();
  const { progress, level } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <>
      <Header>
        <Left>
          <BrandLink to="/" onClick={() => setMobileOpen(false)}>
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="7" fill="#0B0F14" />
              <rect x="6" y="7" width="20" height="4.5" rx="1.5" fill="#22D3EE" />
              <rect x="6" y="13.75" width="14" height="4.5" rx="1.5" fill="#10B981" />
              <rect x="6" y="20.5" width="9" height="4.5" rx="1.5" fill="#F59E0B" />
              <circle cx="23.5" cy="22.75" r="2.25" fill="#22D3EE" />
            </svg>
            <span>StackTrek</span>
            <VersionBadge>v2.2</VersionBadge>
          </BrandLink>

          <Nav aria-label="Primary navigation">
            {NAV_LINKS.map(link => (
              <NavItem key={link.to} to={link.to} end={link.end}>
                {link.label}
              </NavItem>
            ))}
          </Nav>
        </Left>

        <Right>
          <PaletteTrigger
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette"
          >
            <Search size={14} />
            <span className="label">Search</span>
            <Kbd>⌘K</Kbd>
          </PaletteTrigger>

          <XpPill
            type="button"
            onClick={() => navigate('/progress')}
            aria-label={`View local progress: Level ${level}, ${progress.xp} XP`}
            title="Local Mastery & JSON Export"
          >
            <Award size={13} />
            <span>L{level} · {progress.xp} XP</span>
          </XpPill>

          <IconBtn
            type="button"
            onClick={toggleTheme}
            aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={mode === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            {mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </IconBtn>

          <MobileMenuBtn
            type="button"
            onClick={() => setMobileOpen(prev => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </MobileMenuBtn>
        </Right>
      </Header>

      {mobileOpen && (
        <MobileDrawer role="navigation" aria-label="Mobile navigation">
          {NAV_LINKS.map(link => (
            <NavItem
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </NavItem>
          ))}
          <NavItem to="/tutorials" onClick={() => setMobileOpen(false)}>
            Tutorials
          </NavItem>
          <NavItem to="/challenges" onClick={() => setMobileOpen(false)}>
            JS Challenges
          </NavItem>
          <NavItem to="/games" onClick={() => setMobileOpen(false)}>
            Mini-Games
          </NavItem>
          <NavItem to="/code-examples" onClick={() => setMobileOpen(false)}>
            Code Atlas
          </NavItem>
          <NavItem to="/about" onClick={() => setMobileOpen(false)}>
            About &amp; Shortcuts
          </NavItem>
        </MobileDrawer>
      )}
    </>
  );
};
