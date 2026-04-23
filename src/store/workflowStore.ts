import { create } from 'zustand';
// 1. Les fonctions (sans le mot-clé type)
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges
} from 'reactflow';

// 2. Les types (avec le mot-clé type)
import type {
  Edge,
  Connection,
  NodeChange,
  EdgeChange
} from 'reactflow';

// Tes types locaux
import type { CustomNode, WorkflowState } from '../types';

export const useWorkflowStore = create<WorkflowState & {
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
}>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNode: null,

  addNode: (node: CustomNode) => {
    set({ nodes: [...get().nodes, node] });
  },

  // Dans ton workflowStore.ts

  updateNode: (id: string, data: Partial<CustomNode['data']>) => {
    set((state) => {
      // 1. On prépare les nouveaux nodes
      const newNodes = state.nodes.map((node) =>
        node.id === id
          ? { ...node, data: { ...node.data, ...data } }
          : node
      );

      // 2. On vérifie si le node qu'on modifie est celui qui est sélectionné
      const isSelected = state.selectedNode?.id === id;

      return {
        nodes: newNodes,
        // 3. Si c'est le cas, on met aussi à jour selectedNode avec les nouvelles data
        selectedNode: isSelected
          ? { ...state.selectedNode!, data: { ...state.selectedNode!.data, ...data } }
          : state.selectedNode,
      };
    });
  },

  deleteNode: (id: string) => {
    set({
      nodes: get().nodes.filter((node) => node.id !== id),
      edges: get().edges.filter((edge) => edge.source !== id && edge.target !== id),
      selectedNode: get().selectedNode?.id === id ? null : get().selectedNode,
    });
  },

  setNodes: (nodes: CustomNode[]) => {
    set({ nodes });
  },

  setEdges: (edges: Edge[]) => {
    set({ edges });
  },

  setSelectedNode: (node: CustomNode | null) => {
    set({ selectedNode: node });
  },

  onNodesChange: (changes: NodeChange[]) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes) as CustomNode[],
    });
  },

  onEdgesChange: (changes: EdgeChange[]) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },

  onConnect: (connection: Connection) => {
    set({
      edges: addEdge(connection, get().edges),
    });
  },
}));
