import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Layers, Search, FileSearch, RefreshCw, Sparkles } from 'lucide-react';
import {
  PageHeader,
  Eyebrow,
  PageTitle,
  PageSub,
  TabRow,
  TabBtn,
  WorkbenchGrid,
  Card,
  StageBox,
  ControlsRow,
  Input,
  Select,
  MonoTag,
} from '@/components/workbench/WorkbenchStyles';
import { Button } from '@/components/common/Button';
import { PlaybackControls } from '@/components/workbench/PlaybackControls';
import { PseudocodeTrace } from '@/components/workbench/PseudocodeTrace';
import { TelemetryStrip } from '@/components/workbench/TelemetryStrip';
import { HnswCanvas } from '@/components/visuals/HnswCanvas';
import { TopKHeapTreeCanvas } from '@/components/visuals/TopKHeapTreeCanvas';
import { TrieGraphCanvas } from '@/components/visuals/TrieGraphCanvas';
import { useTracePlayback } from '@/hooks/useTracePlayback';
import { useProgress } from '@/state/ProgressContext';
import { buildDemoHnswGraph, traceHNSWSearch } from '@/engine/hnsw';
import {
  ScoredCandidate,
  TrieTerm,
  CorpusDoc,
  buildTrieVisualGraph,
  traceTopKMinHeap,
  traceTrieAutocomplete,
  traceInvertedIndex,
} from '@/engine/retrieval';

type RetrievalTab = 'hnsw' | 'top-k' | 'trie' | 'inverted-index';

const ResultTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.8rem;

  th, td {
    text-align: left;
    padding: 0.5rem 0.6rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }

  th {
    color: ${({ theme }) => theme.colors.textMuted};
    font-size: 0.72rem;
    text-transform: uppercase;
  }
`;

const PrefixHighlight = styled.strong`
  color: ${({ theme }) => theme.colors.accent};
`;

const ScoreHighlight = styled.td`
  color: ${({ theme }) => theme.colors.emerald};
  font-weight: 700;
`;

const DEFAULT_CANDIDATES: ScoredCandidate[] = [
  { id: 'c1', label: 'item_01', score: 0.42 },
  { id: 'c2', label: 'item_02', score: 0.88 },
  { id: 'c3', label: 'item_03', score: 0.61 },
  { id: 'c4', label: 'item_04', score: 0.94 },
  { id: 'c5', label: 'item_05', score: 0.35 },
  { id: 'c6', label: 'item_06', score: 0.79 },
  { id: 'c7', label: 'item_07', score: 0.91 },
  { id: 'c8', label: 'item_08', score: 0.53 },
  { id: 'c9', label: 'item_09', score: 0.84 },
  { id: 'c10', label: 'item_10', score: 0.67 },
];

const DEFAULT_CORPUS: TrieTerm[] = [
  { term: 'semantic search', weight: 98 },
  { term: 'segment tree', weight: 74 },
  { term: 'select top k', weight: 89 },
  { term: 'sparse retrieval', weight: 95 },
  { term: 'stack frame', weight: 65 },
  { term: 'shortest path', weight: 82 },
  { term: 'reranker pipeline', weight: 93 },
  { term: 'retrieval augmented', weight: 96 },
];

const CORPUS_DOCS: CorpusDoc[] = [
  {
    id: 'doc-1',
    title: 'Two-Stage Retrieval & Re-Ranking',
    text: 'Sparse BM25 inverted index retrieval feeds top candidates into a neural reranker and min-heap selector.',
  },
  {
    id: 'doc-2',
    title: 'Top-K Min-Heap Candidate Selection',
    text: 'Maintain a bounded size-K min-heap to select top ranked items in O(N log K) without sorting all N items.',
  },
  {
    id: 'doc-3',
    title: 'Prefix Trie Query Autocomplete',
    text: 'Weighted tries walk query prefixes in O(L) time and rank high-frequency search completions.',
  },
  {
    id: 'doc-4',
    title: 'HNSW Hierarchical Proximity Graphs',
    text: 'Skip-list inspired multi-layer proximity graphs find approximate nearest neighbors in sublinear hops.',
  },
  {
    id: 'doc-5',
    title: 'Hash Tables for Feature Deduplication',
    text: 'Open addressing and chaining hash maps enable O(1) expected lookups in feature stores and caches.',
  },
  {
    id: 'doc-6',
    title: 'BM25 Sparse Term Weighting',
    text: 'BM25 combines inverse document frequency with term saturation to score sparse retrieval matches.',
  },
];

export const RetrievalPage: React.FC = () => {
  const { module } = useParams<{ module?: string }>();
  const navigate = useNavigate();
  const { markRetrievalVisited } = useProgress();

  const activeTab: RetrievalTab =
    module === 'top-k' || module === 'trie' || module === 'inverted-index' ? module : 'hnsw';

  useEffect(() => {
    markRetrievalVisited(activeTab);
  }, [activeTab, markRetrievalVisited]);

  // HNSW State
  const hnswGraph = useMemo(() => buildDemoHnswGraph(), []);
  const [hnswQuery, setHnswQuery] = useState({ x: 68, y: 31 });
  const [hnswK, setHnswK] = useState(4);
  const [efSearch, setEfSearch] = useState(8);
  const [visibleLayer, setVisibleLayer] = useState<'all' | 0 | 1 | 2>('all');
  const [hnswView, setHnswView] = useState<'stack' | 'flat'>('stack');
  const hnswTrace = useMemo(
    () => traceHNSWSearch(hnswGraph, hnswQuery, hnswK, efSearch),
    [hnswGraph, hnswQuery, hnswK, efSearch]
  );
  const hnswPlay = useTracePlayback(hnswTrace.frames, 650, activeTab === 'hnsw');

  // Top-K State
  const [candidates, setCandidates] = useState<ScoredCandidate[]>(DEFAULT_CANDIDATES);
  const [kValue, setKValue] = useState(3);
  const topKTrace = useMemo(() => traceTopKMinHeap(candidates, kValue), [candidates, kValue]);
  const topKPlayback = useTracePlayback(topKTrace.frames, 650, activeTab === 'top-k');

  // Trie State
  const [prefix, setPrefix] = useState('se');
  const trieTrace = useMemo(() => traceTrieAutocomplete(DEFAULT_CORPUS, prefix, 6), [prefix]);
  const trieGraph = useMemo(() => buildTrieVisualGraph(DEFAULT_CORPUS, prefix), [prefix]);
  const triePlayback = useTracePlayback(trieTrace.frames, 550, activeTab === 'trie');

  // Inverted Index State
  const [searchQuery, setSearchQuery] = useState('bm25 min heap retrieval');
  const indexTrace = useMemo(() => traceInvertedIndex(CORPUS_DOCS, searchQuery), [searchQuery]);

  const randomizeScores = () => {
    setCandidates(prev =>
      prev.map(item => ({
        ...item,
        score: Number((0.15 + Math.random() * 0.84).toFixed(2)),
      }))
    );
  };

  const setTab = (tab: RetrievalTab) => {
    navigate(`/retrieval/${tab}`);
  };

  return (
    <div>
      <PageHeader>
        <div>
          <Eyebrow>AI &amp; Search Systems Visualizers</Eyebrow>
          <PageTitle>Retrieval &amp; Ranking Workbench</PageTitle>
          <PageSub>
            Explore vector ANN proximity graphs, Top-K Min-Heap trees, live Trie prefix walks, and
            BM25 sparse retrieval.
          </PageSub>
        </div>
      </PageHeader>

      <TabRow role="tablist" aria-label="AI Retrieval Modules">
        <TabBtn
          type="button"
          role="tab"
          aria-selected={activeTab === 'hnsw'}
          $active={activeTab === 'hnsw'}
          onClick={() => setTab('hnsw')}
        >
          <Sparkles size={15} />
          HNSW Vector Search
        </TabBtn>
        <TabBtn
          type="button"
          role="tab"
          aria-selected={activeTab === 'top-k'}
          $active={activeTab === 'top-k'}
          onClick={() => setTab('top-k')}
        >
          <Layers size={15} />
          Top-K Min-Heap Tree
        </TabBtn>
        <TabBtn
          type="button"
          role="tab"
          aria-selected={activeTab === 'trie'}
          $active={activeTab === 'trie'}
          onClick={() => setTab('trie')}
        >
          <Search size={15} />
          SVG Trie Autocomplete
        </TabBtn>
        <TabBtn
          type="button"
          role="tab"
          aria-selected={activeTab === 'inverted-index'}
          $active={activeTab === 'inverted-index'}
          onClick={() => setTab('inverted-index')}
        >
          <FileSearch size={15} />
          Inverted Index &amp; BM25
        </TabBtn>
      </TabRow>

      {activeTab === 'hnsw' && (
        <WorkbenchGrid>
          <Card>
            <ControlsRow>
              <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                K:
                <Input
                  type="number"
                  min={1}
                  max={8}
                  value={hnswK}
                  onChange={e => setHnswK(Math.max(1, Math.min(8, Number(e.target.value) || 4)))}
                  style={{ width: '58px' }}
                  aria-label="HNSW Top K"
                />
              </label>
              <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                efSearch:
                <Input
                  type="number"
                  min={4}
                  max={16}
                  value={efSearch}
                  onChange={e => setEfSearch(Math.max(4, Math.min(16, Number(e.target.value) || 8)))}
                  style={{ width: '62px' }}
                  aria-label="HNSW efSearch beam width"
                />
              </label>
              <Select
                aria-label="Filter HNSW layer visibility"
                value={String(visibleLayer)}
                style={{ maxWidth: '100%' }}
                onChange={e => {
                  const v = e.target.value;
                  setVisibleLayer(v === 'all' ? 'all' : (Number(v) as 0 | 1 | 2));
                }}
              >
                <option value="all">All Layers (L2 + L1 + L0)</option>
                <option value="2">Layer 2 Express</option>
                <option value="1">Layer 1 Mid-Range</option>
                <option value="0">Layer 0 Base Graph</option>
              </Select>
              <Button
                $variant={hnswView === 'stack' ? 'secondary' : 'outline'}
                $size="sm"
                onClick={() => setHnswView(v => (v === 'stack' ? 'flat' : 'stack'))}
              >
                {hnswView === 'stack' ? '2.5D Stack' : '2D Flat'}
              </Button>
              <MonoTag>Click any plane to drop Query Q</MonoTag>
            </ControlsRow>

            <HnswCanvas
              graph={hnswGraph}
              frame={hnswPlay.currentFrame}
              query={hnswQuery}
              visibleLayer={visibleLayer}
              viewMode={hnswView}
              onQueryMove={pt => {
                setHnswQuery(pt);
                hnswPlay.triggerAutoPlay();
              }}
            />

            <PlaybackControls
              stepIndex={hnswPlay.stepIndex}
              totalSteps={hnswPlay.totalSteps}
              isPlaying={hnswPlay.isPlaying}
              speed={hnswPlay.speed}
              onStepBack={hnswPlay.stepBack}
              onTogglePlay={hnswPlay.togglePlay}
              onStepForward={hnswPlay.stepForward}
              onReset={hnswPlay.reset}
              onScrub={hnswPlay.scrub}
              onSpeedChange={hnswPlay.setSpeed}
            />
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <TelemetryStrip
              metrics={[
                { label: 'Active Layer', value: `L${hnswPlay.currentFrame.layer}`, tone: 'accent' },
                {
                  label: 'Distance Evals',
                  value: `${hnswPlay.currentFrame.distanceEvals}/${hnswTrace.bruteForceEvals}`,
                  tone: 'amber',
                },
                {
                  label: `Recall@${hnswK}`,
                  value: `${Math.round(hnswTrace.recallAtK * 100)}%`,
                  tone: 'emerald',
                },
                { label: 'Phase', value: hnswPlay.currentFrame.phase },
              ]}
            />
            <PseudocodeTrace
              title="HNSW Hierarchical Descent"
              lines={hnswTrace.pseudocode}
              activeLine={hnswPlay.currentFrame.codeLine}
              explanation={hnswPlay.currentFrame.explanation}
              variables={{
                currNode: `#${hnswPlay.currentFrame.currentId}`,
                query: `(${hnswQuery.x}, ${hnswQuery.y})`,
                efSearch,
              }}
            />
          </div>
        </WorkbenchGrid>
      )}

      {activeTab === 'top-k' && (
        <WorkbenchGrid>
          <Card>
            <ControlsRow>
              <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                K:
                <Input
                  type="number"
                  min={1}
                  max={6}
                  value={kValue}
                  onChange={e => setKValue(Math.max(1, Math.min(6, Number(e.target.value) || 1)))}
                  style={{ width: '64px' }}
                  aria-label="Top K value"
                />
              </label>
              <Button $variant="secondary" $size="sm" onClick={randomizeScores}>
                <RefreshCw size={14} />
                Resample Scores
              </Button>
              <MonoTag $tone="emerald">
                {topKTrace.heapComparisons} heap comps vs ~{topKTrace.fullSortComparisons} full sort
              </MonoTag>
            </ControlsRow>

            <TopKHeapTreeCanvas
              candidates={candidates}
              frame={topKPlayback.currentFrame}
              k={kValue}
            />

            <PlaybackControls
              stepIndex={topKPlayback.stepIndex}
              totalSteps={topKPlayback.totalSteps}
              isPlaying={topKPlayback.isPlaying}
              speed={topKPlayback.speed}
              onStepBack={topKPlayback.stepBack}
              onTogglePlay={topKPlayback.togglePlay}
              onStepForward={topKPlayback.stepForward}
              onReset={topKPlayback.reset}
              onScrub={topKPlayback.scrub}
              onSpeedChange={topKPlayback.setSpeed}
            />
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <TelemetryStrip
              metrics={[
                { label: 'Time', value: 'O(N log K)', tone: 'emerald' },
                { label: 'Space', value: `O(K=${kValue})`, tone: 'accent' },
                {
                  label: 'Heap Comps',
                  value: topKPlayback.currentFrame.heapComparisons,
                  tone: 'amber',
                },
                {
                  label: 'Decision',
                  value: topKPlayback.currentFrame.decision.toUpperCase(),
                },
              ]}
            />
            <PseudocodeTrace
              title="Top-K Min-Heap Streaming"
              lines={topKTrace.pseudocode}
              activeLine={topKPlayback.currentFrame.codeLine}
              explanation={topKPlayback.currentFrame.explanation}
              variables={{
                streamIdx: topKPlayback.currentFrame.streamIndex,
                heapSize: topKPlayback.currentFrame.heap.length,
                minGate: topKPlayback.currentFrame.heap[0]?.score.toFixed(2) ?? 'none',
              }}
            />
          </div>
        </WorkbenchGrid>
      )}

      {activeTab === 'trie' && (
        <WorkbenchGrid>
          <Card>
            <ControlsRow>
              <label style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Prefix Query:
                <Input
                  type="text"
                  value={prefix}
                  onChange={e => setPrefix(e.target.value)}
                  placeholder="Type e.g. se, re, s..."
                  aria-label="Autocomplete prefix"
                  style={{ minWidth: '180px' }}
                />
              </label>
              <Button $variant="secondary" $size="sm" onClick={() => setPrefix('re')}>
                Preset: &quot;re&quot;
              </Button>
              <Button $variant="secondary" $size="sm" onClick={() => setPrefix('s')}>
                Preset: &quot;s&quot;
              </Button>
            </ControlsRow>

            <TrieGraphCanvas graph={trieGraph} />

            <ResultTable>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Indexed Completion</th>
                  <th>Prior Weight</th>
                </tr>
              </thead>
              <tbody>
                {triePlayback.currentFrame.matchedTerms.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ opacity: 0.7 }}>
                      No indexed terms match prefix &quot;{triePlayback.currentFrame.prefixWalked}&quot;.
                    </td>
                  </tr>
                ) : (
                  triePlayback.currentFrame.matchedTerms.map((term, idx) => (
                    <tr key={term.term}>
                      <td>#{idx + 1}</td>
                      <td>
                        <PrefixHighlight>
                          {term.term.slice(0, triePlayback.currentFrame.prefixWalked.length)}
                        </PrefixHighlight>
                        {term.term.slice(triePlayback.currentFrame.prefixWalked.length)}
                      </td>
                      <td>{term.weight}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </ResultTable>

            <PlaybackControls
              stepIndex={triePlayback.stepIndex}
              totalSteps={triePlayback.totalSteps}
              isPlaying={triePlayback.isPlaying}
              speed={triePlayback.speed}
              onStepBack={triePlayback.stepBack}
              onTogglePlay={triePlayback.togglePlay}
              onStepForward={triePlayback.stepForward}
              onReset={triePlayback.reset}
              onScrub={triePlayback.scrub}
              onSpeedChange={triePlayback.setSpeed}
            />
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <TelemetryStrip
              metrics={[
                { label: 'Lookup', value: 'O(|prefix|)', tone: 'emerald' },
                { label: 'Corpus Size', value: DEFAULT_CORPUS.length, tone: 'accent' },
                {
                  label: 'Matches',
                  value: triePlayback.currentFrame.matchedTerms.length,
                  tone: 'amber',
                },
              ]}
            />
            <PseudocodeTrace
              title="Trie Prefix Walk"
              lines={trieTrace.pseudocode}
              activeLine={triePlayback.currentFrame.codeLine}
              explanation={triePlayback.currentFrame.explanation}
              variables={{
                walked: triePlayback.currentFrame.prefixWalked || '""',
                hits: triePlayback.currentFrame.matchedTerms.length,
              }}
            />
          </div>
        </WorkbenchGrid>
      )}

      {activeTab === 'inverted-index' && (
        <WorkbenchGrid>
          <Card>
            <ControlsRow>
              <label style={{ fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                Search Query:
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Enter keywords (e.g. bm25 heap trie)"
                  aria-label="Inverted index search query"
                  style={{ flex: 1, minWidth: '220px' }}
                />
              </label>
              <Button
                $variant="secondary"
                $size="sm"
                onClick={() => setSearchQuery('hnsw graph retrieval')}
              >
                Query: HNSW Retrieval
              </Button>
            </ControlsRow>

            <StageBox style={{ justifyContent: 'flex-start', gap: '0.9rem' }}>
              <div>
                <div style={{ fontSize: '0.78rem', opacity: 0.78, marginBottom: '0.4rem' }}>
                  Token Posting Lists &amp; IDF Weights:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {indexTrace.steps.map(st => (
                    <MonoTag
                      key={st.term}
                      $tone={st.postings.length > 0 ? 'accent' : 'coral'}
                    >
                      {st.term}: df={st.postings.length}, idf={st.idf}
                    </MonoTag>
                  ))}
                </div>
              </div>

              <ResultTable>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Document</th>
                    <th>Matched Terms</th>
                    <th>BM25 Score</th>
                  </tr>
                </thead>
                <tbody>
                  {indexTrace.results.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ opacity: 0.7 }}>
                        No documents matched query tokens.
                      </td>
                    </tr>
                  ) : (
                    indexTrace.results.map((res, idx) => (
                      <tr key={res.docId}>
                        <td>#{idx + 1}</td>
                        <td>
                          <strong>{res.title}</strong>
                          <div style={{ fontSize: '0.72rem', opacity: 0.72 }}>{res.docId}</div>
                        </td>
                        <td>{res.matchedTerms.join(', ')}</td>
                        <ScoreHighlight>{res.score.toFixed(4)}</ScoreHighlight>
                      </tr>
                    ))
                  )}
                </tbody>
              </ResultTable>
            </StageBox>
          </Card>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <TelemetryStrip
              metrics={[
                { label: 'Indexed Docs', value: CORPUS_DOCS.length, tone: 'accent' },
                { label: 'Unique Terms', value: Object.keys(indexTrace.indexMap).length },
                { label: 'Query Tokens', value: indexTrace.tokens.length, tone: 'amber' },
                { label: 'Hits', value: indexTrace.results.length, tone: 'emerald' },
              ]}
            />
            <PseudocodeTrace
              title="Sparse BM25 Inverted Index"
              lines={indexTrace.pseudocode}
              activeLine={indexTrace.results.length ? 5 : 2}
              explanation={
                indexTrace.steps.map(s => s.explanation).join(' ') || 'Enter query tokens.'
              }
            />
          </div>
        </WorkbenchGrid>
      )}
    </div>
  );
};
