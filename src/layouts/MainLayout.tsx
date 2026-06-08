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
    ChevronLeft,
    LogOut
} from 'lucide-react';

import AgentCreationModal from './AgentCreationModal';
import { useAuth } from '../hooks/AuthContext';


export function MainLayout() {
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { logout } = useAuth();

    return (
        <div className="flex h-screen overflow-hidden">
            {/* SIDEBAR */}
            <aside
                style={{
                    width: isSidebarOpen ? '240px' : '72px',
                    minWidth: isSidebarOpen ? '240px' : '72px',
                    background: 'linear-gradient(180deg, #faf8f6 0%, #f5f3f0 100%)',
                    color: '#1a1a2e',
                    transition: 'width 0.3s ease, min-width 0.3s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '4px 0 20px rgba(0,0,0,0.08)',
                    overflow: 'hidden',
                    borderRight: '1px solid rgba(0,0,0,0.08)',
                }}
            >
                {/* Brand — logo centré, titre centré, toggle séparé */}
                <div style={{
                    padding: '4px 1px 1px',
                    borderBottom: '1px solid rgba(0,0,0,0.08)',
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
                            <h1 style={{ fontSize: '15px', fontWeight: 700, color: '#6C63FF', whiteSpace: 'nowrap' }}>
                                Agent Builder
                            </h1>
                            <p style={{ fontSize: '11px', color: '#999', whiteSpace: 'nowrap', marginTop: '2px' }}>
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
                            background: 'rgba(0,0,0,0.06)',
                            border: '1px solid rgba(0,0,0,0.1)',
                            color: '#1a1a2e',
                            cursor: 'pointer',
                            padding: '6px 16px',
                            borderRadius: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '12px',
                            transition: 'background 0.2s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.1)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.06)'; }}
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

                {/* Logout button at the bottom */}
                <div style={{
                    padding: '12px 8px',
                    borderTop: '1px solid rgba(0,0,0,0.08)',
                    display: 'flex',
                    justifyContent: 'center',
                }}>
                    <NavItem
                        icon={<LogOut size={18} />}
                        label="Déconnexion"
                        isOpen={isSidebarOpen}
                        onClick={logout}
                        color="#df8a0a"
                    />
                </div>
            </aside>

            {/* Main content */}
            <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
                <Outlet />
            </main>
        </div>
    );
}

// Nav item component
const NavItem = ({ icon, label, isOpen, active = false, onClick, color }: any) => (
    <div
        onClick={onClick}
        title={!isOpen ? label : undefined}
        style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 12px',
            borderRadius: '10px',
            color: color || (active ? '#6C63FF' : '#666'),
            cursor: onClick ? 'pointer' : 'default',
            transition: 'all 0.15s ease',
            background: active ? 'linear-gradient(135deg, rgba(108, 99, 255, 0.15), rgba(123, 104, 255, 0.08))' : 'transparent',
            fontWeight: active ? 600 : 400,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            border: active ? '1px solid rgba(108, 99, 255, 0.25)' : 'none',
        }}
        onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = 'rgba(0,0,0,0.05)'; e.currentTarget.style.color = '#1a1a2e'; } }}
        onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#666'; } }}
    >
        <span style={{ flexShrink: 0 }}>{icon}</span>
        {isOpen && <span style={{ fontSize: '13px' }}>{label}</span>}
    </div>
);