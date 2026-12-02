import React, { useState } from 'react';
import styled from 'styled-components';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language: string;
  title?: string;
}

const Frame = styled.div`
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.codeBg};
  overflow: hidden;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.45rem 0.85rem;
  background-color: ${({ theme }) => theme.colors.codeHeader};
  border-bottom: 1px solid #1e293b;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.75rem;
  color: #94a3b8;
`;

const CopyBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.55rem;
  border-radius: 4px;
  border: 1px solid #334155;
  background: #1e293b;
  color: #e2e8f0;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.72rem;
  cursor: pointer;

  &:hover {
    border-color: #22d3ee;
    color: #22d3ee;
  }
`;

const Pre = styled.pre`
  margin: 0;
  padding: 0.9rem 1rem;
  overflow-x: auto;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.8125rem;
  line-height: 1.55;
  color: #e2e8f0;
`;

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language, title }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked in restricted contexts
    }
  };

  return (
    <Frame>
      <Header>
        <span>{title ? `${title} · ${language}` : language}</span>
        <CopyBtn type="button" onClick={handleCopy} aria-label="Copy code snippet">
          {copied ? <Check size={13} /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </CopyBtn>
      </Header>
      <Pre>
        <code>{code}</code>
      </Pre>
    </Frame>
  );
};
