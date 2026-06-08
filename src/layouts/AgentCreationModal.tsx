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
        <div className="fixed inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-faf8f6 to-f5f3f0">
                    <h2 className="text-xl font-bold text-gray-900">Nouvel Agent</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nom de l'agent</label>
                        <input
                            type="text"
                            placeholder="Ex: Assistant Juridique"
                            className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg p-3 focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none transition-all placeholder-gray-400"
                            value={newAgent.name}
                            onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <textarea
                            placeholder="À quoi sert cet agent ?"
                            rows={3}
                            className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg p-3 focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none transition-all resize-none placeholder-gray-400"
                            value={newAgent.description}
                            onChange={(e) => setNewAgent({ ...newAgent, description: e.target.value })}
                        />
                    </div>
                </div>

                <div className="p-6 bg-gray-50 flex gap-3 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                    >
                        Annuler
                    </button>
                    <button
                        onClick={handleConfirmCreate}
                        disabled={!newAgent.name}
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg hover:opacity-90 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-all font-semibold"
                    >
                        Continuer
                    </button>
                </div>
            </div>
        </div>
    );
}
