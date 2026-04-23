import { useState, useEffect, useCallback, useRef } from 'react';
/* la barre a droite */
import { useWorkflowStore } from '../../store/workflowStore';
import { nodeTemplates } from '../../nodes/templates';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export const ConfigPanel = () => {
  const { selectedNode, updateNode, setSelectedNode } = useWorkflowStore();
  const [panelWidth, setPanelWidth] = useState(384); // Default 384px (w-96)
  const isResizing = useRef(false);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'col-resize';
  }, []);

  const stopResizing = useCallback(() => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'default';
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;

    // Calculate new width: window width - mouse X position
    const newWidth = window.innerWidth - e.clientX;

    // Constraints
    if (newWidth >= 300 && newWidth <= 800) {
      setPanelWidth(newWidth);
    }
  }, []);

  // Clean up
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', stopResizing);
    };
  }, [handleMouseMove, stopResizing]);

  if (!selectedNode) {
    return (
      <div
        style={{ width: panelWidth }}
        className="bg-white border-l border-gray-200 flex items-center justify-center relative transition-colors"
      >
        <div
          onMouseDown={startResizing}
          className="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-primary-400/30 transition-colors z-50 group"
          title="Redimensionner"
        >
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0.5 h-8 bg-gray-300 rounded-full group-hover:bg-primary-500 transition-colors" />
        </div>
        <div className="text-center text-gray-400 p-8">
          <div className="text-4xl mb-2">⚙️</div>
          <p className="text-sm">Sélectionnez un node pour le configurer</p>
        </div>
      </div>
    );
  }

  const template = nodeTemplates.find(t => t.type === selectedNode.data.type);

  const handleConfigChange = (fieldName: string, value: any) => {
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

  return (
    <div
      style={{ width: panelWidth }}
      className="bg-white border-l border-gray-200 overflow-y-auto relative flex flex-col h-full shadow-xl"
    >
      {/* Resize Handle */}
      <div
        onMouseDown={startResizing}
        className="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-primary-400/30 transition-colors z-50 group"
        title="Redimensionner"
      >
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0.5 h-8 bg-gray-300 rounded-full group-hover:bg-primary-500 transition-colors" />
      </div>

      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50/80 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center bg-white rounded-xl border border-gray-200 shadow-sm transition-transform hover:scale-105">
            {template?.icon && (
              typeof template.icon === 'string' && template.icon.length <= 2 ? (
                <span className="text-2xl">{template.icon}</span>
              ) : (
                <img src={template.icon} alt="" className="w-7 h-7 object-contain" />
              )
            )}
          </div>
          <div>
            <h3 className="font-bold text-gray-900 leading-tight">Configuration</h3>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
              {template?.label || 'Node'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-gray-400 hover:text-red-500"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Node Label */}
        <div className="p-4 border-b border-gray-100 bg-white/50">
          <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
            Nom de l'élément
          </label>
          <input
            type="text"
            value={selectedNode.data.label}
            onChange={(e) => handleLabelChange(e.target.value)}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm font-medium"
          />
        </div>

        {/* Configuration Fields */}
        <div className="p-4 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Paramètres de fonctionnement</h4>
          </div>

          {template?.configSchema.map((field) => (
            <div key={field.name} className="space-y-2 group">
              <label className="block text-sm font-semibold text-gray-700 group-hover:text-primary-600 transition-colors">
                {field.label}
              </label>

              {/* Text Input */}
              {field.type === 'text' && (
                <input
                  type="text"
                  value={selectedNode.data.config[field.name] || ''}
                  onChange={(e) => handleConfigChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all"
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
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all"
                />
              )}

              {/* Textarea */}
              {field.type === 'textarea' && (
                <textarea
                  value={selectedNode.data.config[field.name] || ''}
                  onChange={(e) => handleConfigChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all resize-none"
                />
              )}

              {/* Select */}
              {field.type === 'select' && (
                <select
                  value={selectedNode.data.config[field.name] || field.defaultValue}
                  onChange={(e) => handleConfigChange(field.name, e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-all outline-none"
                >
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}

              {/* Slider */}
              {field.type === 'slider' && (
                <div className="space-y-3 pt-2">
                  <input
                    type="range"
                    value={selectedNode.data.config[field.name] || field.defaultValue}
                    onChange={(e) => handleConfigChange(field.name, Number(e.target.value))}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    className="w-full accent-primary-600 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] text-gray-400 font-mono">VALEUR</span>
                    <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full border border-primary-100">
                      {selectedNode.data.config[field.name] || field.defaultValue}
                    </span>
                  </div>
                </div>
              )}

              {/* Boolean */}
              {field.type === 'boolean' && (
                <label className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-100 transition-all group/bool">
                  <span className="text-sm font-medium text-gray-700 group-hover/bool:text-gray-900 transition-colors">Activer cette option</span>
                  <div className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedNode.data.config[field.name] || false}
                      onChange={(e) => handleConfigChange(field.name, e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </div>
                </label>
              )}

              {field.description && (
                <p className="text-[11px] text-gray-400 font-medium px-1 italic"> {field.description}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Node Info */}
      <div className="p-4 border-t border-gray-100 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="text-[11px] text-gray-500">
          {/* <div className="flex items-center gap-2 font-bold mb-3 text-gray-400 uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Metadonnées
          </div> */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
              <div className="text-[9px] font-bold text-gray-400 uppercase">Référence ID</div>
              <div className="font-mono text-[10px] truncate">{selectedNode.id}</div>
            </div>
            <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
              <div className="text-[9px] font-bold text-gray-400 uppercase">Architecture</div>
              <div className="font-semibold text-gray-900 truncate">{template?.label}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
