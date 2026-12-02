import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { Play, Download } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  PageSub,
  TabRow,
  TabBtn,
  Card,
  ControlsRow,
  Input,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { BenchmarkReport, BenchmarkSuiteId, runBenchmarkSuite } from '@/engine/benchmarks';
import { useTheme } from '@/state/ThemeContext';
import { darkTheme, lightTheme } from '@/styles/theme';

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(300px, 1fr);
  gap: 1rem;
  align-items: start;

  & > * {
    min-width: 0;
  }

  @media (max-width: 980px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.78rem;

  th, td {
    padding: 0.45rem 0.6rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    text-align: right;
  }

  th:first-child, td:first-child {
    text-align: left;
  }

  th {
    color: ${({ theme }) => theme.colors.textMuted};
    font-size: 0.7rem;
    text-transform: uppercase;
  }
`;

const Legend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
`;

export const BenchmarksPage: React.FC = () => {
  const { mode } = useTheme();
  const themeObj = mode === 'dark' ? darkTheme : lightTheme;

  const [suite, setSuite] = useState<BenchmarkSuiteId>('topk');
  const [topK, setTopK] = useState(10);
  const [metric, setMetric] = useState<'comparisons' | 'ms'>('comparisons');
  const [runCounter, setRunCounter] = useState(0);

  const report: BenchmarkReport = useMemo(
    () => runBenchmarkSuite(suite, topK),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [suite, topK, runCounter]
  );

  const colorMap: Record<'accent' | 'emerald' | 'amber' | 'coral', string> = {
    accent: themeObj.colors.accent,
    emerald: themeObj.colors.emerald,
    amber: themeObj.colors.amber,
    coral: themeObj.colors.coral,
  };

  const allSizes = report.series[0]?.points.map(p => p.n) ?? [];
  const maxVal = Math.max(
    1,
    ...report.series.flatMap(s => s.points.map(p => (metric === 'ms' ? p.ms : p.comparisons)))
  );

  const chartW = 560;
  const chartH = 260;
  const padL = 56;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const xPos = (idx: number) =>
    padL + (idx / Math.max(1, allSizes.length - 1)) * (chartW - padL - padR);
  const yPos = (val: number) =>
    chartH - padB - (val / maxVal) * (chartH - padT - padB);

  const exportCsv = () => {
    const rows = ['series,complexity,n,ms,comparisons'];
    for (const s of report.series) {
      for (const p of s.points) {
        rows.push(`${s.id},${s.complexity},${p.n},${p.ms},${p.comparisons}`);
      }
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stacktrek-benchmark-${suite}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader>
        <div>
          <Eyebrow>In-Browser Wall-Clock &amp; Operation Telemetry</Eyebrow>
          <PageTitle>Empirical Complexity Benchmark Lab</PageTitle>
          <PageSub>
            Measure real execution time and exact comparison counts directly on your CPU — no
            fabricated leaderboards or static claims.
          </PageSub>
        </div>
        <Button $variant="outline" $size="sm" onClick={exportCsv}>
          <Download size={14} />
          Export CSV
        </Button>
      </PageHeader>

      <TabRow role="tablist" aria-label="Benchmark suites">
        <TabBtn
          type="button"
          role="tab"
          aria-selected={suite === 'topk'}
          $active={suite === 'topk'}
          onClick={() => setSuite('topk')}
        >
          Top-K Heap vs Full Sort
        </TabBtn>
        <TabBtn
          type="button"
          role="tab"
          aria-selected={suite === 'sorting'}
          $active={suite === 'sorting'}
          onClick={() => setSuite('sorting')}
        >
          Sorting Scaling
        </TabBtn>
        <TabBtn
          type="button"
          role="tab"
          aria-selected={suite === 'lookup'}
          $active={suite === 'lookup'}
          onClick={() => setSuite('lookup')}
        >
          Lookup Latency (Linear vs Binary vs Hash)
        </TabBtn>
      </TabRow>

      <Grid>
        <Card>
          <ControlsRow style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <Button $size="sm" onClick={() => setRunCounter(c => c + 1)}>
                <Play size={14} />
                Re-run Suite
              </Button>
              {suite === 'topk' && (
                <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  K:
                  <Input
                    type="number"
                    min={3}
                    max={50}
                    value={topK}
                    onChange={e => setTopK(Math.max(3, Math.min(50, Number(e.target.value) || 10)))}
                    style={{ width: '64px' }}
                    aria-label="Top K parameter"
                  />
                </label>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <Button
                $size="sm"
                $variant={metric === 'comparisons' ? 'primary' : 'secondary'}
                onClick={() => setMetric('comparisons')}
              >
                Comparisons
              </Button>
              <Button
                $size="sm"
                $variant={metric === 'ms' ? 'primary' : 'secondary'}
                onClick={() => setMetric('ms')}
              >
                Wall Time (ms)
              </Button>
            </div>
          </ControlsRow>

          <div>
            <h2 style={{ fontSize: '1.05rem' }}>{report.title}</h2>
            <p style={{ fontSize: '0.82rem', opacity: 0.78 }}>{report.subtitle}</p>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            style={{ width: '100%', height: 'auto', background: themeObj.colors.bg, borderRadius: '8px' }}
            role="img"
            aria-label="Empirical benchmark scaling chart"
          >
            {[0, 0.25, 0.5, 0.75, 1].map(frac => {
              const y = padT + frac * (chartH - padT - padB);
              const labelVal = Math.round((1 - frac) * maxVal);
              return (
                <g key={frac}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={chartW - padR}
                    y2={y}
                    stroke={themeObj.colors.border}
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill={themeObj.colors.textMuted}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {labelVal}
                  </text>
                </g>
              );
            })}

            {allSizes.map((n, idx) => (
              <text
                key={n}
                x={xPos(idx)}
                y={chartH - 10}
                textAnchor="middle"
                fontSize="10"
                fill={themeObj.colors.textMuted}
                fontFamily="JetBrains Mono, monospace"
              >
                N={n}
              </text>
            ))}

            {report.series.map(s => {
              const stroke = colorMap[s.colorKey];
              const polyPoints = s.points
                .map((p, idx) => `${xPos(idx)},${yPos(metric === 'ms' ? p.ms : p.comparisons)}`)
                .join(' ');
              return (
                <g key={s.id}>
                  <polyline fill="none" stroke={stroke} strokeWidth="2.5" points={polyPoints} />
                  {s.points.map((p, idx) => (
                    <circle
                      key={p.n}
                      cx={xPos(idx)}
                      cy={yPos(metric === 'ms' ? p.ms : p.comparisons)}
                      r="4"
                      fill={stroke}
                    />
                  ))}
                </g>
              );
            })}
          </svg>

          <Legend>
            {report.series.map(s => (
              <MonoTag key={s.id} $tone={s.colorKey}>
                {s.label} ({s.complexity})
              </MonoTag>
            ))}
          </Legend>
        </Card>

        <Card>
          <h3 style={{ fontSize: '0.98rem' }}>Measured Telemetry Table</h3>
          <Table>
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>N</th>
                <th>Comps</th>
                <th>ms</th>
              </tr>
            </thead>
            <tbody>
              {report.series.flatMap(s =>
                s.points.map(p => (
                  <tr key={`${s.id}-${p.n}`}>
                    <td>{s.label}</td>
                    <td>{p.n}</td>
                    <td>{p.comparisons.toLocaleString()}</td>
                    <td>{p.ms.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card>
      </Grid>
    </div>
  );
};
