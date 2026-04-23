import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { Trash2 } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { CustomNode as CustomNodeType } from '../../types';
import { nodeTemplates } from '../../nodes/templates';

export const CustomNode = memo(({ id, data, selected }: NodeProps<CustomNodeType['data']>) => {
  const { deleteNode, setSelectedNode } = useWorkflowStore();
  const template = nodeTemplates.find(t => t.type === data.type);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNode(id);
  };

  const handleClick = () => {
    setSelectedNode({ id, data, type: 'custom', position: { x: 0, y: 0 } } as CustomNodeType);
  };

  return (
    <div
      className={`node-base px-4 py-3 min-w-[200px] ${selected ? 'node-selected' : ''}`}
      style={{ borderColor: template?.color }}
      onClick={handleClick}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {template?.icon && (
            <img src={template.icon} alt="" className="w-6 h-6 object-contain" />
          )}
          <div>
            <div className="font-semibold text-sm">{data.label}</div>
            <div className="text-xs text-gray-500">{template?.description}</div>
          </div>
        </div>
        <button
          onClick={handleDelete}
          className="p-1 hover:bg-red-50 rounded text-red-500 transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Config preview */}
      <div className="text-xs text-gray-600 mt-2 space-y-1">
        {Object.entries(data.config).slice(0, 2).map(([key, value]) => (
          <div key={key} className="truncate">
            <span className="font-medium">{key}:</span>{' '}
            <span className="text-gray-500">{String(value).substring(0, 30)}</span>
          </div>
        ))}
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-gray-400"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-gray-400"
      />
    </div>
  );
});

CustomNode.displayName = 'CustomNode';
