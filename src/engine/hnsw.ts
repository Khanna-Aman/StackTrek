export type ClusterName = 'Retrieval' | 'Ranking' | 'Graphs' | 'Systems';

export interface HnswPoint {
  id: number;
  x: number;
  y: number;
  cluster: ClusterName;
  maxLayer: number; // 0, 1, or 2
}

export interface HnswEdge {
  from: number;
  to: number;
}

export interface HnswGraph {
  points: HnswPoint[];
  edgesByLayer: [HnswEdge[], HnswEdge[], HnswEdge[]];
  entryPointId: number;
}

export interface HnswFrame {
  layer: 0 | 1 | 2;
  currentId: number;
  visitedIds: number[];
  frontierIds: number[];
  hopTrail: { from: number; to: number; layer: 0 | 1 | 2 }[];
  layerDrops: { nodeId: number; fromLayer: 2 | 1; toLayer: 1 | 0 }[];
  bestIds: number[];
  distanceEvals: number;
  phase: 'entry' | 'greedy-hop' | 'drop-layer' | 'beam-search' | 'done';
  codeLine: number;
  explanation: string;
}

export interface HnswSearchTrace {
  frames: HnswFrame[];
  pseudocode: string[];
  retrievedIds: number[];
  exactTopKIds: number[];
  recallAtK: number;
  distanceEvals: number;
  bruteForceEvals: number;
}

function sqDist(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function buildDemoHnswGraph(): HnswGraph {
  // Deterministic 36-node 2D embedding space across 4 semantic clusters
  const clusterSpecs: {
    cluster: ClusterName;
    cx: number;
    cy: number;
    offsets: [number, number, number][]; // [dx, dy, maxLayer]
  }[] = [
    {
      cluster: 'Retrieval',
      cx: 22,
      cy: 26,
      offsets: [
        [0, 0, 2],
        [-10, -11, 1],
        [9, -12, 0],
        [-13, 6, 0],
        [8, 10, 1],
        [-4, 15, 0],
        [14, 1, 0],
        [-14, -3, 0],
        [3, -15, 0],
      ],
    },
    {
      cluster: 'Ranking',
      cx: 76,
      cy: 24,
      offsets: [
        [-1, 1, 2],
        [-11, -10, 1],
        [10, -9, 0],
        [-12, 9, 0],
        [8, 11, 1],
        [0, -14, 0],
        [13, 2, 0],
        [-5, 14, 0],
        [12, -13, 0],
      ],
    },
    {
      cluster: 'Graphs',
      cx: 26,
      cy: 75,
      offsets: [
        [1, -1, 2],
        [-10, -9, 1],
        [11, -8, 1],
        [-13, 7, 0],
        [9, 10, 0],
        [-3, 13, 0],
        [14, 3, 0],
        [-14, -1, 0],
        [2, -14, 0],
      ],
    },
    {
      cluster: 'Systems',
      cx: 74,
      cy: 74,
      offsets: [
        [-2, -2, 2],
        [10, -10, 1],
        [-11, -8, 1],
        [12, 8, 0],
        [-9, 11, 0],
        [2, 14, 0],
        [-14, 3, 0],
        [14, -2, 0],
        [-2, -13, 0],
      ],
    },
  ];

  const points: HnswPoint[] = [];
  let idCounter = 0;
  for (const spec of clusterSpecs) {
    for (const [dx, dy, maxLayer] of spec.offsets) {
      points.push({
        id: idCounter++,
        x: Math.max(6, Math.min(94, spec.cx + dx)),
        y: Math.max(8, Math.min(92, spec.cy + dy)),
        cluster: spec.cluster,
        maxLayer,
      });
    }
  }
  // Elevate one bridge node in layer 2 to connect across clusters cleanly
  points[4].maxLayer = 2;

  const buildLayerEdges = (layer: 0 | 1 | 2, degree: number): HnswEdge[] => {
    const layerPts = points.filter(p => p.maxLayer >= layer);
    const edgeSet = new Set<string>();
    const edges: HnswEdge[] = [];
    for (const p of layerPts) {
      const neighbors = layerPts
        .filter(q => q.id !== p.id)
        .sort((a, b) => sqDist(p.x, p.y, a.x, a.y) - sqDist(p.x, p.y, b.x, b.y))
        .slice(0, degree);
      for (const n of neighbors) {
        const key = p.id < n.id ? `${p.id}-${n.id}` : `${n.id}-${p.id}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push({ from: p.id, to: n.id });
        }
      }
    }
    return edges;
  };

  return {
    points,
    edgesByLayer: [
      buildLayerEdges(0, 4),
      buildLayerEdges(1, 3),
      buildLayerEdges(2, 3),
    ],
    entryPointId: 0,
  };
}

export function traceHNSWSearch(
  graph: HnswGraph,
  query: { x: number; y: number },
  k = 4,
  efSearch = 8
): HnswSearchTrace {
  const safeK = Math.max(1, Math.min(8, k));
  const safeEf = Math.max(safeK, Math.min(16, efSearch));
  const pseudocode = [
    'curr = entry_point  // top express layer L2',
    'for layer = 2 down to 1:',
    '    greedily hop to closer neighbor at layer',
    'candidates = min_heap([(dist(curr), curr)])  // L0',
    'expand best unvisited neighbors up to efSearch',
    'return top K closest vectors',
  ];

  const byId = new Map(graph.points.map(p => [p.id, p]));
  const adjForLayer = (layer: 0 | 1 | 2) => {
    const map = new Map<number, number[]>();
    for (const p of graph.points) {
      if (p.maxLayer >= layer) map.set(p.id, []);
    }
    for (const e of graph.edgesByLayer[layer]) {
      map.get(e.from)?.push(e.to);
      map.get(e.to)?.push(e.from);
    }
    return map;
  };

  const evaluated = new Set<number>();
  const distCache = new Map<number, number>();
  const distToQuery = (id: number): number => {
    if (!evaluated.has(id)) {
      evaluated.add(id);
      const pt = byId.get(id)!;
      distCache.set(id, sqDist(pt.x, pt.y, query.x, query.y));
    }
    return distCache.get(id)!;
  };

  const hopTrail: HnswFrame['hopTrail'] = [];
  const layerDrops: HnswFrame['layerDrops'] = [];
  const frames: HnswFrame[] = [];
  let currId = graph.entryPointId;
  distToQuery(currId);

  frames.push({
    layer: 2,
    currentId: currId,
    visitedIds: [currId],
    frontierIds: [],
    hopTrail: [],
    layerDrops: [],
    bestIds: [currId],
    distanceEvals: evaluated.size,
    phase: 'entry',
    codeLine: 0,
    explanation: `Enter HNSW at coarse Layer 2 node #${currId} (${byId.get(currId)?.cluster}).`,
  });

  // Greedy descent on upper layers 2 -> 1
  for (const layer of [2, 1] as const) {
    const adj = adjForLayer(layer);
    let improved = true;
    while (improved) {
      improved = false;
      const currDist = distToQuery(currId);
      let bestNeighbor = currId;
      let bestDist = currDist;

      for (const nid of adj.get(currId) ?? []) {
        const d = distToQuery(nid);
        if (d < bestDist) {
          bestDist = d;
          bestNeighbor = nid;
        }
      }

      if (bestNeighbor !== currId) {
        hopTrail.push({ from: currId, to: bestNeighbor, layer });
        currId = bestNeighbor;
        improved = true;
        frames.push({
          layer,
          currentId: currId,
          visitedIds: Array.from(evaluated),
          frontierIds: [],
          hopTrail: [...hopTrail],
          layerDrops: [...layerDrops],
          bestIds: [currId],
          distanceEvals: evaluated.size,
          phase: 'greedy-hop',
          codeLine: 2,
          explanation: `Layer ${layer} greedy hop -> node #${currId} (closer to query).`,
        });
      }
    }

    layerDrops.push({ nodeId: currId, fromLayer: layer, toLayer: (layer - 1) as 1 | 0 });
    frames.push({
      layer: (layer - 1) as 1 | 0,
      currentId: currId,
      visitedIds: Array.from(evaluated),
      frontierIds: [],
      hopTrail: [...hopTrail],
      layerDrops: [...layerDrops],
      bestIds: [currId],
      distanceEvals: evaluated.size,
      phase: 'drop-layer',
      codeLine: 1,
      explanation: `Local minimum at Layer ${layer} (#${currId}) — drop down to Layer ${layer - 1}.`,
    });
  }

  // Layer 0 beam search (efSearch)
  const adj0 = adjForLayer(0);
  const expanded0 = new Set<number>();
  const candidates: { id: number; d: number }[] = [{ id: currId, d: distToQuery(currId) }];
  const bestPool: { id: number; d: number }[] = [{ id: currId, d: distToQuery(currId) }];
  const seenInPool = new Set<number>([currId]);

  while (candidates.length > 0) {
    candidates.sort((a, b) => a.d - b.d);
    const c = candidates.shift()!;
    bestPool.sort((a, b) => a.d - b.d);
    const worstInPool = bestPool[Math.min(bestPool.length - 1, safeEf - 1)]?.d ?? Infinity;
    if (bestPool.length >= safeEf && c.d > worstInPool) break;

    if (expanded0.has(c.id)) continue;
    expanded0.add(c.id);

    for (const nid of adj0.get(c.id) ?? []) {
      const nd = distToQuery(nid);
      if (!seenInPool.has(nid)) {
        seenInPool.add(nid);
        if (bestPool.length < safeEf || nd < worstInPool) {
          candidates.push({ id: nid, d: nd });
          bestPool.push({ id: nid, d: nd });
          hopTrail.push({ from: c.id, to: nid, layer: 0 });
        }
      }
    }

    bestPool.sort((a, b) => a.d - b.d);
    if (bestPool.length > safeEf) bestPool.length = safeEf;

    frames.push({
      layer: 0,
      currentId: c.id,
      visitedIds: Array.from(evaluated),
      frontierIds: candidates.map(x => x.id),
      hopTrail: [...hopTrail],
      layerDrops: [...layerDrops],
      bestIds: bestPool.slice(0, safeK).map(x => x.id),
      distanceEvals: evaluated.size,
      phase: 'beam-search',
      codeLine: 4,
      explanation: `Layer 0 beam expand #${c.id} (evals=${evaluated.size}/${graph.points.length}).`,
    });
  }

  const retrievedIds = bestPool
    .sort((a, b) => a.d - b.d)
    .slice(0, safeK)
    .map(x => x.id);

  const exactTopKIds = [...graph.points]
    .sort((a, b) => sqDist(a.x, a.y, query.x, query.y) - sqDist(b.x, b.y, query.x, query.y))
    .slice(0, safeK)
    .map(p => p.id);

  const exactSet = new Set(exactTopKIds);
  const hits = retrievedIds.filter(id => exactSet.has(id)).length;
  const recallAtK = Number((hits / safeK).toFixed(2));

  frames.push({
    layer: 0,
    currentId: retrievedIds[0] ?? currId,
    visitedIds: Array.from(evaluated),
    frontierIds: [],
    hopTrail: [...hopTrail],
    layerDrops: [...layerDrops],
    bestIds: retrievedIds,
    distanceEvals: evaluated.size,
    phase: 'done',
    codeLine: 5,
    explanation: `Done: Top-${safeK} found with ${evaluated.size}/${graph.points.length} distance evals · Recall@${safeK}=${Math.round(recallAtK * 100)}%.`,
  });

  return {
    frames,
    pseudocode,
    retrievedIds,
    exactTopKIds,
    recallAtK,
    distanceEvals: evaluated.size,
    bruteForceEvals: graph.points.length,
  };
}
