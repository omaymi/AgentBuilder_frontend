import React, { useState } from 'react';
import { useAuth } from '../hooks/AuthContext';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

interface AgentCreationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function AgentCreationModal({ isOpen, onClose }: AgentCreationModalProps) {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [newAgent, setNewAgent] = useState({ name: '', description: '' });

    const handleConfirmCreate = () => {
        if (!newAgent.name) return;

        const payload = {
            ...newAgent,
            user_id: user?.id ? Number(user.id) : null
        };

        fetch('http://localhost:8000/api/NewAgent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        })
            .then(response => {
                if (!response.ok) throw new Error("Erreur serveur");
                return response.json();
            })
            .then(data => {
                console.log("Agent créé avec succès:", data);
                navigate(`/BuilderWorkspace/${data.id}`);
                onClose(); // Fermer le modal après succès
            })
            .catch(error => {
                console.error("Erreur lors de la création:", error);
                alert("Impossible de créer l'agent.");
            });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-black rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-gray-800">
                <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white">Nouvel Agent</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-white mb-1">Nom de l'agent</label>
                        <input
                            type="text"
                            placeholder="Ex: Assistant Juridique"
                            className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg p-2 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                            value={newAgent.name}
                            onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-white mb-1">Description</label>
                        <textarea
                            placeholder="À quoi sert cet agent ?"
                            rows={3}
                            className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg p-2 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                            value={newAgent.description}
                            onChange={(e) => setNewAgent({ ...newAgent, description: e.target.value })}
                        />
                    </div>
                </div>

                <div className="p-6 bg-black flex gap-3 border-t border-gray-800">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 border border-gray-700 rounded-lg text-white hover:bg-gray-800 transition-colors"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={handleConfirmCreate}
                        disabled={!newAgent.name}
                        className="flex-1 px-4 py-2 bg-orange-700 text-white rounded-lg hover:bg-orange-600 disabled:bg-gray-800 disabled:text-gray-500 transition-all font-semibold"
                    >
                        Continuer
                    </button>
                </div>
            </div>
        </div>
    );
}
