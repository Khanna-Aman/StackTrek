import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';

const FooterWrap = styled.footer`
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
  padding: 1.15rem 1.5rem;
  margin-top: auto;
`;

const Inner = styled.div`
  max-width: 1320px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;

  a:hover {
    color: ${({ theme }) => theme.colors.accent};
  }
`;

export const Footer: React.FC = () => (
  <FooterWrap>
    <Inner>
      <span>
        StackTrek v2.3 · Zero-backend client-side workbench · Local persistence in{' '}
        <code>localStorage</code>
      </span>
      <Links>
        <Link to="/tutorials">Tutorials</Link>
        <Link to="/challenges">Challenges</Link>
        <Link to="/games">Games</Link>
        <Link to="/code-examples">Code Atlas</Link>
        <Link to="/progress">Progress</Link>
        <Link to="/about">About</Link>
        <a
          href="https://github.com/Khanna-Aman/StackTrek"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
      </Links>
    </Inner>
  </FooterWrap>
);
