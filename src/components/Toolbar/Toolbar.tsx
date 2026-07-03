import { Play, Save, FolderOpen, Trash2, Download } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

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
      .then(() => {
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

  return (
    <div className="h-14 glass dark:glass-dark rounded-full px-4 flex items-center justify-between gap-6 transition-all shadow-2xl shadow-black/40 animate-fade-in border border-zinc-200 dark:border-zinc-700/60">

      {/* Gauche : Boutons d'Action Principaux */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onReviewClick}
          className="btn-shimmer group flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white rounded-full transition-all active:scale-95 text-sm font-semibold shadow-lg shadow-orange-600/30 dark:shadow-orange-500/20"
        >
          <Play size={14} className="fill-white group-hover:scale-110 transition-transform duration-300" />
          <span>Revue & Test</span>
        </button>
        <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-1.5" />

        <button
          onClick={handleSave}
          className="group flex items-center gap-2 px-3 py-1.5 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-all active:scale-95 text-sm font-medium"
          title="Sauvegarder"
        >
          <Save size={16} className="group-hover:scale-110 transition-transform duration-300" />
          <span>Sauvegarder</span>
        </button>
      </div>

      {/* Centre : Stats (Minimaliste) */}
      <div className="hidden md:flex items-center gap-3 px-3 py-1 bg-zinc-100/50 dark:bg-zinc-900/50 rounded-full border border-zinc-200/50 dark:border-zinc-800/50 text-xs font-medium text-zinc-600 dark:text-zinc-400 shadow-inner">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
          </span>
          <span className="text-zinc-900 dark:text-zinc-100 font-bold">{nodes.length}</span> nodes
        </div>
        <div className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700"></div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]"></span>
          <span className="text-zinc-900 dark:text-zinc-100 font-bold">{edges.length}</span> liens
        </div>
      </div>

      {/* Droite : Import/Export et Reset */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={handleLoad}
          className="flex items-center justify-center p-2 text-zinc-500 dark:text-zinc-400 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-500/10 rounded-full transition-colors group"
          title="Charger workflow"
        >
          <FolderOpen size={16} className="group-hover:scale-110 transition-transform duration-300" />
        </button>

        <button
          onClick={handleExport}
          className="flex items-center justify-center p-2 text-zinc-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-full transition-colors group"
          title="Exporter workflow"
        >
          <Download size={16} className="group-hover:scale-110 transition-transform duration-300" />
        </button>

        <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-800 mx-1" />

        <button
          onClick={handleClear}
          className="flex items-center justify-center p-2 text-zinc-400 dark:text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-full transition-colors group"
          title="Effacer tout"
        >
          <Trash2 size={16} className="group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300" />
        </button>
      </div>

    </div>
  );
};