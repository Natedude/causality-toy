import { useMemo, useRef, useState } from 'react';
import { Edge, Node, useEdgesState, useNodesState } from '@xyflow/react';
import Canvas from './components/Canvas';
import { simulateSequence, SimNodeData } from './simulation/simulate';

const initialNodes: Node<SimNodeData>[] = [
  {
    id: 'stock-energy',
    type: 'stock',
    position: { x: 300, y: 150 },
    data: { label: 'Energy', kind: 'stock', value: 20 },
  },
  {
    id: 'flow-rest',
    type: 'flow',
    position: { x: 520, y: 220 },
    data: { label: 'Rest', kind: 'flow', value: 2 },
  },
  {
    id: 'var-motivation',
    type: 'variable',
    position: { x: 330, y: 360 },
    data: { label: 'Motivation', kind: 'variable', value: 1 },
  },
  {
    id: 'stock-output',
    type: 'stock',
    position: { x: 770, y: 160 },
    data: { label: 'Output', kind: 'stock', value: 4 },
  },
  {
    id: 'flow-work',
    type: 'flow',
    position: { x: 610, y: 80 },
    data: { label: 'Work', kind: 'flow', value: 1.5 },
  },
];

const initialEdges: Edge[] = [
  { id: 'e-motivation-work', source: 'var-motivation', target: 'flow-work', type: 'smoothstep' },
  { id: 'e-work-output', source: 'flow-work', target: 'stock-output', type: 'smoothstep' },
  { id: 'e-rest-energy', source: 'flow-rest', target: 'stock-energy', type: 'smoothstep' },
  { id: 'e-motivation-rest', source: 'var-motivation', target: 'flow-rest', type: 'smoothstep' },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState<SimNodeData>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeEdgeIds, setActiveEdgeIds] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const idCounter = useRef(0);

  const kindCounts = useMemo(() => {
    return nodes.reduce(
      (acc, node) => {
        acc[node.data.kind] += 1;
        return acc;
      },
      { stock: 0, flow: 0, variable: 0 },
    );
  }, [nodes]);

  const addNode = (kind: SimNodeData['kind']) => {
    idCounter.current += 1;
    const count = kindCounts[kind] + 1;
    const id = `${kind}-${Date.now()}-${idCounter.current}`;

    const labels = {
      stock: `Stock ${count}`,
      flow: `Flow ${count}`,
      variable: `Variable ${count}`,
    };

    const newNode: Node<SimNodeData> = {
      id,
      type: kind,
      position: {
        x: 220 + ((idCounter.current * 110) % 500),
        y: 120 + ((idCounter.current * 90) % 360),
      },
      data: {
        label: labels[kind],
        kind,
        value: kind === 'stock' ? 10 : 1,
      },
    };

    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(id);
  };

  const runThirtySteps = async () => {
    if (running) return;
    setRunning(true);

    const sequence = simulateSequence(nodes, edges, 30);

    for (const step of sequence) {
      setNodes((prev) =>
        prev.map((node) => ({
          ...node,
          data: {
            ...node.data,
            value: step.nodeValues[node.id] ?? node.data.value,
          },
        })),
      );
      setActiveEdgeIds(step.activeEdgeIds);
      await wait(140);
    }

    setActiveEdgeIds([]);
    setRunning(false);
  };

  return (
    <Canvas
      nodes={nodes}
      edges={edges}
      selectedNodeId={selectedNodeId}
      activeEdgeIds={activeEdgeIds}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      setNodes={setNodes}
      setEdges={setEdges}
      onSelectNode={setSelectedNodeId}
      onAddNode={addNode}
      onRun={runThirtySteps}
      running={running}
    />
  );
}
