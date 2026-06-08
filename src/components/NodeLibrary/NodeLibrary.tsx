import { useState } from 'react';
import { ChevronUp, ChevronDown, Layers } from 'lucide-react';
import { nodeTemplates } from '../../nodes/templates';
import { useWorkflowStore } from '../../store/workflowStore';

export const NodeLibrary = () => {
  const { addNode, nodes } = useWorkflowStore();
  const [isOpen, setIsOpen] = useState(false);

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

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'none',
        overflow: 'hidden',
        width: '100%',
      }}
    >
      {/* Toggle Button */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'auto',
        }}
      >
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 20px',
            background: isOpen
              ? 'linear-gradient(135deg, #1e293b, #0f172a)'
              : 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            color: 'white',
            border: 'none',
            borderRadius: '12px 12px 0 0',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 600,
            letterSpacing: '0.03em',
            boxShadow: '0 -4px 16px rgba(0,0,0,0.2)',
            transition: 'all 0.2s ease',
          }}
        >
          <Layers size={15} />
          Bibliothèque de Nodes
          <span
            style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '999px',
              padding: '1px 8px',
              fontSize: '11px',
            }}
          >
            {nodeTemplates.length}
          </span>
          {isOpen ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </button>
      </div>

      {/* Sliding Panel */}
      <div
        style={{
          maxHeight: isOpen ? '400px' : '0px',
          overflowY: 'auto',    /* Permet le défilement haut-bas si jamais le nombre de nodes grandit */
          overflowX: 'hidden',  /* Bloque strictement le défilement gauche-droite */
          transition: 'max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: isOpen ? 'auto' : 'none',
          background: 'linear-gradient(180deg, #f8fafc, #ffffff)',
          borderTop: '1px solid #e2e8f0',
          boxShadow: '0 -8px 32px rgba(0,0,0,0.12)',
        }}
      >
        {/* Stats bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 20px',
            borderBottom: '1px solid #f1f5f9',
            fontSize: '11px',
            color: '#94a3b8',
          }}
        >
          <span>Cliquez pour ajouter au canvas</span>
          <span>
            📊 <strong>{nodes.length}</strong> nodes sur le canvas
          </span>
        </div>

        {/* Grid node list */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: '10px',
            padding: '12px 20px',
            justifyContent: 'flex-start',
            overflow: 'visible',
          }}
        >
          {nodeTemplates.map((template) => (
            <button
              key={template.type}
              onClick={() => handleAddNode(template)}
              title={template.description}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 14px',
                background: 'white',
                border: `2px solid #e2e8f0`,
                borderTop: `3px solid ${template.color}`,
                borderRadius: '10px',
                cursor: 'pointer',
                minWidth: '100px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                transition: 'all 0.18s ease',
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                el.style.transform = 'translateY(-3px)';
                el.style.boxShadow = `0 8px 24px rgba(0,0,0,0.12)`;
                el.style.borderColor = template.color;
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget;
                el.style.transform = 'translateY(0)';
                el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
                el.style.borderColor = '#e2e8f0';
                el.style.borderTopColor = template.color;
              }}
            >
              {/* Icon */}
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '8px',
                  background: `${template.color}15`,
                }}
              >
                {template.icon.includes('/') || template.icon.includes('data:') || template.icon.startsWith('static/') ? (
                  <img
                    src={template.icon}
                    alt=""
                    style={{ width: '22px', height: '22px', objectFit: 'contain' }}
                  />
                ) : (
                  <span style={{ fontSize: '22px' }}>{template.icon}</span>
                )}
              </div>

              {/* Label */}
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#1e293b',
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                }}
              >
                {template.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
