// Sidebar.tsx
interface SidebarProps {
    threads: string[];
    activeThread: string;
    onSelectThread: (id: string) => void;
    onNewChat: () => void;
}

export const Sidebar = ({ threads, activeThread, onSelectThread, onNewChat }: SidebarProps) => {
    return (
        <div className="w-64 h-screen bg-gray-900 text-white p-4 flex flex-col">
            <button
                onClick={onNewChat}
                className="border border-gray-600 p-2 mb-4 hover:bg-gray-800 rounded"
            >
                + Nouvelle discussion
            </button>

            <div className="flex-1 overflow-y-auto">
                {threads.map(id => (
                    <div
                        key={id}
                        onClick={() => onSelectThread(id)}
                        className={`p-2 cursor-pointer rounded mb-1 ${activeThread === id ? 'bg-gray-700' : 'hover:bg-gray-800'}`}
                    >
                        {id.substring(0, 20)}... {/* On coupe si l'ID est trop long */}
                    </div>
                ))}
            </div>
        </div>
    );
};