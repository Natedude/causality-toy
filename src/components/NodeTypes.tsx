import { memo } from 'react';
import { Handle, NodeProps, Position } from '@xyflow/react';
import { SimNodeData } from '../simulation/simulate';

const fmt = (value: number): string => value.toFixed(2).replace(/\.00$/, '');

function BaseNode({ data, selected }: NodeProps<SimNodeData>) {
  return (
    <div className={`sim-node sim-node--${data.kind} ${selected ? 'is-selected' : ''}`}>
      <Handle type="target" position={Position.Left} className="sim-handle" />
      <div className="sim-node__header">{data.kind.toUpperCase()}</div>
      <div className="sim-node__label">{data.label}</div>
      <div className="sim-node__value">{fmt(data.value)}</div>
      <Handle type="source" position={Position.Right} className="sim-handle" />
    </div>
  );
}

export const nodeTypes = {
  stock: memo(BaseNode),
  flow: memo(BaseNode),
  variable: memo(BaseNode),
};
