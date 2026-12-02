import styled from 'styled-components';

export const PageHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
`;

export const Eyebrow = styled.div`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 0.25rem;
`;

export const PageTitle = styled.h1`
  font-size: clamp(1.45rem, 2.5vw, 2rem);
  font-weight: 700;
  line-height: 1.2;
`;

export const PageSub = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.92rem;
  max-width: 68ch;
  margin-top: 0.25rem;
`;

export const TabRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1.1rem;
  padding: 0.35rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

export const TabBtn = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.85rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.accent : 'transparent')};
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.accentSoft : 'transparent'};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.textSecondary};
  font-size: 0.84rem;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    background-color: ${({ $active, theme }) =>
      $active ? theme.colors.accentSoft : theme.colors.elevated};
  }
`;

export const WorkbenchGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(300px, 1fr);
  gap: 1rem;
  align-items: start;

  & > * {
    min-width: 0;
  }

  @media (max-width: 980px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Card = styled.section`
  min-width: 0;
  max-width: 100%;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  box-shadow: ${({ theme }) => theme.colors.shadowSm};
`;

export const StageBox = styled.div`
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.bg};
  background-image: radial-gradient(
    ${({ theme }) => theme.colors.gridDot} 1px,
    transparent 1px
  );
  background-size: 18px 18px;
  padding: 1rem;
  min-height: 290px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow-x: auto;
`;

export const ControlsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
`;

export const Input = styled.input`
  padding: 0.42rem 0.65rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background-color: ${({ theme }) => theme.colors.elevated};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.82rem;
  min-width: 72px;
  max-width: 100%;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

export const Select = styled.select`
  padding: 0.42rem 0.65rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background-color: ${({ theme }) => theme.colors.elevated};
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.84rem;
  max-width: 100%;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

export const MonoTag = styled.span<{ $tone?: 'accent' | 'emerald' | 'amber' | 'coral' }>`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.72rem;
  max-width: 100%;
  overflow-wrap: anywhere;
  padding: 0.16rem 0.48rem;
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ $tone, theme }) => {
    switch ($tone) {
      case 'accent':
        return theme.colors.accentSoft;
      case 'emerald':
        return theme.colors.emeraldSoft;
      case 'amber':
        return theme.colors.amberSoft;
      case 'coral':
        return theme.colors.coralSoft;
      default:
        return theme.colors.elevated;
    }
  }};
  color: ${({ $tone, theme }) => {
    switch ($tone) {
      case 'accent':
        return theme.colors.accent;
      case 'emerald':
        return theme.colors.emerald;
      case 'amber':
        return theme.colors.amber;
      case 'coral':
        return theme.colors.coral;
      default:
        return theme.colors.textSecondary;
    }
  }};
`;
