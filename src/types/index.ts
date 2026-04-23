// définit la structure (les types) de ton système
import type { Node, Edge } from 'reactflow';

export type NodeType = 'llm' | 'vectorSearch' | 'webSearch' | 'tool' | 'conditional' | 'humanInput';

export interface NodeData {
  label: string;
  type: NodeType;
  config: Record<string, any>;
  description?: string;
}

export interface CustomNode extends Node {
  data: NodeData;
}

export interface NodeTemplate {
  type: NodeType;
  label: string;
  description: string;
  icon: string;
  color: string;
  defaultConfig: Record<string, any>;
  configSchema: ConfigField[];
}

export interface ConfigField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea' | 'boolean' | 'slider';
  defaultValue: any;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  description?: string;
}

export interface WorkflowState {
  nodes: CustomNode[];
  edges: Edge[];
  selectedNode: CustomNode | null;
  addNode: (node: CustomNode) => void;
  updateNode: (id: string, data: Partial<NodeData>) => void;
  deleteNode: (id: string) => void;
  setNodes: (nodes: CustomNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  setSelectedNode: (node: CustomNode | null) => void;
}
