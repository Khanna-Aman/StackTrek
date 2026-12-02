import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/state/ThemeContext';
import { ProgressProvider } from '@/state/ProgressContext';
import App from '@/App';

function renderAt(initialRoute: string) {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <ThemeProvider>
        <ProgressProvider>
          <App />
        </ProgressProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('StackTrek v2 UI & Regression Checks', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders HomePage Observatory Hero cleanly with HNSW, Race & Top-K tabs and zero Coming Soon', async () => {
    renderAt('/');
    expect(await screen.findByText(/See/i)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /HNSW Vector Search/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /A\* vs Dijkstra/i }));
    expect(await screen.findByText(/Dijkstra \(Uninformed g\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Top-K Heap Tree/i }));
    expect(await screen.findByLabelText(/Top-K Min-Heap tree/i)).toBeInTheDocument();
    expect(screen.queryByText(/Coming Soon/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/10K\+/i)).not.toBeInTheDocument();
  });

  it('toggles theme polarity cleanly between dark and light mode', async () => {
    renderAt('/');
    const btn = await screen.findByRole('button', { name: /Switch to light mode/i });
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    fireEvent.click(btn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('stacktrek_theme')).toBe('light');
  });

  it('shows 0/8 completed tutorials initially and navigates when clicking Start Tutorial', async () => {
    renderAt('/tutorials');
    expect(await screen.findByText(/0 \/ 8 Completed/i)).toBeInTheDocument();
    const startButtons = screen.getAllByRole('button', { name: /Start Tutorial/i });
    fireEvent.click(startButtons[0]);
    expect(
      await screen.findByText(/Contiguous Arrays & Two-Pointer Scans/i)
    ).toBeInTheDocument();
  });

  it('navigates cleanly to Sorting Race and BST Builder without crashing', async () => {
    renderAt('/games/sorting-race');
    expect(await screen.findByText(/Sorting Algorithm Race/i)).toBeInTheDocument();

    renderAt('/games/tree-builder');
    expect(await screen.findByText(/Interactive BST Builder/i)).toBeInTheDocument();
  });

  it('opens Command Palette on Ctrl+K and renders Retrieval Lab route', async () => {
    renderAt('/retrieval');
    expect(await screen.findByText(/Retrieval & Ranking Workbench/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(await screen.findByRole('dialog', { name: /Command palette/i })).toBeInTheDocument();
  });
});
