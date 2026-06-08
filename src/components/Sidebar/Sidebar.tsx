// Sidebar.tsx
interface SidebarProps {
    threads: string[];
    activeThread: string;
    onSelectThread: (id: string) => void;
    onNewChat: () => void;
}

export const Sidebar = ({ threads, activeThread, onSelectThread, onNewChat }: SidebarProps) => {
    return (
        <div className="w-64 h-screen bg-gradient-to-b from-faf8f6 to-f5f3f0 text-gray-800 p-4 flex flex-col border-r border-gray-200">
            <button
                onClick={onNewChat}
                className="bg-gradient-to-r from-facc15 to-f97316 text-white p-2 mb-4 hover:opacity-90 rounded font-medium transition-all"
            >
                + Nouvelle discussion
            </button>

            <div className="flex-1 overflow-y-auto">
                {threads.map(id => (
                    <div
                        key={id}
                        onClick={() => onSelectThread(id)}
                        className={`p-3 cursor-pointer rounded mb-2 transition-all ${
                            activeThread === id 
                                ? 'bg-gradient-to-r from-purple-100 to-blue-100 text-purple-900 border border-purple-200' 
                                : 'bg-white/60 text-gray-700 hover:bg-white/80 border border-transparent'
                        }`}
                    >
                        {id.substring(0, 20)}...
                    </div>
                ))}
            </div>
        </div>
    );
};