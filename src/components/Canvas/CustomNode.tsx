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
      className={`relative bg-white rounded-2xl min-w-[260px] transition-all duration-200 shadow-sm border-2 overflow-hidden group ${
        selected ? 'ring-4 shadow-xl scale-[1.02] z-50' : 'hover:shadow-md hover:border-slate-300'
      }`}
      style={{ 
        borderColor: selected ? template?.color : '#e2e8f0',
        boxShadow: selected ? `0 0 0 4px ${template?.color}20, 0 10px 15px -3px rgba(0, 0, 0, 0.1)` : undefined
      }}
      onClick={handleClick}
    >
      {/* Top colored border indicator */}
      <div 
        className="absolute top-0 left-0 w-full h-1.5 opacity-90"
        style={{ backgroundColor: template?.color }}
      />

      <div className="px-5 py-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {template?.icon && (
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center shadow-inner"
                style={{ backgroundColor: `${template.color}15`, color: template.color }}
              >
                <template.icon size={20} strokeWidth={2.5} />
              </div>
            )}
            <div>
              <div className="font-bold text-slate-800 text-sm">{data.label}</div>
              <div className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5 max-w-[140px] truncate">
                {template?.description}
              </div>
            </div>
          </div>
          <button
            onClick={handleDelete}
            className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
            title="Supprimer le nœud"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {/* Config preview */}
        {Object.keys(data.config).length > 0 && (
          <div className="text-[11px] mt-3 pt-3 border-t border-slate-100 space-y-1.5 bg-slate-50/50 rounded-lg p-2.5">
            {Object.entries(data.config).slice(0, 2).map(([key, value]) => (
              <div key={key} className="flex justify-between items-center gap-2">
                <span className="font-semibold text-slate-500">{key}</span>
                <span className="text-slate-700 bg-white px-1.5 py-0.5 rounded border border-slate-200 shadow-sm truncate max-w-[100px]" title={String(value)}>
                  {String(value)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-5 !bg-slate-300 !border-2 !border-white !rounded-sm transition-colors hover:!bg-orange-400"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-5 !bg-slate-300 !border-2 !border-white !rounded-sm transition-colors hover:!bg-orange-400"
      />
    </div>
  );
});

CustomNode.displayName = 'CustomNode';
