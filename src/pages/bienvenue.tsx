import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AgentCreationModal from '../layouts/AgentCreationModal';
import { useAuth } from '../hooks/AuthContext';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Agent {
    id: string;
    name: string;
    description: string;
    status: 'active' | 'idle';  // 'active' = published, 'idle' = not published
    lastRun: string;
}

type FilterType = 'all' | 'active' | 'idle';
type SortType = 'recent' | 'name-asc' | 'name-desc' | 'status';

// ─── Icons ────────────────────────────────────────────────────────────────────

const IconBot = () => (
    <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="14" height="14" rx="3" />
        <circle cx="10" cy="8" r="2.5" />
        <path d="M5 17c0-2.8 2.2-5 5-5s5 2.2 5 5" strokeLinecap="round" />
    </svg>
);

const IconSearch = () => (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="7" cy="7" r="5" />
        <path d="M11 11l3 3" strokeLinecap="round" />
    </svg>
);

const IconPlus = () => (
    <svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="white" strokeWidth="2">
        <path d="M7 1v12M1 7h12" strokeLinecap="round" />
    </svg>
);

const IconEdit = () => (
    <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M2 12l2.5-.5L12 4a1.4 1.4 0 00-2-2L2.5 9.5 2 12z" />
    </svg>
);

const IconRocket = () => (
    <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M7 1l4 4H9v5H5V5H3z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconActivity = () => (
    <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M1 9l3-3 2 2 3-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconTrash = () => (
    <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M5 1h4M2 3h10l-1 10H3L2 3M5 5v6M7 5v6M9 5v6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconPublished = () => (
    <svg
        viewBox="0 0 20 20"
        width="20"
        height="20"
        fill="none"
        stroke="#22c55e" // vert
        strokeWidth="1.5"
    >
        <circle cx="10" cy="10" r="8" />
        <path
            d="M7 10l2 2 4-4"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const IconUnpublished = () => (
    <svg
        viewBox="0 0 20 20"
        width="20"
        height="20"
        fill="none"
        stroke="#9ca3af" // gris
        strokeWidth="1.5"
    >
        <circle cx="10" cy="10" r="8" />
    </svg>
);
// ─── Styles (CSS-in-JS via style tag) ─────────────────────────────────────────

const styles = `
  .bv-shell { font-family: 'DM Sans', sans-serif; background: linear-gradient(135deg, #faf8f6 0%, #f5f3f0 50%, #fef9f5 100%); color: #1a1a2e; min-height: 100vh; display: flex; flex-direction: column; }
  .bv-header { padding: 20px 28px; border-bottom: 1px solid rgba(0,0,0,.06); display: flex; align-items: center; justify-content: space-between; background: rgba(255,255,255,.7); backdrop-filter: blur(10px); }
  .bv-brand { display: flex; align-items: center; gap: 10px; }
  .bv-logo { width: 30px; height: 30px; background: linear-gradient(135deg, #6C63FF, #7B68FF); border-radius: 9px; display: flex; align-items: center; justify-content: center; }
  .bv-brand-name { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: #1a1a2e; }
  .bv-greeting { font-size: 25px; color: #1a1a2e; border: 1px solid rgba(0,0,0,.08); padding: 4px 12px; border-radius: 20px; background: rgba(255,255,255,.6); }
  .bv-create-btn { display: flex; align-items: center; gap: 7px; background: linear-gradient(to right, #facc15, #f97316); border: none; color: #fff; font-size: 15px; font-weight: 500; padding: 9px 18px; border-radius: 10px; cursor: pointer; transition: opacity .15s, transform .15s; box-shadow: 0 4px 15px rgba(250, 204, 21, 0.3); }
  .bv-create-btn:hover { opacity: .92; transform: translateY(-2px); }

  .bv-toolbar { padding: 14px 28px; display: flex; gap: 10px; align-items: center; border-bottom: 1px solid rgba(0,0,0,.06); flex-wrap: wrap; background: rgba(255,255,255,.5); }
  .bv-search-wrap { position: relative; flex: 1; max-width: 340px; }
  .bv-search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #999; pointer-events: none; }
  .bv-search { width: 100%; background: rgba(255,255,255,.85); border: 1px solid rgba(0,0,0,.1); color: #1a1a2e; font-size: 13px; padding: 9px 12px 9px 36px; border-radius: 10px; outline: none; transition: border-color .15s, box-shadow .15s; box-shadow: 0 2px 8px rgba(0,0,0,.03); }
  .bv-search::placeholder { color: #999; }
  .bv-search:focus { border-color: #df9306; box-shadow: 0 2px 12px rgba(223, 147, 6, 0.15); }
  .bv-filters { display: flex; gap: 8px; align-items: center; margin-left: auto; flex-wrap: wrap; }
  .bv-filter-btn { background: rgba(255,255,255,.75); border: 1px solid rgba(0,0,0,.1); color: #666; font-size: 14px; padding: 8px 14px; border-radius: 9px; cursor: pointer; transition: all .15s; display: flex; align-items: center; gap: 5px; }
  .bv-filter-btn:hover, .bv-filter-btn.active { border-color: #df9306; color: #df9306; background: rgba(250, 204, 21, 0.1); }
  .bv-sort { background: rgba(255,255,255,.75); border: 1px solid rgba(0,0,0,.1); color: #666; font-size: 14px; padding: 8px 12px; border-radius: 9px; cursor: pointer; outline: none; }

  .bv-stats { padding: 10px 28px; display: flex; gap: 20px; border-bottom: 1px solid rgba(0,0,0,.06); flex-wrap: wrap; background: rgba(255,255,255,.4); }
  .bv-stat { display: flex; align-items: center; gap: 7px; font-size: 14px; color: #555; }
  .bv-stat-dot { width: 6px; height: 6px; border-radius: 50%; }
  .bv-stat-dot.all { background: #6C63FF; }
  .bv-stat-dot.active { background: #06D6A0; }
  .bv-stat-dot.idle { background: #999; }
  .bv-stat-num { font-weight: 500; color: #1a1a2e; }
  .bv-stat-filtered { font-size: 12px; color: #6C63FF; }

  .bv-grid-area { padding: 24px 28px; flex: 1; }
  .bv-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 16px; }
  .bv-empty { text-align: center; padding: 60px 20px; color: #999; font-size: 14px; }

  .bv-card { background: rgba(255,255,255,.8); border: 1px solid rgba(0,0,0,.08); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 14px; cursor: default; position: relative; overflow: hidden; transition: border-color .2s, transform .2s, box-shadow .2s, background .2s; box-shadow: 0 4px 15px rgba(0,0,0,.05); backdrop-filter: blur(10px); }
  .bv-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, #df9306, transparent); opacity: 0; transition: opacity .2s; }
  .bv-card:hover { border-color: rgba(0,0,0,.12); transform: translateY(-4px); box-shadow: 0 8px 25px rgba(0,0,0,.08); }
  .bv-card:hover::before { opacity: 1; }
  .bv-card.active-card { background: linear-gradient(135deg, rgba(108, 99, 255, 0.15), rgba(123, 104, 255, 0.08)); border: 1px solid rgba(108, 99, 255, 0.25); }
  .bv-card.active-card::before { background: linear-gradient(90deg, #6C63FF, transparent); opacity: .4; }
  .bv-card.idle-card { background: linear-gradient(135deg, rgba(250, 204, 21, 0.18), rgba(249, 115, 22, 0.1)); border: 1px solid rgba(250, 204, 21, 0.3); }
  .bv-card.idle-card::before { background: linear-gradient(90deg, #facc15, #f97316); opacity: .3; }

  .bv-card-top { display: flex; justify-content: space-between; align-items: flex-start; }
  .bv-icon-box { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(135deg, rgba(108, 99, 255, 0.1), rgba(123, 104, 255, 0.1)); border: 1px solid rgba(108, 99, 255, 0.2); display: flex; align-items: center; justify-content: center; color: #6C63FF; }
  .bv-icon-box.active { color: #6C63FF; background: linear-gradient(135deg, rgba(108, 99, 255, 0.15), rgba(123, 104, 255, 0.1)); }
  .bv-icon-box.idle { color: #f97316; background: linear-gradient(135deg, rgba(249, 115, 22, 0.15), rgba(250, 204, 21, 0.1)); }
  .bv-badge { font-size: 10px; font-weight: 500; padding: 3px 10px; border-radius: 20px; display: flex; align-items: center; gap: 4px; }
  .bv-badge.active { background: rgba(6,214,160,.15); color: #06D6A0; border: 1px solid rgba(6,214,160,.3); }
  .bv-badge.idle { background: rgba(0,0,0,.05); color: #666; border: 1px solid rgba(0,0,0,.1); }
  .bv-badge-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }

  .bv-card-name { font-size: 16px; font-weight: 600; color: #1a1a2e; line-height: 1.3; }
  .bv-card-desc { font-size: 12px; color: #666; line-height: 1.65; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

  .bv-card-footer { border-top: 1px solid rgba(0,0,0,.06); padding-top: 12px; display: flex; flex-direction: column; gap: 10px; }
  .bv-card-date { font-size: 11px; color: #999; }
  .bv-card-actions { display: flex; gap: 8px; }
  .bv-action-btn { flex: 1; display: flex; align-items: center; justify-content: center; gap: 5px; font-size: 11px; font-weight: 500; padding: 7px 0; border-radius: 8px; border: 1px solid rgba(0,0,0,.1); background: rgba(255,255,255,.7); cursor: pointer; color: #666; transition: all .15s; }
  .bv-action-btn.edit { color: #df9306; border-color: #df9306; background: rgba(223, 147, 6, 0.1); }
  .bv-action-btn.deploy { color: #FF6B6B; border-color: #FF6B6B; background: rgba(255, 107, 107, 0.1); }
  .bv-action-btn.monitor { color: #3B9EFF; border-color: #3B9EFF; background: rgba(59, 158, 255, 0.1); }
  .bv-action-btn.delete { color: #FF4444; border-color: #FF4444; background: rgba(255, 68, 68, 0.1); padding: 7px 0; }
  .bv-action-btn:hover { background: rgba(0,0,0,.04); }
  .bv-action-btn.edit:hover { border-color: #df9306; color: #df9306; background: rgba(223, 147, 6, 0.15); }
  .bv-action-btn.deploy:hover { border-color: #FF6B6B; color: #FF6B6B; background: rgba(255, 107, 107, 0.15); }
  .bv-action-btn.monitor:hover { border-color: #3B9EFF; color: #3B9EFF; background: rgba(59, 158, 255, 0.15); }
  .bv-action-btn.delete:hover { border-color: #FF4444; color: #FF4444; background: rgba(255, 68, 68, 0.15); }

  @keyframes gradientShift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  .bv-greeting-animated { 
    background: linear-gradient(90deg, #6C63FF, #7B68FF, #facc15, #f97316, #6C63FF);
    background-size: 200% 100%;
    animation: gradientShift 3s ease infinite;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
`;


// ─── Component ────────────────────────────────────────────────────────────────

export const BienvenuePage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [agents, setAgents] = useState<Agent[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<FilterType>('all');
    const [sort, setSort] = useState<SortType>('recent');

    // Fetch agents
    useEffect(() => {
        if (!user?.id) return;
        fetch(`http://localhost:8000/api/agents/${user.id}`)
            .then(r => r.json())
            .then(data => { if (Array.isArray(data)) setAgents(data); })
            .catch(err => console.error('Erreur agents:', err));
    }, [user?.id]);

    // Filtered + sorted agents
    const displayedAgents = useMemo(() => {
        let list = agents.filter(a => {
            const matchFilter = filter === 'all' || a.status === filter;
            const q = search.toLowerCase().trim();
            const matchSearch = !q || a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q);
            return matchFilter && matchSearch;
        });

        if (sort === 'name-asc')  list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        if (sort === 'name-desc') list = [...list].sort((a, b) => b.name.localeCompare(a.name));
        if (sort === 'status')    list = [...list].sort((a, b) => a.status === 'active' ? -1 : 1);

        return list;
    }, [agents, search, filter, sort]);

    const activeCount = agents.filter(a => a.status === 'active').length;  // published
    const idleCount   = agents.filter(a => a.status === 'idle').length;    // not published
    const isFiltered  = search.trim() || filter !== 'all';

    // Fonction pour supprimer un agent
    const handleDeleteAgent = async (agentId: string) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet agent ?')) return;
        try {
            const response = await fetch(`http://localhost:8000/api/agents/${agentId}`, {
                method: 'DELETE',
            });
            if (!response.ok) throw new Error('Erreur lors de la suppression');
            // Rafraîchir la liste des agents
            if (user?.id) {
                fetch(`http://localhost:8000/api/agents/${user.id}`)
                    .then(r => r.json())
                    .then(data => { if (Array.isArray(data)) setAgents(data); })
                    .catch(err => console.error('Erreur agents:', err));
            }
        } catch (err) {
            console.error('Erreur suppression:', err);
            alert('Erreur lors de la suppression de l\'agent');
        }
    };

    return (
        <>
            <style>{styles}</style>
            <div className="bv-shell">

                {/* HEADER */}
                <header className="bv-header">
                    <div className="bv-brand">
                        {user?.name && (
                            <span className="bv-greeting bv-greeting-animated">Bienvenue, {user.name}</span>
                        )}
                    </div>
                    <button className="bv-create-btn" onClick={() => setIsModalOpen(true)}>
                        <IconPlus />
                        Créer un Agent
                    </button>
                    <AgentCreationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
                </header>

                {/* TOOLBAR */}
                <div className="bv-toolbar">
                    <div className="bv-search-wrap">
                        <span className="bv-search-icon"><IconSearch /></span>
                        <input
                            className="bv-search"
                            type="text"
                            placeholder="Rechercher un agent…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="bv-filters">
                        {(['all', 'active', 'idle'] as FilterType[]).map(f => (
                            <button
                                key={f}
                                className={`bv-filter-btn${filter === f ? ' active' : ''}`}
                                onClick={() => setFilter(f)}
                            >
                                {f === 'all' ? 'Tous' : f === 'active' ? '● Publiés' : '○ Non publiés'}
                            </button>
                        ))}
                        <select
                            className="bv-sort"
                            value={sort}
                            onChange={e => setSort(e.target.value as SortType)}
                        >
                            <option value="recent">Plus récents</option>
                            <option value="name-asc">Nom A → Z</option>
                            <option value="name-desc">Nom Z → A</option>
                            <option value="status">Par statut</option>
                        </select>
                    </div>
                </div>

                {/* STATS BAR */}
                <div className="bv-stats">
                    <div className="bv-stat">
                        <div className="bv-stat-dot all" />
                        <span className="bv-stat-num">{agents.length}</span> agents
                    </div>
                    <div className="bv-stat">
                        <div className="bv-stat-dot active" />
                        <span className="bv-stat-num">{activeCount}</span> publiés
                    </div>
                    <div className="bv-stat">
                        <div className="bv-stat-dot idle" />
                        <span className="bv-stat-num">{idleCount}</span> non publiés
                    </div>
                    {isFiltered && (
                        <span className="bv-stat-filtered">
                            {displayedAgents.length} résultat{displayedAgents.length !== 1 ? 's' : ''}
                        </span>
                    )}
                </div>

                {/* GRID */}
                <div className="bv-grid-area">
                    {displayedAgents.length === 0 ? (
                        <div className="bv-empty">Aucun agent trouvé</div>
                    ) : (
                        <div className="bv-grid">
                            {displayedAgents.map(agent => (
                                <div
                                    key={agent.id}
                                    className={`bv-card${agent.status === 'active' ? ' active-card' : ' idle-card'}`}
                                >
                                    <div className="bv-card-top">
                                        <div className={`bv-icon-box ${agent.status}`}>
                                            {agent.status === 'active' ? <IconPublished /> : <IconUnpublished />}
                                        </div>
                                        <button
                                            className="bv-action-btn delete"
                                            onClick={() => handleDeleteAgent(agent.id)}
                                            title="Supprimer"
                                            style={{ flex: 'none', padding: '6px 8px', marginTop: '-4px' }}
                                        >
                                            <IconTrash />
                                        </button>
                                    </div>
                                    <div className="bv-card-name">{agent.name}</div>
                                    <div className="bv-card-desc">{agent.description}</div>
                                    <div className="bv-card-footer">
                                        <div className="bv-card-date">Dernière activité : {agent.lastRun}</div>
                                        <div className="bv-card-actions">
                                            <button
                                                className="bv-action-btn edit"
                                                onClick={() => navigate(`/BuilderWorkspace/${agent.id}`)}
                                            >
                                                <IconEdit /> Modifier
                                            </button>
                                            <button
                                                className="bv-action-btn deploy"
                                                onClick={() => {
                                                    if (agent.status === 'active') {
                                                        // Unpublish agent
                                                        fetch(`http://localhost:8000/api/agents/${agent.id}/unpublish`, {
                                                            method: 'POST',
                                                        })
                                                        .then(r => r.json())
                                                        .then(() => {
                                                            // Refresh agents list
                                                            fetch(`http://localhost:8000/api/agents/${user?.id}`)
                                                                .then(r => r.json())
                                                                .then(data => { if (Array.isArray(data)) setAgents(data); });
                                                        })
                                                        .catch(err => console.error('Erreur dépublication:', err));
                                                    } else {
                                                        // Navigate to publish page
                                                        navigate('/deploy', {
                                                            state: { agentInfo: { id: agent.id, name: agent.name, description: agent.description } }
                                                        });
                                                    }
                                                }}
                                            >
                                                <IconRocket /> {agent.status === 'active' ? 'Dépublier' : 'Publier'}
                                            </button>
                                            <button
                                                className="bv-action-btn monitor"
                                                onClick={() => navigate(`/monitoring/${agent.id}`)}
                                            >
                                                <IconActivity /> Stats
                                            </button>
                                            {/* <button
                                                className="bv-action-btn delete"
                                                onClick={() => handleDeleteAgent(agent.id)}
                                            >
                                                <IconTrash /> Supprimer
                                            </button> */}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};
