import { Edge, Node } from '@xyflow/react';

export type SimNodeKind = 'stock' | 'flow' | 'variable';

export interface SimNodeData {
  label: string;
  kind: SimNodeKind;
  value: number;
}

export interface SimulationStep {
  nodeValues: Record<string, number>;
  activeEdgeIds: string[];
}

const round = (value: number): number => Math.round(value * 100) / 100;

export function simulateStep(nodes: Node<SimNodeData>[], edges: Edge[]): SimulationStep {
  const values = Object.fromEntries(nodes.map((node) => [node.id, node.data.value]));
  const activeEdgeIds = new Set<string>();

  const flowEffects = new Map<string, number>();

  const flowNodes = nodes.filter((node) => node.data.kind === 'flow');

  for (const flow of flowNodes) {
    const incomingVars = edges.filter((edge) => edge.target === flow.id);
    const modifier = incomingVars.reduce((sum, edge) => {
      const sourceNode = nodes.find((node) => node.id === edge.source);
      if (!sourceNode || sourceNode.data.kind !== 'variable') {
        return sum;
      }
      activeEdgeIds.add(edge.id);
      return sum + sourceNode.data.value;
    }, 0);

    const effectiveRate = flow.data.value + modifier;

    const outgoingStocks = edges.filter((edge) => edge.source === flow.id);
    for (const edge of outgoingStocks) {
      const targetNode = nodes.find((node) => node.id === edge.target);
      if (!targetNode || targetNode.data.kind !== 'stock') {
        continue;
      }
      activeEdgeIds.add(edge.id);
      flowEffects.set(targetNode.id, (flowEffects.get(targetNode.id) ?? 0) + effectiveRate);
    }
  }

  for (const node of nodes) {
    if (node.data.kind === 'stock') {
      values[node.id] = round((values[node.id] ?? 0) + (flowEffects.get(node.id) ?? 0));
    } else {
      values[node.id] = round(values[node.id] ?? 0);
    }
  }

  return {
    nodeValues: values,
    activeEdgeIds: [...activeEdgeIds],
  };
}

export function simulateSequence(nodes: Node<SimNodeData>[], edges: Edge[], steps = 30): SimulationStep[] {
  const sequence: SimulationStep[] = [];
  let workingNodes = nodes.map((node) => ({
    ...node,
    data: { ...node.data },
  }));

  for (let i = 0; i < steps; i += 1) {
    const step = simulateStep(workingNodes, edges);
    sequence.push(step);

    workingNodes = workingNodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        value: step.nodeValues[node.id] ?? node.data.value,
      },
    }));
  }

  return sequence;
}
