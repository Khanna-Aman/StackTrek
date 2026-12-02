import styled, { css } from 'styled-components';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export const Button = styled.button<{
  $variant?: ButtonVariant;
  $size?: ButtonSize;
  $fullWidth?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  font-family: ${({ theme }) => theme.fonts.sans};
  font-weight: 600;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid transparent;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 90ms ease;
  width: ${({ $fullWidth }) => ($fullWidth ? '100%' : 'auto')};

  ${({ $size = 'md' }) => {
    switch ($size) {
      case 'sm':
        return css`
          padding: 0.375rem 0.7rem;
          font-size: 0.8125rem;
          min-height: 32px;
        `;
      case 'lg':
        return css`
          padding: 0.7rem 1.25rem;
          font-size: 0.95rem;
          min-height: 44px;
        `;
      default:
        return css`
          padding: 0.5rem 0.95rem;
          font-size: 0.875rem;
          min-height: 38px;
        `;
    }
  }}

  ${({ $variant = 'primary', theme }) => {
    switch ($variant) {
      case 'secondary':
        return css`
          background-color: ${theme.colors.elevated};
          color: ${theme.colors.text};
          border-color: ${theme.colors.border};
          &:hover:not(:disabled) {
            background-color: ${theme.colors.surfaceHover};
            border-color: ${theme.colors.borderStrong};
          }
        `;
      case 'outline':
        return css`
          background-color: transparent;
          color: ${theme.colors.text};
          border-color: ${theme.colors.borderStrong};
          &:hover:not(:disabled) {
            background-color: ${theme.colors.elevated};
            border-color: ${theme.colors.accent};
          }
        `;
      case 'ghost':
        return css`
          background-color: transparent;
          color: ${theme.colors.textSecondary};
          &:hover:not(:disabled) {
            background-color: ${theme.colors.elevated};
            color: ${theme.colors.text};
          }
        `;
      case 'danger':
        return css`
          background-color: ${theme.colors.coralSoft};
          color: ${theme.colors.coral};
          border-color: ${theme.colors.coral};
          &:hover:not(:disabled) {
            background-color: ${theme.colors.coral};
            color: #ffffff;
          }
        `;
      default:
        return css`
          background-color: ${theme.colors.accent};
          color: ${theme.colors.accentText};
          &:hover:not(:disabled) {
            background-color: ${theme.colors.accentHover};
          }
        `;
    }
  }}

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;
