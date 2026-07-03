import { useState, useEffect } from 'react';
import { X, Send, Plus, MessageSquare } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import { useAuth } from '../../hooks/AuthContext';

export const ChatPreview = ({ isOpen, onClose, threadId, agentId }: { isOpen: boolean; onClose: () => void; threadId: string; agentId: string }) => {
    const { nodes, edges } = useWorkflowStore();
    const { user } = useAuth();

    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    
    // Nouveaux états pour la gestion des threads
    const [activeThreadId, setActiveThreadId] = useState(threadId);
    const [threads, setThreads] = useState<string[]>([]);

    // 1. Charger la liste des threads quand la modale s'ouvre
    useEffect(() => {
        if (isOpen && user?.id && agentId) {
            fetch(`http://localhost:8000/api/conversations/${user.id}/${agentId}`)
                .then(res => res.json())
                .then(data => {
                    if (data.threads) {
                        setThreads(data.threads);
                    }
                })
                .catch(err => console.error("Erreur de chargement des threads:", err));
        }
    }, [isOpen, user?.id, agentId]);

    // 2. Charger l'historique quand on change de thread
    useEffect(() => {
        if (isOpen && activeThreadId) {
            fetch(`http://localhost:8000/api/history/${activeThreadId}`)
                .then(res => res.json())
                .then(data => {
                    if (data.messages) {
                        setMessages(data.messages);
                    } else {
                        setMessages([]);
                    }
                })
                .catch(err => console.error("Erreur de chargement de l'historique:", err));
        }
    }, [isOpen, activeThreadId]);

    if (!isOpen) return null;

    if (!user?.id) {
        console.error("Utilisateur non connecté !");
        return null;
    }

    const handleNewSession = () => {
        const newId = crypto.randomUUID();
        setActiveThreadId(newId);
        setMessages([]);
    };

    const handleSendMessage = async () => {
        if (!input.trim()) return;

        const currentInput = input; // ✅ Sauvegarde AVANT de vider le state

        const userMsg = { role: 'user', content: currentInput };
        setMessages(prev => [...prev, userMsg, { role: 'assistant', content: '' }]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:8000/api/execute/stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nodes,
                    edges,
                    input: currentInput, // ✅ On envoie la vraie valeur
                    thread_id: activeThreadId,
                    user_id: user?.id,
                    agent_id: agentId ? Number(agentId) : 0
                }),
            });

            if (!response.body) throw new Error("Pas de flux lisible");

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let isDone = false;

            while (!isDone) {
                const { value, done } = await reader.read();
                if (done) {
                    isDone = true;
                    // Rafraîchir la liste des threads pour y inclure le nouveau si besoin
                    if (!threads.includes(activeThreadId)) {
                        setThreads(prev => [activeThreadId, ...prev]);
                    }
                    break;
                }

                const chunkString = decoder.decode(value, { stream: true });
                const lines = chunkString.split('\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const dataStr = line.replace('data: ', '').trim();

                        if (dataStr === '[DONE]') {
                            isDone = true;
                            if (!threads.includes(activeThreadId)) {
                                setThreads(prev => [activeThreadId, ...prev]);
                            }
                            break;
                        }

                        try {
                            const data = JSON.parse(dataStr);

                            if (data.type === 'error') {
                                updateLastMessage(`Erreur: ${data.error}`);
                            } else if (data.type === 'final') {
                                const finalContent = typeof data.result === 'string'
                                    ? data.result
                                    : JSON.stringify(data.result, null, 2);
                                updateLastMessage(finalContent);
                            } else if (data.type === 'chunk') {
                                appendContentToLastMessage(data.text);
                            }
                        } catch (e) {
                            console.error("Erreur de parsing JSON sur ce chunk :", dataStr);
                        }
                    }
                }
            }

        } catch (error) {
            updateLastMessage("Erreur réseau (le backend est-il lancé ?).");
        } finally {
            setIsLoading(false);
        }
    };

    const updateLastMessage = (newContent: string) => {
        setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].content = newContent;
            return newMessages;
        });
    };

    const appendContentToLastMessage = (chunk: string) => {
        setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].content += chunk;
            return newMessages;
        });
    };

    return (
        <>
            {/* Overlay sombre */}
            <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />

            {/* Container Modale Centré avec padding en bas */}
            <div 
                className="fixed inset-0 z-50 flex items-center justify-center p-8 pb-32 pointer-events-none"
            >
                <div 
                    className="w-full max-w-5xl h-full max-h-[80vh] bg-white rounded-2xl shadow-2xl flex overflow-hidden pointer-events-auto border border-gray-200"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* PANNEAU GAUCHE : Historique des threads */}
                    <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col">
                        <div className="p-4 border-b border-gray-200">
                            <button 
                                onClick={handleNewSession}
                                className="w-full flex items-center justify-center gap-2 bg-orange-100 text-orange-700 hover:bg-orange-200 px-4 py-2 rounded-lg transition-colors font-medium text-sm"
                            >
                                <Plus size={16} />
                                Nouvelle Session
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-3 space-y-2">
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-1">
                                Historique
                            </h3>
                            {threads.length === 0 ? (
                                <p className="text-xs text-gray-400 italic px-1">Aucune conversation</p>
                            ) : (
                                threads.map((tId) => (
                                    <button
                                        key={tId}
                                        onClick={() => setActiveThreadId(tId)}
                                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors text-left truncate ${
                                            activeThreadId === tId 
                                            ? 'bg-orange-100 text-orange-800 font-medium' 
                                            : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                    >
                                        <MessageSquare size={14} className="flex-shrink-0" />
                                        <span className="truncate">{tId ? tId.substring(0, 8) + '...' : 'Session'}</span>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>

                    {/* PANNEAU DROIT : Chat Actuel */}
                    <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
                        {/* Header Chat */}
                        <div className="p-4 flex justify-between items-center border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <h2 className="font-semibold text-gray-800">Review & Test</h2>
                                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full font-mono">
                                    {activeThreadId ? activeThreadId.substring(0, 8) : "Nouveau"}
                                </span>
                            </div>
                            <button onClick={onClose} className="hover:bg-gray-100 p-1.5 rounded-lg transition-colors text-gray-500">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Chat Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                                    Envoyez un message pour commencer le test...
                                </div>
                            ) : (
                                messages.map((msg, i) => (
                                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`} style={{ whiteSpace: 'pre-wrap' }}>
                                        <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-orange-600 text-white rounded-tr-none' : 'bg-gray-50 border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'}`}>
                                            {msg.content}
                                        </div>
                                    </div>
                                ))
                            )}
                            {isLoading && (
                                <div className="text-xs text-orange-600 flex items-center gap-2 ml-2">
                                    <span className="relative flex h-3 w-3">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
                                    </span>
                                    L'agent réfléchit...
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t border-gray-100 bg-white">
                            <div className="flex gap-2 relative">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Posez votre question..."
                                    className="flex-1 border border-gray-300 rounded-full pl-5 pr-12 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm"
                                    disabled={isLoading}
                                />
                                <button 
                                    onClick={handleSendMessage} 
                                    disabled={isLoading || !input.trim()}
                                    className="absolute right-1 top-1 bottom-1 bg-orange-600 text-white w-10 flex items-center justify-center rounded-full hover:bg-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};