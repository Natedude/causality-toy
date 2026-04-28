import { useCallback, useMemo } from 'react';
import {
  addEdge,
  Background,
  BackgroundVariant,
  Connection,
  Edge,
  MiniMap,
  Node,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import Inspector from './Inspector';
import { nodeTypes } from './NodeTypes';
import { SimNodeData } from '../simulation/simulate';

interface CanvasProps {
  nodes: Node<SimNodeData>[];
  edges: Edge[];
  selectedNodeId: string | null;
  activeEdgeIds: string[];
  onNodesChange: ReturnType<typeof useNodesState<SimNodeData>>[2];
  onEdgesChange: ReturnType<typeof useEdgesState>[2];
  setNodes: React.Dispatch<React.SetStateAction<Node<SimNodeData>[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
  onSelectNode: (id: string | null) => void;
  onAddNode: (kind: SimNodeData['kind']) => void;
  onRun: () => void;
  running: boolean;
}

function CanvasInner({
  nodes,
  edges,
  selectedNodeId,
  activeEdgeIds,
  onNodesChange,
  onEdgesChange,
  setNodes,
  setEdges,
  onSelectNode,
  onAddNode,
  onRun,
  running,
}: CanvasProps) {
  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const id = `e-${connection.source}-${connection.target}-${Date.now()}`;
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            id,
            type: 'smoothstep',
            animated: false,
            style: { strokeWidth: 4 },
          },
          eds,
        ),
      );
    },
    [setEdges],
  );

  const updateNodeData = (id: string, patch: Partial<SimNodeData>) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === id
          ? {
              ...node,
              data: {
                ...node.data,
                ...patch,
              },
            }
          : node,
      ),
    );
  };

  const decoratedEdges = useMemo(
    () =>
      edges.map((edge) => {
        const isActive = activeEdgeIds.includes(edge.id);
        return {
          ...edge,
          type: 'smoothstep',
          animated: isActive,
          className: isActive ? 'edge-active' : '',
          style: {
            strokeWidth: 4,
            stroke: isActive ? '#67f8d5' : '#7d89a5',
          },
        };
      }),
    [edges, activeEdgeIds],
  );

  return (
    <div className="app-shell">
      <div className="toolbar">
        <button onClick={() => onAddNode('stock')}>Add Stock</button>
        <button onClick={() => onAddNode('flow')}>Add Flow</button>
        <button onClick={() => onAddNode('variable')}>Add Variable</button>
      </div>

      <button className="run-button" onClick={onRun} disabled={running}>
        {running ? 'Running…' : 'Run 30 Steps'}
      </button>

      <div className="canvas-wrap">
        <ReactFlow
          nodes={nodes}
          edges={decoratedEdges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, node) => onSelectNode(node.id)}
          onPaneClick={() => onSelectNode(null)}
          fitView
          defaultEdgeOptions={{ type: 'smoothstep' }}
        >
          <Background variant={BackgroundVariant.Dots} color="#2a3246" gap={22} size={1.2} />
          <MiniMap pannable zoomable style={{ background: '#121826' }} />
        </ReactFlow>
      </div>

      <Inspector node={selectedNode} onUpdate={updateNodeData} />
    </div>
  );
}

export default function Canvas(props: CanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}
