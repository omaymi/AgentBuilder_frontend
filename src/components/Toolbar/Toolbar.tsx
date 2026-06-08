import { Play, Save, FolderOpen, Trash2, Download, Info, LogOut } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import { useNavigate } from 'react-router-dom';

// 1. La fonction utilitaire génératrice de code (en dehors du composant)
function generateLangGraphCode(nodes: any[], edges: any[]): string {
  return `# Code LangGraph généré automatiquement
from langgraph.graph import StateGraph
from typing import TypedDict, List

class AgentState(TypedDict):
    messages: List[str]
    data: dict

# Initialiser le graphe
workflow = StateGraph(AgentState)

# Ajouter les nodes
${nodes.map(node => `
def ${node.id.replace('-', '_')}(state: AgentState):
    """${node.data.label}"""
    # TODO: Implémenter la logique pour ${node.data.type}
    # Config: ${JSON.stringify(node.data.config)}
    return state

workflow.add_node("${node.id}", ${node.id.replace('-', '_')})
`).join('\n')}

# Ajouter les connexions
${edges.map(edge => `workflow.add_edge("${edge.source}", "${edge.target}")`).join('\n')}

# Compiler le graphe
app = workflow.compile()

# Exécuter
if __name__ == "__main__":
    result = app.invoke({
        "messages": [],
        "data": {}
    })
    print(result)
`;
}

// 2. L'interface pour les props
interface ToolbarProps {
  onReviewClick: () => void;
  agentId?: string;
}

// 3. Le composant principal
export const Toolbar = ({ onReviewClick, agentId }: ToolbarProps) => {
  const { nodes, edges, setNodes, setEdges } = useWorkflowStore();
  const navigate = useNavigate();

  const handleSave = () => {
    if (!agentId) {
      alert("Aucun agent sélectionné pour la sauvegarde !");
      return;
    }

    const workflow = {
      nodes,
      edges,
    };

    fetch(`http://localhost:8000/api/agents/${agentId}/graph`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(workflow),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Erreur de sauvegarde");
        return res.json();
      })
      .then((data) => {
        alert("Sauvegarde réussie !");
      })
      .catch((err) => {
        console.error("Erreur:", err);
        alert("Erreur lors de la sauvegarde du graphe.");
      });
  };

  const handleLoad = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const workflow = JSON.parse(event.target?.result as string);
            setNodes(workflow.nodes);
            setEdges(workflow.edges);
          } catch (error) {
            alert('Erreur lors du chargement du fichier');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleClear = () => {
    if (confirm('Êtes-vous sûr de vouloir effacer tout le workflow ?')) {
      setNodes([]);
      setEdges([]);
    }
  };

  const handleExport = () => {
    const pythonCode = generateLangGraphCode(nodes, edges);
    const blob = new Blob([pythonCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `langgraph_workflow.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportWorkflow = () => {
    const workflow = {
      nodes,
      edges,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(workflow, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow_${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };


  return (
    <div className="h-16 bg-white border-b border-gray-200 px-4 flex items-center justify-between">

      {/* Actions Left */}
      <div className="flex items-center gap-2">

        {/* BOUTON REVIEW & TEST (Ouvre le chat) */}
        <button
          onClick={onReviewClick}
          className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2.5 rounded-lg hover:bg-orange-700 transition-colors shadow-sm text-sm font-medium"
        >
          <Play size={16} />
          Review & Test
        </button>

        <div className="w-px h-8 bg-gray-300 mx-2" />

        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2.5 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm font-medium"
          title="Sauvegarder"
        >
          <Save size={16} />
          Sauvegarder
        </button>

        <button
          onClick={handleClear}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
          title="Effacer tout"
        >
          <Trash2 size={16} />
          Effacer
        </button>

        <div className="text-xs text-gray-600 bg-gray-50 px-4 py-2.5 rounded-lg flex items-center font-medium">
          <Info size={16} className="mr-2" />
          {nodes.length} nodes • {edges.length} connexions
        </div>
      </div>

      {/* Actions Right */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleLoad}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
          title="Charger"
        >
          <FolderOpen size={16} />
          Charger Workflow
        </button>

        <button
          onClick={handleExportWorkflow}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
          title="Exporter Workflow en JSON"
        >
          <Download size={16} />
          Export Workflow
        </button>
      </div>
    </div>
  );
};