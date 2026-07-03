import { useState, useEffect } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { nodeTemplates } from '../../nodes/templates';
import { X, Settings2, Database, Zap, Clock, Layers } from 'lucide-react';

export const ConfigPanel = () => {
  const { selectedNode, updateNode, setSelectedNode } = useWorkflowStore();
  
  const [existingCollections, setExistingCollections] = useState<string[]>([]);
  const [selectedCollectionOption, setSelectedCollectionOption] = useState<string>('');
  const [retrievalMethod, setRetrievalMethod] = useState<string>('bge_reranker');

  useEffect(() => {
    if (selectedNode?.data.type === 'vectorSearch') {
      fetch('http://localhost:8000/api/vectors/collections')
        .then(res => res.json())
        .then(data => {
          setExistingCollections(data.collections || []);
          if (selectedNode.data.config?.collection) {
            setSelectedCollectionOption(selectedNode.data.config.collection);
          } else if (data.collections && data.collections.length > 0) {
            setSelectedCollectionOption(data.collections[0]);
            handleConfigChange('collection', data.collections[0]);
          }
          // Restore saved retrieval method
          if (selectedNode.data.config?.retrievalMethod) {
            setRetrievalMethod(selectedNode.data.config.retrievalMethod);
          }
        })
        .catch(err => console.error('Erreur chargement collections', err));
    }
  }, [selectedNode?.data.type]);

  if (!selectedNode) return null;

  const template = nodeTemplates.find(t => t.type === selectedNode.data.type);

  const handleConfigChange = (fieldName: string, value: unknown) => {
    updateNode(selectedNode.id, {
      ...selectedNode.data,
      config: {
        ...selectedNode.data.config,
        [fieldName]: value,
      },
    });
  };

  const handleLabelChange = (value: string) => {
    updateNode(selectedNode.id, {
      ...selectedNode.data,
      label: value
    });
  };

  const handleCollectionOptionChange = (val: string) => {
    setSelectedCollectionOption(val);
    handleConfigChange('collection', val);
  };

  const handleRetrievalMethodChange = (method: string) => {
    setRetrievalMethod(method);
    handleConfigChange('retrievalMethod', method);
  };



  // Empêcher la fermeture quand on clique dans la modale
  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div 
      className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200"
      onClick={handleModalClick}
    >
      {/* Header */}
      <div className="p-5 border-b border-slate-100 bg-white sticky top-0 z-10 flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 flex items-center justify-center rounded-xl border shadow-sm"
            style={{ 
              backgroundColor: `${template?.color || '#cbd5e1'}15`, 
              borderColor: `${template?.color || '#cbd5e1'}30`,
              color: template?.color || '#64748b'
            }}
          >
            {template?.icon && (
              <template.icon size={24} strokeWidth={2.5} />
            )}
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg leading-none mb-1">Configuration</h3>
            <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Settings2 size={12} />
              {template?.label || 'Node'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-700"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
        
        {/* Nom du nœud */}
        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Identifiant du Nœud
          </label>
          <input
            type="text"
            value={selectedNode.data.label}
            onChange={(e) => handleLabelChange(e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium text-slate-700 shadow-sm"
          />
        </div>

        {/* Section spécifique Vector Search */}
        {selectedNode.data.type === 'vectorSearch' && (
          <div className="p-5 border-b border-orange-100 bg-orange-50/30">
            <h4 className="text-sm font-bold text-orange-900 mb-4 flex items-center gap-2">
              <Database size={16} className="text-orange-600" />
              Base de Données Vectorielle
            </h4>

            <div className="space-y-5">
              {/* Collection selector */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Collection à utiliser
                </label>
                {existingCollections.length === 0 ? (
                  <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700 font-medium">
                    <span>⚠</span>
                    Aucune collection disponible. Créez-en une depuis la page
                    <span className="font-bold">Gestion des Données</span>.
                  </div>
                ) : (
                  <select
                    value={selectedCollectionOption}
                    onChange={(e) => handleCollectionOptionChange(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm shadow-sm font-medium"
                  >
                    {existingCollections.map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Retrieval method */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Méthode de récupération
                </label>
                <div className="space-y-2">
                  {[
                    {
                      key: 'bge_reranker',
                      icon: <Zap size={16} />,
                      label: 'BGE Reranker v2-m3',
                      badge: 'Rapide',
                      badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
                      desc: 'Reranking neuronal léger. Bon équilibre précision / vitesse.',
                    },
                    {
                      key: 'rrf',
                      icon: <Layers size={16} />,
                      label: 'Fusion par Rang Réciproque (RRF)',
                      badge: 'Très précis · ~14s',
                      badgeColor: 'bg-violet-100 text-violet-700 border-violet-200',
                      desc: 'Combine recherche dense + sparse. Performances maximales.',
                    },
                    {
                      key: 'contextual_hybrid',
                      icon: <Clock size={16} />,
                      label: 'Élagage contextuel hybride',
                      badge: 'Précis & rapide',
                      badgeColor: 'bg-blue-100 text-blue-700 border-blue-200',
                      desc: 'Filtre les chunks par pertinence contextuelle avant renvoi.',
                    },
                  ].map(opt => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleRetrievalMethodChange(opt.key)}
                      className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                        retrievalMethod === opt.key
                          ? 'border-orange-400 bg-orange-50/80 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-orange-200 hover:bg-orange-50/30'
                      }`}
                    >
                      {/* Radio dot */}
                      <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        retrievalMethod === opt.key ? 'border-orange-500' : 'border-slate-300'
                      }`}>
                        {retrievalMethod === opt.key && (
                          <div className="w-2 h-2 rounded-full bg-orange-500" />
                        )}
                      </div>
                      {/* Icon */}
                      <div className={`mt-0.5 shrink-0 ${
                        retrievalMethod === opt.key ? 'text-orange-600' : 'text-slate-400'
                      }`}>
                        {opt.icon}
                      </div>
                      {/* Text */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-slate-800">{opt.label}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${opt.badgeColor}`}>
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{opt.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Champs de configuration Standards */}
        <div className="p-5 space-y-6">
          <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Settings2 size={16} className="text-slate-500" />
            Configuration du Nœud
          </h4>
          
          {template?.configSchema
            .filter(field => !(selectedNode.data.type === 'vectorSearch' && field.name === 'collection')) // On cache le champ collection standard
            .map((field) => (
            <div key={field.name} className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                {field.label}
              </label>

              {/* Text Input */}
              {field.type === 'text' && (
                <input
                  type="text"
                  value={selectedNode.data.config[field.name] || ''}
                  onChange={(e) => handleConfigChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm transition-all shadow-sm placeholder:text-slate-400"
                />
              )}

              {/* Number Input */}
              {field.type === 'number' && (
                <input
                  type="number"
                  value={selectedNode.data.config[field.name] || field.defaultValue}
                  onChange={(e) => handleConfigChange(field.name, Number(e.target.value))}
                  min={field.min}
                  max={field.max}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm transition-all shadow-sm"
                />
              )}

              {/* Textarea */}
              {field.type === 'textarea' && (
                <textarea
                  value={selectedNode.data.config[field.name] || ''}
                  onChange={(e) => handleConfigChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  rows={4}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm transition-all shadow-sm resize-y"
                />
              )}

              {/* Select */}
              {field.type === 'select' && (
                <div className="relative">
                  <select
                    value={selectedNode.data.config[field.name] || field.defaultValue}
                    onChange={(e) => handleConfigChange(field.name, e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm transition-all shadow-sm appearance-none"
                  >
                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    ▼
                  </div>
                </div>
              )}

              {/* Slider */}
              {field.type === 'slider' && (
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400 font-mono">{(field.min || 0)}</span>
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">
                      {selectedNode.data.config[field.name] || field.defaultValue}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{(field.max || 100)}</span>
                  </div>
                  <input
                    type="range"
                    value={selectedNode.data.config[field.name] || field.defaultValue}
                    onChange={(e) => handleConfigChange(field.name, Number(e.target.value))}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    className="w-full accent-orange-600 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer"
                  />
                </div>
              )}

              {/* Boolean / Toggle */}
              {field.type === 'boolean' && (
                <label className="flex items-center justify-between p-3 mt-1 bg-white border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors shadow-sm">
                  <span className="text-sm font-medium text-slate-700">Activer</span>
                  <div className="relative inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedNode.data.config[field.name] || false}
                      onChange={(e) => handleConfigChange(field.name, e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-600"></div>
                  </div>
                </label>
              )}

              {field.description && (
                <p className="text-xs text-slate-500 pt-1 leading-relaxed"> {field.description}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
