import { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';

// 1. Importe tes templates ICI, une seule fois
import { nodeTemplates } from '../../nodes/templates';
import { useWorkflowStore } from '../../store/workflowStore';
import { CustomNode } from './CustomNode';

const nodeTypes = {
  custom: CustomNode,
};

export const Canvas = () => {

  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
  } = useWorkflowStore();

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: any) => {
      setSelectedNode(node);
    },
    [setSelectedNode]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  return (
    <div className="flex-1 h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        className="bg-transparent"
      >
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={16} 
          size={1.5} 
          color="#cbd5e1" 
        />
        <Controls 
          className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm rounded-lg overflow-hidden" 
        />
        <MiniMap
          nodeColor={(node) => {
            const template = nodeTemplates.find((t: any) => t.type === node.data.type);
            return template?.color || '#cbd5e1';
          }}
          maskColor="rgba(248, 250, 252, 0.7)"
          className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm rounded-xl"
        />
      </ReactFlow>
    </div>
  );
};
