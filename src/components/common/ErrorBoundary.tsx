import { Component, ErrorInfo, ReactNode } from 'react';
import styled from 'styled-components';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

const FallbackWrap = styled.div`
  max-width: 520px;
  margin: 4rem auto;
  padding: 2rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
`;

const ErrorHeading = styled.h2`
  font-size: 1.25rem;
`;

const ErrorDetail = styled.p`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  word-break: break-word;
`;

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected workbench error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('StackTrek ErrorBoundary caught:', error, info);
  }

  private handleRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <FallbackWrap role="alert">
          <AlertTriangle size={28} />
          <ErrorHeading>Workbench Module Fault</ErrorHeading>
          <ErrorDetail>{this.state.message}</ErrorDetail>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button onClick={this.handleRecover}>
              <RotateCcw size={15} />
              Retry View
            </Button>
            <Button $variant="outline" onClick={() => window.location.assign('/')}>
              Return Home
            </Button>
          </div>
        </FallbackWrap>
      );
    }
    return this.props.children;
  }
}
