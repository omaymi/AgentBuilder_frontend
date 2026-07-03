import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import LogoChat from '../assets/chat-noir (1).png';
import {
    PlusIcon,
    LayoutDashboard,
    Activity,
    Settings,
    Menu,
    ChevronLeft,
    LogOut,
    Database,
    Sun,
    Moon,
} from 'lucide-react';

import AgentCreationModal from './AgentCreationModal';


export function MainLayout() {
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('pref_theme') || 'dark');

    useEffect(() => {
        const handleThemeChange = () => {
            setTheme(localStorage.getItem('pref_theme') || 'dark');
        };
        window.addEventListener('theme-change', handleThemeChange);

        // Apply initial theme
        const currentTheme = localStorage.getItem('pref_theme') || 'dark';
        if (currentTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }

        return () => window.removeEventListener('theme-change', handleThemeChange);
    }, []);

    const toggleTheme = () => {
        const nextTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(nextTheme);
        localStorage.setItem('pref_theme', nextTheme);
        if (nextTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        window.dispatchEvent(new Event('theme-change'));
    };

    const handleLogout = () => {
        if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user_info');
            sessionStorage.removeItem('auth_token');
            navigate('/login');
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">

            {/* ─── SIDEBAR ─────────────────────────────────── */}
            <aside
                className={`
                    relative flex flex-col
                    bg-white dark:bg-zinc-900
                    border-r border-zinc-200 dark:border-zinc-800
                    transition-all duration-300 ease-in-out z-50
                    shadow-xl shadow-black/5 dark:shadow-black/30
                    ${isSidebarOpen ? 'w-64 min-w-[16rem]' : 'w-[68px] min-w-[68px]'}
                `}
            >
                {/* Brand Header */}
                <div className="flex flex-col items-center pt-5 pb-4 border-b border-zinc-100 dark:border-zinc-800/60 px-3">

                    {/* Logo with animated glow */}
                    <div className="relative group cursor-pointer" onClick={() => navigate('/Home')}>
                        {/* Glow halo */}
                        <div className="absolute inset-0 bg-orange-500 rounded-2xl blur-lg opacity-30 animate-glow-pulse group-hover:opacity-60 transition-opacity duration-300" />
                        {/* Logo container */}
                        <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:scale-105 transition-transform duration-300">
                            <img
                                src={LogoChat}
                                alt="Agent Builder"
                                className="w-7 h-7 object-contain brightness-0 invert"
                            />
                        </div>
                    </div>

                    {/* Brand name */}
                    {isSidebarOpen && (
                        <div className="text-center mt-3 animate-fade-in">
                            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 tracking-tight whitespace-nowrap">
                                Agent Builder
                            </p>
                            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 whitespace-nowrap mt-0.5 font-medium tracking-wide">
                                Plateforme IA visuelle
                            </p>
                        </div>
                    )}

                    {/* Collapse button */}
                    <button
                        onClick={() => setSidebarOpen(!isSidebarOpen)}
                        title={isSidebarOpen ? 'Réduire le menu' : 'Ouvrir le menu'}
                        className="mt-4 p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-orange-600 dark:hover:text-orange-400 transition-all duration-200 cursor-pointer flex items-center justify-center"
                    >
                        {isSidebarOpen ? <ChevronLeft size={15} /> : <Menu size={15} />}
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-2 py-4 flex flex-col gap-0.5 overflow-y-auto">

                    <NavItem
                        icon={<LayoutDashboard size={17} />}
                        label="Mes Agents"
                        isOpen={isSidebarOpen}
                        active={location.pathname === '/Home' || location.pathname === '/'}
                        onClick={() => navigate('/Home')}
                    />

                    {/* CTA: Create Agent */}
                    <NavItem
                        icon={<PlusIcon size={17} />}
                        label="Créer un Agent"
                        isOpen={isSidebarOpen}
                        onClick={() => setIsModalOpen(true)}
                        highlight={true}
                    />

                    <AgentCreationModal
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                    />

                    {/* Section label */}
                    {isSidebarOpen && (
                        <div className="px-3 pt-5 pb-2">
                            <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 uppercase tracking-widest">
                                Espace de travail
                            </span>
                        </div>
                    )}
                    {!isSidebarOpen && <div className="my-2 mx-2 h-px bg-zinc-200 dark:bg-zinc-800" />}

                    <NavItem
                        icon={<Database size={17} />}
                        label="Données"
                        isOpen={isSidebarOpen}
                        active={location.pathname.startsWith('/data')}
                        onClick={() => navigate('/data')}
                    />
                    <NavItem
                        icon={<Activity size={17} />}
                        label="Monitoring"
                        isOpen={isSidebarOpen}
                        active={location.pathname.startsWith('/monitoring')}
                        onClick={() => navigate('/monitoring')}
                    />
                    <NavItem
                        icon={<Settings size={17} />}
                        label="Paramètres"
                        isOpen={isSidebarOpen}
                        active={location.pathname.startsWith('/settings')}
                        onClick={() => navigate('/settings')}
                    />
                </nav>

                {/* Footer */}
                <div className="p-2 border-t border-zinc-100 dark:border-zinc-800/60 flex flex-col gap-0.5">
                    {/* Theme toggle */}
                    <button
                        onClick={toggleTheme}
                        title={isSidebarOpen ? 'Changer de thème' : (theme === 'light' ? 'Mode sombre' : 'Mode clair')}
                        className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200 text-sm font-medium cursor-pointer group"
                    >
                        <span className="flex-shrink-0 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300">
                            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                        </span>
                        {isSidebarOpen && (
                            <span className="truncate">
                                {theme === 'light' ? 'Mode Sombre' : 'Mode Clair'}
                            </span>
                        )}
                    </button>

                    {/* Logout */}
                    <button
                        onClick={handleLogout}
                        title={!isSidebarOpen ? 'Déconnexion' : undefined}
                        className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-200 text-sm font-medium cursor-pointer group"
                    >
                        <span className="flex-shrink-0 group-hover:scale-110 group-hover:-translate-x-0.5 transition-transform duration-200">
                            <LogOut size={16} />
                        </span>
                        {isSidebarOpen && <span className="truncate">Déconnexion</span>}
                    </button>
                </div>
            </aside>

            {/* ─── MAIN CONTENT ────────────────────────────── */}
            <main className="flex-1 overflow-auto flex flex-col relative bg-zinc-50 dark:bg-zinc-950">
                <Outlet />
            </main>
        </div>
    );
}

/* ─── NavItem Component ──────────────────────────────────────── */
const NavItem = ({
    icon,
    label,
    isOpen,
    active = false,
    onClick,
    highlight = false,
}: {
    icon: React.ReactNode;
    label: string;
    isOpen: boolean;
    active?: boolean;
    onClick?: () => void;
    highlight?: boolean;
}) => {

    // Highlight: CTA button (Create Agent)
    if (highlight) {
        return (
            <div
                onClick={onClick}
                title={!isOpen ? label : undefined}
                className={`
                    btn-shimmer group flex items-center gap-3 cursor-pointer
                    text-sm font-semibold text-white whitespace-nowrap overflow-hidden
                    rounded-xl transition-all duration-200
                    bg-gradient-to-r from-orange-600 to-orange-500
                    hover:from-orange-500 hover:to-amber-500
                    shadow-lg shadow-orange-600/20 hover:shadow-orange-500/35
                    hover:-translate-y-0.5
                    mx-1 my-1
                    ${isOpen ? 'px-3 py-2.5' : 'px-0 py-2.5 justify-center'}
                `}
            >
                <span className="flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                    {icon}
                </span>
                {isOpen && <span className="truncate">{label}</span>}
            </div>
        );
    }

    // Active state
    if (active) {
        return (
            <div
                onClick={onClick}
                title={!isOpen ? label : undefined}
                className={`
                    relative group flex items-center gap-3 cursor-pointer
                    text-sm font-semibold whitespace-nowrap overflow-hidden
                    rounded-xl transition-all duration-200
                    bg-orange-50 dark:bg-orange-500/10
                    text-orange-600 dark:text-orange-400
                    border border-orange-200/60 dark:border-orange-500/20
                    ${isOpen ? 'px-3 py-2.5' : 'px-0 py-2.5 justify-center'}
                `}
            >
                {/* Left accent bar */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-3/5 bg-orange-500 rounded-r-full shadow-[0_0_8px_rgba(249,115,22,0.7)]" />
                <span className="flex-shrink-0 ml-0.5">
                    {icon}
                </span>
                {isOpen && <span className="truncate">{label}</span>}
            </div>
        );
    }

    // Default state
    return (
        <div
            onClick={onClick}
            title={!isOpen ? label : undefined}
            className={`
                group flex items-center gap-3 cursor-pointer
                text-sm font-medium whitespace-nowrap overflow-hidden
                rounded-xl transition-all duration-200
                text-zinc-500 dark:text-zinc-400
                hover:text-zinc-900 dark:hover:text-zinc-100
                hover:bg-zinc-100 dark:hover:bg-zinc-800/80
                ${isOpen ? 'px-3 py-2.5' : 'px-0 py-2.5 justify-center'}
            `}
        >
            <span className="flex-shrink-0 group-hover:text-orange-500 dark:group-hover:text-orange-400 group-hover:scale-110 transition-all duration-200">
                {icon}
            </span>
            {isOpen && <span className="truncate">{label}</span>}
        </div>
    );
};