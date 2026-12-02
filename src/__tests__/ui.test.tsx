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

  it('isolates trace keyboard shortcuts strictly to the active Retrieval tab', async () => {
    renderAt('/retrieval/hnsw');
    expect(
      await screen.findByLabelText(/Interactive 2\.5D Isometric Stacked HNSW vector graph/i)
    ).toBeInTheDocument();
    expect(screen.getByText('L2 EXPRESS')).toBeInTheDocument();
    expect(screen.getByText('L1 MID')).toBeInTheDocument();
    expect(screen.getByText('L0 BASE')).toBeInTheDocument();

    // Toggle to 2D Flat and back cleanly
    const modeBtn = screen.getByRole('button', { name: /2\.5D Stack/i });
    fireEvent.click(modeBtn);
    expect(screen.getByLabelText(/Interactive 2D HNSW vector graph/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /2D Flat/i }));
    expect(
      screen.getByLabelText(/Interactive 2\.5D Isometric Stacked HNSW vector graph/i)
    ).toBeInTheDocument();

    // Pressing ArrowRight on HNSW should advance only HNSW frame without advancing hidden tabs
    const scrubBefore = screen.getByLabelText(/Trace step scrubber/i) as HTMLInputElement;
    expect(scrubBefore.value).toBe('0');
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect((screen.getByLabelText(/Trace step scrubber/i) as HTMLInputElement).value).toBe('1');

    // Switching to Top-K tab must still start cleanly at step 0 (not advanced by hidden keydown)
    fireEvent.click(screen.getByRole('tab', { name: /Top-K Min-Heap Tree/i }));
    const topKScrub = (await screen.findByLabelText(/Trace step scrubber/i)) as HTMLInputElement;
    expect(topKScrub.value).toBe('0');
  });

  it('renders interactive Graph edge and BFS controls with multi-step playback', async () => {
    renderAt('/structures/graph');
    expect(await screen.findByRole('button', { name: /Set Edge/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /BFS from A/i })).toBeInTheDocument();
    const stepForwardBtn = screen.getByRole('button', { name: /Step forward/i });
    expect(stepForwardBtn).not.toBeDisabled();
  });

  it('displays accurate 4-module AI Retrieval count on Progress page', async () => {
    renderAt('/progress');
    expect(await screen.findByText(/\/ 8 DS · .* \/ 4 AI/i)).toBeInTheDocument();
  });

  it('supports Tab key two-space indentation in Challenge code editor', async () => {
    renderAt('/challenges/two-sum');
    const editor = (await screen.findByLabelText(/Challenge code editor/i)) as HTMLTextAreaElement;
    editor.focus();
    editor.setSelectionRange(0, 0);
    fireEvent.keyDown(editor, { key: 'Tab' });
    expect(editor.value.startsWith('  ')).toBe(true);
  });
});
