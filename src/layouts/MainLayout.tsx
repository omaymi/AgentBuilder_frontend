import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import LogoChat from '../assets/chat-noir (1).png';
import {
    PlusIcon,
    LayoutDashboard,
    Activity,
    CreditCard,
    Settings,
    Menu,
    ChevronLeft
} from 'lucide-react';

import AgentCreationModal from './AgentCreationModal';


export function MainLayout() {
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <div className="flex h-screen overflow-hidden">
            {/* SIDEBAR */}
            <aside
                style={{
                    width: isSidebarOpen ? '240px' : '72px',
                    minWidth: isSidebarOpen ? '240px' : '72px',
                    background: 'linear-gradient(180deg, #1e1b4b 0%, #0f172a 100%)',
                    color: 'white',
                    transition: 'width 0.3s ease, min-width 0.3s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
                    overflow: 'hidden',
                }}
            >
                {/* Brand — logo centré, titre centré, toggle séparé */}
                <div style={{
                    padding: '4px 1px 1px',
                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px',
                }}>
                    {/* Logo centré */}
                    <img
                        src={LogoChat}
                        alt="Agent"
                        style={{
                            width: '72px',
                            height: '72px',
                            borderRadius: '10px',
                            objectFit: 'contain',
                        }}
                    />

                    {/* Titre centré (visible seulement quand ouvert) */}
                    {isSidebarOpen && (
                        <div style={{ textAlign: 'center' }}>
                            <h1 style={{ fontSize: '15px', fontWeight: 700, color: '#fbbf24', whiteSpace: 'nowrap' }}>
                                Agent Builder
                            </h1>
                            <p style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap', marginTop: '2px' }}>
                                Créez vos agents intelligents
                            </p>
                        </div>
                    )}

                    {/* Bouton toggle — centré sur sa propre ligne */}
                    <button
                        onClick={() => setSidebarOpen(!isSidebarOpen)}
                        title={isSidebarOpen ? 'Réduire' : 'Ouvrir'}
                        style={{
                            marginTop: '8px',
                            marginBottom: '12px',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.12)',
                            color: 'white',
                            cursor: 'pointer',
                            padding: '6px 16px',
                            borderRadius: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '12px',
                            transition: 'background 0.2s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.16)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                    >
                        {isSidebarOpen ? <ChevronLeft size={18} /> : <Menu size={18} />}
                    </button>
                </div>

                {/* Nav */}
                <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <NavItem
                        icon={<LayoutDashboard size={18} />}
                        label="Mes Agents"
                        isOpen={isSidebarOpen}
                        active={location.pathname === '/Home'}
                        onClick={() => navigate('/Home')}
                    />

                    <NavItem
                        icon={<PlusIcon size={18} />}
                        label="Créer Agent"
                        isOpen={isSidebarOpen}
                        // active={location.pathname === '/BuilderWorkspace'}
                        // onClick={() => navigate('/BuilderWorkspace')}
                        onClick={() => setIsModalOpen(true)}
                    />

                    <AgentCreationModal
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                    />

                    <NavItem icon={<Activity size={18} />} label="Monitoring" isOpen={isSidebarOpen} onClick={() => navigate('/monitoring')} />
                    <NavItem icon={<CreditCard size={18} />} label="Billing" isOpen={isSidebarOpen} onClick={() => navigate('/billing')} />
                    <NavItem icon={<Settings size={18} />} label="Settings" isOpen={isSidebarOpen} onClick={() => navigate('/settings')} />
                </nav>
            </aside>

            {/* Main content */}
            <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
                <Outlet />
            </main>
        </div>
    );
}

// Nav item component
const NavItem = ({ icon, label, isOpen, active = false, onClick }: any) => (
    <div
        onClick={onClick}
        title={!isOpen ? label : undefined}
        style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 12px',
            borderRadius: '10px',
            cursor: onClick ? 'pointer' : 'default',
            transition: 'all 0.15s ease',
            background: active ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'transparent',
            color: active ? 'white' : '#94a3b8',
            fontWeight: active ? 600 : 400,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
        }}
        onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white'; }}
        onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; } }}
    >
        <span style={{ flexShrink: 0 }}>{icon}</span>
        {isOpen && <span style={{ fontSize: '13px' }}>{label}</span>}
    </div>
);