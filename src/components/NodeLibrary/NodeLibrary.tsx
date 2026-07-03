import { useState } from 'react';
import { Layers, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { nodeTemplates } from '../../nodes/templates';
import { useWorkflowStore } from '../../store/workflowStore';

export const NodeLibrary = () => {
  const { addNode, nodes } = useWorkflowStore();
  const [isOpen, setIsOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const handleAddNode = (template: typeof nodeTemplates[0]) => {
    const newNode = {
      id: `${template.type}-${Date.now()}`,
      type: 'custom',
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 400 + 100
      },
      data: {
        label: template.label,
        type: template.type,
        config: { ...template.defaultConfig },
        description: template.description,
      },
    };
    addNode(newNode);
  };

  const filteredTemplates = nodeTemplates.filter(t => 
    t.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div 
      className={`relative h-full bg-white border-r border-slate-200 shadow-xl shadow-slate-200/40 transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] z-40 flex flex-col ${isOpen ? 'w-80' : 'w-0'}`}
    >
      {/* Bouton Toggle Flottant (attaché au bord droit du panneau) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-12 bg-white border border-slate-200 rounded-r-xl shadow-md flex items-center justify-center text-slate-400 hover:text-orange-600 hover:bg-slate-50 transition-colors z-50 group"
        title={isOpen ? 'Fermer la bibliothèque' : 'Ouvrir la bibliothèque'}
      >
        {isOpen ? (
          <ChevronLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
        ) : (
          <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
        )}
      </button>

      {/* Contenu du panneau (masqué si fermé) */}
      <div className={`flex flex-col h-full w-80 overflow-hidden ${isOpen ? 'opacity-100' : 'opacity-0'} transition-opacity duration-200`}>
        
        {/* Header avec Dégradé */}
        <div className="p-5 bg-gradient-to-br from-slate-50 to-white border-b border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <div className="p-1.5 bg-orange-100 text-orange-600 rounded-lg">
                <Layers size={18} />
              </div>
              Bibliothèque
            </div>
            <div className="px-2.5 py-0.5 bg-slate-100 text-slate-500 text-xs font-bold rounded-full">
              {nodeTemplates.length} outils
            </div>
          </div>

          {/* Barre de recherche */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={14} className="text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Rechercher un outil..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Liste des Nœuds */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-slate-200">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-400">Aucun outil trouvé.</div>
          ) : (
            filteredTemplates.map((template) => (
              <button
                key={template.type}
                onClick={() => handleAddNode(template)}
                title={template.description}
                className="w-full flex items-center gap-3 p-3 bg-white border border-slate-200 hover:border-orange-300 rounded-xl cursor-pointer shadow-sm hover:shadow-md hover:shadow-orange-500/10 transition-all duration-200 group text-left"
                style={{ borderLeftColor: template.color, borderLeftWidth: '4px' }}
              >
                {/* Icône */}
                <div 
                  className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg shadow-inner"
                  style={{ backgroundColor: `${template.color}15`, color: template.color }}
                >
                  <template.icon size={20} strokeWidth={2.5} />
                </div>

                {/* Textes */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-800 group-hover:text-orange-700 transition-colors truncate">
                    {template.label}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">
                    {template.description}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-xs text-slate-400 font-medium">
          Workspace : {nodes.length} nodes actifs
        </div>
      </div>
    </div>
  );
};
