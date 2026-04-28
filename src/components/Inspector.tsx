import { ChangeEvent } from 'react';
import { Node } from '@xyflow/react';
import { SimNodeData } from '../simulation/simulate';

interface InspectorProps {
  node: Node<SimNodeData> | null;
  onUpdate: (id: string, patch: Partial<SimNodeData>) => void;
}

export default function Inspector({ node, onUpdate }: InspectorProps) {
  if (!node) {
    return (
      <aside className="inspector empty">
        <h3>Inspector</h3>
        <p>Select a node to edit its values.</p>
      </aside>
    );
  }

  const onLabelChange = (event: ChangeEvent<HTMLInputElement>) => {
    onUpdate(node.id, { label: event.target.value });
  };

  const onValueChange = (event: ChangeEvent<HTMLInputElement>) => {
    onUpdate(node.id, { value: Number(event.target.value) });
  };

  return (
    <aside className="inspector">
      <h3>Inspector</h3>
      <div className="field">
        <label htmlFor="label">Label</label>
        <input id="label" value={node.data.label} onChange={onLabelChange} />
      </div>
      <div className="field">
        <label htmlFor="value">{node.data.kind === 'flow' ? 'Rate' : 'Value'}</label>
        <input id="value" type="number" step="0.1" value={node.data.value} onChange={onValueChange} />
      </div>
    </aside>
  );
}
