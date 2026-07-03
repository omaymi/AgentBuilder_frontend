import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AgentCreationModal from '../layouts/AgentCreationModal';
import { useAuth } from '../hooks/AuthContext';
import { 
    Search, 
    Plus, 
    Edit2, 
    Rocket, 
    Activity, 
    Trash2, 
    Filter,
    Cpu
} from 'lucide-react';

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
        if (sort === 'status')    list = [...list].sort((a, b) => {
            if (a.status === b.status) return 0;
            return a.status === 'active' ? -1 : 1;
        });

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
        <div className="flex-1 bg-zinc-50 dark:bg-[#09090b] min-h-full overflow-y-auto transition-colors duration-300 relative">
            
            {/* Background effects */}
            <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-orange-500/5 dark:from-orange-500/10 to-transparent pointer-events-none" />
            
            <div className="max-w-7xl mx-auto p-8 relative z-10">

                {/* HEADER */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6 animate-fade-in">
                    <div>
                        <h1 className="text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight mb-2">
                            {user?.name ? (
                                <>Bonjour, <span className="text-gradient-orange">{user.name}</span></>
                            ) : (
                                'Mes Agents'
                            )}
                        </h1>
                        <p className="text-zinc-500 dark:text-zinc-400 font-medium max-w-xl">
                            Concevez, gérez et déployez vos assistants IA depuis votre espace de travail personnel.
                        </p>
                    </div>
                    
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="btn-shimmer group relative inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 bg-orange-600 dark:bg-orange-600 rounded-xl hover:bg-orange-500 dark:hover:bg-orange-500 hover:scale-105 active:scale-95 shadow-lg shadow-orange-600/30 dark:shadow-orange-500/20"
                    >
                        <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                        <span>Créer un Agent</span>
                    </button>
                </div>

                {/* TOOLBAR (Filtres et Recherche) */}
                <div className="glass dark:glass-dark p-2 rounded-2xl shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between animate-fade-up delay-75 border border-zinc-200 dark:border-zinc-800/80">
                    
                    {/* Barre de recherche */}
                    <div className="relative w-full md:w-96 group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-zinc-400 group-focus-within:text-orange-500 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou description..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="block w-full pl-11 pr-4 py-3 bg-zinc-100/50 dark:bg-zinc-900/50 border border-transparent rounded-xl text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:border-orange-500/50 focus:bg-white dark:focus:bg-zinc-900 focus:ring-4 focus:ring-orange-500/10 transition-all outline-none"
                        />
                    </div>

                    {/* Filtres */}
                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto px-2 pb-2 md:pb-0">
                        <div className="flex p-1 space-x-1 bg-zinc-100 dark:bg-zinc-900/80 rounded-xl border border-zinc-200 dark:border-zinc-800">
                            {(['all', 'active', 'idle'] as FilterType[]).map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                                        filter === f 
                                            ? 'bg-white dark:bg-zinc-800 text-orange-600 dark:text-orange-400 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50' 
                                            : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50'
                                    }`}
                                >
                                    {f === 'all' ? 'Tous' : f === 'active' ? 'Publiés' : 'Brouillons'}
                                </button>
                            ))}
                        </div>

                        <select
                            value={sort}
                            onChange={e => setSort(e.target.value as SortType)}
                            className="px-4 py-2.5 bg-zinc-100/50 dark:bg-zinc-900/50 border border-transparent hover:border-zinc-300 dark:hover:border-zinc-700 rounded-xl text-sm text-zinc-700 dark:text-zinc-300 font-medium outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all cursor-pointer appearance-none pr-8"
                            style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: `right 0.5rem center`, backgroundRepeat: `no-repeat`, backgroundSize: `1.5em 1.5em` }}
                        >
                            <option value="recent">Plus récents</option>
                            <option value="name-asc">Nom (A-Z)</option>
                            <option value="name-desc">Nom (Z-A)</option>
                            <option value="status">Par statut</option>
                        </select>
                    </div>
                </div>

                {/* STATS BAR */}
                <div className="flex items-center gap-4 mb-8 px-2 animate-fade-up delay-150">
                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                        <span className="text-zinc-900 dark:text-zinc-100 font-bold text-lg">{agents.length}</span> Total
                    </div>
                    <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-800" />
                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                        <div className="relative flex h-2.5 w-2.5 items-center justify-center">
                            <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></div>
                            <div className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></div>
                        </div>
                        <span className="text-zinc-900 dark:text-zinc-100 font-bold">{activeCount}</span> Publiés
                    </div>
                    <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-800" />
                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                        <div className="w-2 h-2 rounded-full bg-zinc-400 dark:bg-zinc-600" />
                        <span className="text-zinc-900 dark:text-zinc-100 font-bold">{idleCount}</span> Brouillons
                    </div>
                    
                    {isFiltered && (
                        <div className="ml-auto flex items-center gap-2 text-xs text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-500/10 px-3 py-1.5 rounded-full font-semibold border border-orange-200/50 dark:border-orange-500/20">
                            <Filter size={14} />
                            {displayedAgents.length} résultat{displayedAgents.length !== 1 ? 's' : ''}
                        </div>
                    )}
                </div>

                {/* GRID */}
                {displayedAgents.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center glass dark:glass-dark rounded-3xl animate-fade-up delay-225 border border-dashed border-zinc-300 dark:border-zinc-800">
                        <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center mb-6 shadow-inner">
                            <Search className="text-zinc-400 dark:text-zinc-600" size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Aucun agent trouvé</h3>
                        <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mb-8">
                            Nous n'avons pas trouvé d'agents correspondant à vos critères. Essayez de modifier vos filtres.
                        </p>
                        <button 
                            onClick={() => {setSearch(''); setFilter('all');}}
                            className="text-orange-600 dark:text-orange-500 font-semibold hover:underline"
                        >
                            Effacer les filtres
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 animate-fade-up delay-225">
                        {displayedAgents.map((agent, i) => {
                            const isActive = agent.status === 'active';
                            return (
                                <div
                                    key={agent.id}
                                    className="group card-hover rounded-2xl p-4 flex flex-col relative overflow-hidden bg-[#fdfbf7] border border-orange-200/60 shadow-sm"
                                    style={{ animationDelay: `${i * 50}ms` }}
                                >
                                    {/* Top gradient bar */}
                                    <div className={`absolute top-0 left-0 right-0 h-1 transition-all duration-300 opacity-80 group-hover:opacity-100 group-hover:h-1.5 ${
                                        isActive 
                                        ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                                        : 'bg-gradient-to-r from-orange-400 to-amber-300 group-hover:from-orange-500 group-hover:to-amber-400'
                                    }`} />

                                    {/* Background glowing orb (visible on hover) */}
                                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-orange-500/10 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                                    <div className="flex justify-between items-start mb-3 relative z-10">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm transition-colors duration-300 ${
                                            isActive 
                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200/50' 
                                                : 'bg-white text-zinc-600 border-zinc-200 group-hover:bg-orange-50 group-hover:text-orange-600 group-hover:border-orange-200/50'
                                        }`}>
                                            <Cpu size={20} />
                                        </div>
                                        
                                        <div className="flex items-center gap-2">
                                            {/* Status Badge */}
                                            <div className={`px-2 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1.5 border ${
                                                isActive
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50'
                                                    : 'bg-white text-zinc-600 border-zinc-200'
                                            }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-zinc-400'}`} />
                                                {isActive ? 'Publié' : 'Brouillon'}
                                            </div>

                                            <button
                                                onClick={() => handleDeleteAgent(agent.id)}
                                                title="Supprimer l'agent"
                                                className="text-zinc-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mb-4 relative z-10">
                                        <h3 className="text-sm font-bold text-zinc-900 mb-1 truncate group-hover:text-orange-600 transition-colors">
                                            {agent.name}
                                        </h3>
                                        <p className="text-xs text-zinc-600 line-clamp-2 min-h-[32px]">
                                            {agent.description || "Aucune description fournie pour cet agent."}
                                        </p>
                                    </div>

                                    <div className="mt-auto pt-4 border-t border-zinc-200/80 flex flex-col gap-3 relative z-10">
                                        <div className="text-[11px] text-zinc-500 font-medium flex items-center justify-between">
                                            <span>Modifié</span>
                                            <span>{agent.lastRun}</span>
                                        </div>
                                        
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => navigate(`/BuilderWorkspace/${agent.id}`)}
                                                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-white hover:bg-orange-50 text-zinc-700 hover:text-orange-700 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer border border-zinc-200 hover:border-orange-200"
                                            >
                                                <Edit2 size={14} /> Éditer
                                            </button>
                                            
                                            <button
                                                onClick={() => {
                                                    if (isActive) {
                                                        fetch(`http://localhost:8000/api/agents/${agent.id}/unpublish`, { method: 'POST' })
                                                            .then(() => window.location.reload())
                                                            .catch(err => console.error('Erreur dépublication:', err));
                                                    } else {
                                                        navigate('/deploy', {
                                                            state: { agentInfo: { id: agent.id, name: agent.name, description: agent.description } }
                                                        });
                                                    }
                                                }}
                                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 border cursor-pointer ${
                                                    isActive 
                                                        ? 'bg-white hover:bg-zinc-50 text-zinc-700 border-zinc-200' 
                                                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200/50'
                                                }`}
                                            >
                                                <Rocket size={14} /> {isActive ? 'Retirer' : 'Déployer'}
                                            </button>
                                            
                                            <button
                                                onClick={() => navigate(`/monitoring/${agent.id}`)}
                                                className="flex items-center justify-center p-2 bg-white hover:bg-zinc-50 text-zinc-500 hover:text-zinc-900 rounded-lg transition-colors cursor-pointer border border-zinc-200"
                                                title="Monitoring"
                                            >
                                                <Activity size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>

            {/* MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/60 backdrop-blur-md p-4 animate-fade-in">
                    <AgentCreationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
                </div>
            )}
        </div>
    );
};
