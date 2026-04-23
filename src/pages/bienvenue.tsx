import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AgentCreationModal from '../layouts/AgentCreationModal';

import {
    PlusIcon,
    LayoutDashboard,
    Activity,
    CreditCard,
    Settings,
    Menu,
    X
} from 'lucide-react'; // Installe lucide-react pour les icônes
import { useAuth } from '../hooks/AuthContext'; // Import du AuthContext

// Type pour tes agents
interface Agent {
    id: string;
    name: string;
    description: string;
    status: 'active' | 'idle';
    lastRun: string;
}

export const BienvenuePage = () => {
    const { user } = useAuth(); // Récupérer l'utilisateur courant

    const [agents, setAgents] = useState<Agent[]>([]);
    const navigate = useNavigate();

    const [isModalOpen, setIsModalOpen] = useState(false);

    // Récupération des agents réels depuis l'API
    useEffect(() => {
        if (user?.id) {
            fetch(`http://localhost:8000/api/agents/${user.id}`)
                .then(response => response.json())
                .then(data => {
                    // Si data est une liste, on met à jour les agents
                    if (Array.isArray(data)) {
                        setAgents(data);
                    }
                })
                .catch(error => {
                    console.error("Erreur lors de la récupération des agents:", error);
                });
        }
    }, [user?.id]);

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">

            {/* --- MAIN CONTENT --- */}
            <main className="flex-1 flex flex-col overflow-y-auto">

                {/* HEADER */}
                <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10">
                    <h1 className="text-2xl font-bold text-gray-800">Bienvenue {user?.name} </h1>
                    <button
                        onClick={() => setIsModalOpen(true)} // Vers ta page de création
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
                    >
                        <PlusIcon size={18} /> Créer un Agent
                    </button>
                    <AgentCreationModal
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                    />
                </header>

                {/* DASHBOARD GRID */}
                <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {agents.map(agent => (
                            <div key={agent.id} className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-4">

                                    <span className={`px-2 py-1 text-xs rounded-full ${agent.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                        ● {agent.status}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900">{agent.name}</h3>
                                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{agent.description}</p>

                                <div className="border-t pt-4 flex items-center justify-between">
                                    <span className="text-xs text-gray-400 font-mono">Last: {agent.lastRun}</span>
                                    <button
                                        className="text-blue-600 hover:text-blue-800 text-sm font-semibold flex items-center gap-1"
                                        onClick={() => navigate(`/BuilderWorkspace/${agent.id}`)}
                                    >
                                        <Settings size={14} /> Modifier
                                    </button>
                                    <button
                                        className="text-blue-600 hover:text-blue-800 text-sm font-semibold flex items-center gap-1"
                                        onClick={() => navigate(`/deploy`, { state: { agentInfo: { id: agent.id, name: agent.name, description: agent.description } } })}
                                    >
                                        {/*apres il faut personnaliser /deploy/${agent.id} */}
                                        <Activity size={14} /> Publier
                                    </button>
                                    <button
                                        className="text-blue-600 hover:text-blue-800 text-sm font-semibold flex items-center gap-1"
                                        onClick={() => navigate(`/monitoring/${agent.id}`)}
                                    >
                                        <Activity size={14} /> Monitorer
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

        </div>
    );
};

