import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Rocket,
    Globe,
    Lock,
    Copy,
    Check,
    ChevronRight,
    ChevronLeft,
    Zap,
    Shield,
    Activity,
    Code2,
    AlertCircle,
    CheckCircle2,
    Server,
    Terminal,
    Cpu,
    RefreshCw
} from 'lucide-react';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
type DeployStatus = 'idle' | 'deploying' | 'success' | 'error';

interface DeployConfig {
    agentName: string;
    description: string;
    visibility: 'public' | 'private';
    rateLimit: string;
    requireAuth: boolean;
    region: string;
    version: string;
}

// ─────────────────────────────────────────────
// Composant principal
// ─────────────────────────────────────────────
export const DeployPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const agentInfo = (location.state as any)?.agentInfo;

    const [step, setStep] = useState(1);
    const [status, setStatus] = useState<DeployStatus>('idle');
    const [copied, setCopied] = useState(false);
    const [copiedKey, setCopiedKey] = useState(false);
    const [apiResult, setApiResult] = useState<{ api_key: string; endpoint: string } | null>(null);
    const [deployError, setDeployError] = useState<string | null>(null);
    const [deployLogs, setDeployLogs] = useState<string[]>([]);
    
    const [config, setConfig] = useState<DeployConfig>({
        agentName: agentInfo?.name || 'Mon Agent IA',
        description: agentInfo?.description || '',
        visibility: 'private',
        rateLimit: '100',
        requireAuth: true,
        region: 'eu-west-1',
        version: '1.0.0',
    });

    const handleCopy = (text: string, setter: (v: boolean) => void) => {
        navigator.clipboard.writeText(text);
        setter(true);
        setTimeout(() => setter(false), 2000);
    };

    const handleDeploy = async () => {
        if (!agentInfo?.id) {
            setDeployError("ID de l'agent introuvable. Revenez au dashboard.");
            setStatus('error');
            return;
        }
        
        setStatus('deploying');
        setDeployError(null);
        setDeployLogs(['Initialisation du processus de déploiement...']);
        
        try {
            // Lancement du déploiement réel immédiatement
            setDeployLogs(['Connexion au serveur...', 'Envoi de la configuration...']);

            const res = await fetch(`http://localhost:8000/api/agents/${agentInfo.id}/publish`, {
                method: 'POST',
            });
            
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Erreur lors de la publication');
            }
            
            const data = await res.json();
            setDeployLogs(prev => [...prev, "Déploiement terminé avec succès !"]);
            
            setTimeout(() => {
                setApiResult({ api_key: data.api_key, endpoint: `http://localhost:8000${data.endpoint}` });
                setStatus('success');
            }, 800);
            
        } catch (e: any) {
            setDeployLogs(prev => [...prev, "ERREUR CRITIQUE: " + (e.message || 'Erreur inconnue')]);
            setTimeout(() => {
                setDeployError(e.message || 'Erreur inconnue');
                setStatus('error');
            }, 1000);
        }
    };

    return (
        <>
            {/* ── Fixed Background ── */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: '#000000',
                backgroundImage: 'radial-gradient(circle at 50% 0%, #1e1e2f 0%, #000000 70%)',
                zIndex: -1,
            }} />

            <div style={{
                minHeight: '100vh',
                color: '#e2e8f0',
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                display: 'flex',
                flexDirection: 'column',
            }}>
            {/* ── Navbar ── */}
            <nav style={{
                height: '64px',
                borderBottom: '1px solid #1e293b',
                display: 'flex',
                alignItems: 'center',
                padding: '0 32px',
                justifyContent: 'space-between',
                background: 'rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(12px)',
                position: 'sticky',
                top: 0,
                zIndex: 50
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button
                        onClick={() => navigate('/Home')}
                        style={{
                            background: 'transparent',
                            border: '1px solid #334155',
                            color: '#94a3b8',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '13px',
                            transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#475569' }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = '#334155' }}
                    >
                        <ChevronLeft size={16} /> Dashboard
                    </button>
                    <div style={{ width: '1px', height: '24px', background: '#1e293b' }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '28px', height: '28px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Rocket size={14} color="#f97316" />
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#f8fafc' }}>Déploiement</span>
                        <span style={{ color: '#475569' }}>/</span>
                        <span style={{ fontSize: '14px', color: '#94a3b8' }}>{config.agentName}</span>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: status === 'deploying' ? '#eab308' : status === 'success' ? '#22c55e' : '#ea580c', boxShadow: `0 0 10px ${status === 'deploying' ? '#eab308' : status === 'success' ? '#22c55e' : '#ea580c'}` }} />
                        <span style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {status === 'idle' ? 'Prêt' : status === 'deploying' ? 'Déploiement...' : status === 'success' ? 'En ligne' : 'Erreur'}
                        </span>
                    </div>
                </div>
            </nav>

            {/* ── Main Content ── */}
            <main style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '48px 24px' }}>
                <div style={{ width: '100%', maxWidth: '900px', display: 'flex', gap: '48px' }}>
                    
                    {/* Sidebar / Steps */}
                    <div style={{ width: '240px', flexShrink: 0, display: status === 'idle' ? 'block' : 'none' }}>
                        <div style={{ position: 'sticky', top: '100px' }}>
                            <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', marginBottom: '24px', fontWeight: 600 }}>Étapes de publication</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '15px', top: '20px', bottom: '20px', width: '2px', background: '#1e293b', zIndex: 0 }} />
                                {[
                                    { id: 1, title: "Général", desc: "Informations de base" },
                                    { id: 2, title: "Avancé", desc: "Réseau & Sécurité" },
                                    { id: 3, title: "Vérification", desc: "Revue & Déploiement" }
                                ].map((s) => (
                                    <div key={s.id} onClick={() => s.id < step && status === 'idle' ? setStep(s.id) : null} style={{
                                        display: 'flex', alignItems: 'flex-start', gap: '16px', padding: '12px 0',
                                        cursor: s.id < step ? 'pointer' : 'default', opacity: step >= s.id ? 1 : 0.4,
                                        position: 'relative', zIndex: 1
                                    }}>
                                        <div style={{
                                            width: '32px', height: '32px', borderRadius: '50%',
                                            background: step === s.id ? '#f97316' : step > s.id ? '#0f172a' : '#0f172a',
                                            border: step > s.id ? '2px solid #f97316' : '2px solid #1e293b',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: step === s.id ? '#000' : step > s.id ? '#f97316' : '#64748b',
                                            fontWeight: 600, fontSize: '13px', transition: 'all 0.3s'
                                        }}>
                                            {step > s.id ? <Check size={16} /> : s.id}
                                        </div>
                                        <div style={{ paddingTop: '4px' }}>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: step === s.id ? '#f8fafc' : '#cbd5e1' }}>{s.title}</div>
                                            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{s.desc}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        {status === 'idle' && (
                            <div style={{ animation: 'fadeInUp 0.4s ease-out' }}>
                                <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#f8fafc', marginBottom: '8px', letterSpacing: '-0.02em' }}>
                                    {step === 1 ? "Configuration de l'Agent" : step === 2 ? "Paramètres Avancés" : "Prêt pour le déploiement"}
                                </h1>
                                <p style={{ fontSize: '15px', color: '#94a3b8', marginBottom: '32px' }}>
                                    {step === 1 ? "Personnalisez l'identité de votre agent avant sa publication." : 
                                     step === 2 ? "Ajustez les paramètres de sécurité et d'infrastructure." : 
                                     "Veuillez vérifier vos paramètres avant de lancer l'environnement."}
                                </p>

                                {/* ÉTAPE 1 */}
                                {step === 1 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                        <Card>
                                            <Field label="Nom de l'agent">
                                                <input value={config.agentName} onChange={(e) => setConfig({ ...config, agentName: e.target.value })} style={inputStyle} placeholder="Mon Super Agent" />
                                            </Field>
                                            <Field label="Description">
                                                <textarea value={config.description} onChange={(e) => setConfig({ ...config, description: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Une brève description..." />
                                            </Field>
                                            <Field label="Version du build">
                                                <input value={config.version} onChange={(e) => setConfig({ ...config, version: e.target.value })} style={inputStyle} placeholder="1.0.0" />
                                            </Field>
                                        </Card>

                                        <Card>
                                            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Visibilité du projet</div>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                                {(['private', 'public'] as const).map((v) => (
                                                    <div key={v} onClick={() => setConfig({ ...config, visibility: v })} style={{
                                                        padding: '16px', borderRadius: '8px',
                                                        border: `1px solid ${config.visibility === v ? '#f97316' : '#334155'}`,
                                                        background: config.visibility === v ? 'rgba(56, 189, 248, 0.05)' : 'transparent',
                                                        cursor: 'pointer', transition: 'all 0.2s', display: 'flex', gap: '12px'
                                                    }}>
                                                        <div style={{ color: config.visibility === v ? '#f97316' : '#64748b' }}>
                                                            {v === 'public' ? <Globe size={20} /> : <Lock size={20} />}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '14px', fontWeight: 500, color: config.visibility === v ? '#f8fafc' : '#cbd5e1', marginBottom: '4px' }}>
                                                                {v === 'public' ? 'Public' : 'Privé'}
                                                            </div>
                                                            <div style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.4 }}>
                                                                {v === 'public' ? 'Accessible par quiconque ayant l\'URL.' : 'Sécurisé, requiert une authentification API.'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </Card>
                                    </div>
                                )}

                                {/* ÉTAPE 2 */}
                                {step === 2 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.3s ease-out' }}>
                                        <Card>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <div>
                                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#f8fafc' }}>Protéger par clé API</div>
                                                    <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Génère une clé d'authentification unique pour cet agent.</div>
                                                </div>
                                                <button onClick={() => setConfig({ ...config, requireAuth: !config.requireAuth })} style={{
                                                    width: '44px', height: '24px', borderRadius: '12px', background: config.requireAuth ? '#f97316' : '#334155', border: 'none', position: 'relative', cursor: 'pointer', transition: 'all 0.2s'
                                                }}>
                                                    <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: config.requireAuth ? '23px' : '3px', transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                                                </button>
                                            </div>
                                        </Card>

                                        <Card>
                                            <Field label="Région Edge">
                                                <select value={config.region} onChange={(e) => setConfig({ ...config, region: e.target.value })} style={{ ...inputStyle, appearance: 'none', backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px top 50%', backgroundSize: '10px auto' }}>
                                                    <option value="eu-west-1">eu-west-1 (Paris, France)</option>
                                                    <option value="us-east-1">us-east-1 (N. Virginia, USA)</option>
                                                    <option value="ap-southeast-1">ap-southeast-1 (Singapore)</option>
                                                </select>
                                            </Field>
                                            <div style={{ height: '16px' }} />
                                            <Field label="Rate Limiting (requêtes par minute)">
                                                <input type="number" value={config.rateLimit} onChange={(e) => setConfig({ ...config, rateLimit: e.target.value })} style={inputStyle} min={1} />
                                            </Field>
                                        </Card>
                                    </div>
                                )}

                                {/* ÉTAPE 3 */}
                                {step === 3 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.3s ease-out' }}>
                                        <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', overflow: 'hidden' }}>
                                            <div style={{ padding: '16px 24px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <Server size={16} color="#94a3b8" />
                                                <span style={{ fontSize: '14px', fontWeight: 600, color: '#f8fafc' }}>Récapitulatif du déploiement</span>
                                            </div>
                                            <div style={{ padding: '24px' }}>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                                    <SummaryItem label="Nom du service" value={config.agentName} />
                                                    <SummaryItem label="Région" value={config.region} />
                                                    <SummaryItem label="Visibilité" value={config.visibility === 'public' ? 'Publique' : 'Privée'} />
                                                    <SummaryItem label="Authentification API" value={config.requireAuth ? 'Activée' : 'Désactivée'} />
                                                    <SummaryItem label="Rate Limit" value={`${config.rateLimit} req/min`} />
                                                    <SummaryItem label="Version" value={`v${config.version}`} />
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '16px', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                                            <AlertCircle size={18} color="#f97316" style={{ flexShrink: 0, marginTop: '2px' }} />
                                            <p style={{ fontSize: '13px', color: '#bae6fd', lineHeight: 1.5, margin: 0 }}>
                                                En cliquant sur déployer, cet agent sera alloué sur l'infrastructure Cloud et deviendra accessible via une URL d'API dédiée.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Actions */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '48px', paddingTop: '24px', borderTop: '1px solid #1e293b' }}>
                                    <button
                                        onClick={() => step > 1 ? setStep(step - 1) : navigate('/Home')}
                                        style={{ ...btnStyle, background: 'transparent', border: '1px solid #334155', color: '#e2e8f0' }}
                                    >
                                        {step === 1 ? 'Annuler' : 'Précédent'}
                                    </button>
                                    
                                    {step < 3 ? (
                                        <button onClick={() => setStep(step + 1)} disabled={!config.agentName} style={{ ...btnStyle, background: '#f8fafc', color: '#0f172a', opacity: !config.agentName ? 0.5 : 1 }}>
                                            Continuer <ChevronRight size={16} />
                                        </button>
                                    ) : (
                                        <button onClick={handleDeploy} style={{ ...btnStyle, background: 'linear-gradient(to right, #f97316, #2563eb)', color: '#fff', border: 'none', boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)' }}>
                                            Déployer le service
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* DEPLOYING STATE */}
                        {status === 'deploying' && (
                            <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '700px', margin: '0 auto', paddingTop: '40px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '40px' }}>
                                    <div className="deploy-spinner" style={{ marginBottom: '24px' }}>
                                        <RefreshCw size={48} color="#f97316" />
                                    </div>
                                    <h2 style={{ fontSize: '24px', fontWeight: 600, color: '#f8fafc', marginBottom: '8px' }}>Génération de l'environnement</h2>
                                    <p style={{ fontSize: '15px', color: '#94a3b8' }}>Votre agent est en cours de déploiement sur l'infrastructure...</p>
                                </div>

                                {/* Terminal-like Logs */}
                                <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
                                    <div style={{ height: '32px', background: '#1e293b', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '8px' }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }} />
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }} />
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22c55e' }} />
                                        <span style={{ fontSize: '11px', color: '#64748b', marginLeft: 'auto', fontFamily: 'monospace' }}>build.log</span>
                                    </div>
                                    <div style={{ padding: '20px', fontFamily: '"JetBrains Mono", "Fira Code", monospace', fontSize: '13px', color: '#cbd5e1', minHeight: '240px', maxHeight: '300px', overflowY: 'auto' }}>
                                        {deployLogs.map((log, i) => (
                                            <div key={i} style={{ display: 'flex', gap: '12px', marginBottom: '8px', opacity: i === deployLogs.length - 1 ? 1 : 0.6 }}>
                                                <span style={{ color: '#ea580c', userSelect: 'none' }}>→</span>
                                                <span style={{ color: log.includes('ERREUR') ? '#ef4444' : log.includes('succès') ? '#22c55e' : 'inherit' }}>{log}</span>
                                            </div>
                                        ))}
                                        <div className="cursor-blink" style={{ width: '8px', height: '16px', background: '#e2e8f0', marginTop: '8px', display: 'inline-block' }} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* SUCCESS STATE */}
                        {status === 'success' && apiResult && (
                            <div style={{ animation: 'scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)', maxWidth: '700px', margin: '0 auto' }}>
                                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                                    <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#22c55e' }}>
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <h2 style={{ fontSize: '28px', fontWeight: 700, color: '#f8fafc', marginBottom: '12px' }}>Déploiement Réussi</h2>
                                    <p style={{ fontSize: '15px', color: '#94a3b8' }}>Votre agent est en ligne et prêt à recevoir des requêtes.</p>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                    {/* Endpoint Card */}
                                    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                                            <Globe size={18} color="#94a3b8" />
                                            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#f8fafc', margin: 0 }}>API Endpoint</h3>
                                        </div>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <div style={{ flex: 1, background: '#000', border: '1px solid #334155', borderRadius: '8px', padding: '12px 16px', display: 'flex', alignItems: 'center', overflowX: 'auto' }}>
                                                <code style={{ fontSize: '13px', color: '#f97316', whiteSpace: 'nowrap' }}>POST {apiResult.endpoint}</code>
                                            </div>
                                            <button onClick={() => handleCopy(apiResult.endpoint, setCopied)} style={{ ...btnStyle, background: '#1e293b', border: '1px solid #334155', padding: '0 16px' }}>
                                                {copied ? <Check size={16} color="#22c55e" /> : <Copy size={16} color="#94a3b8" />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* API Key Card */}
                                    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Lock size={18} color="#94a3b8" />
                                                <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#f8fafc', margin: 0 }}>Clé Secrète</h3>
                                            </div>
                                            <span style={{ fontSize: '12px', color: '#eab308', background: 'rgba(234, 179, 8, 0.1)', padding: '2px 8px', borderRadius: '12px' }}>Ne sera affichée qu'une fois</span>
                                        </div>
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <div style={{ flex: 1, background: '#000', border: '1px solid #334155', borderRadius: '8px', padding: '12px 16px', display: 'flex', alignItems: 'center', overflowX: 'auto' }}>
                                                <code style={{ fontSize: '13px', color: '#f8fafc', whiteSpace: 'nowrap' }}>{apiResult.api_key}</code>
                                            </div>
                                            <button onClick={() => handleCopy(apiResult.api_key, setCopiedKey)} style={{ ...btnStyle, background: '#f8fafc', color: '#0f172a', padding: '0 16px' }}>
                                                {copiedKey ? <Check size={16} color="#22c55e" /> : <Copy size={16} />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Example Usage */}
                                    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', overflow: 'hidden' }}>
                                        <div style={{ padding: '12px 24px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Terminal size={16} color="#94a3b8" />
                                            <span style={{ fontSize: '13px', fontWeight: 500, color: '#94a3b8' }}>Exemple d'utilisation (cURL)</span>
                                        </div>
                                        <pre style={{ margin: 0, padding: '24px', background: '#000', overflowX: 'auto', fontSize: '13px', color: '#e2e8f0', lineHeight: 1.6 }}>
<span style={{ color: '#f97316' }}>curl</span> -X POST {apiResult.endpoint} \
  -H <span style={{ color: '#a3e635' }}>"Content-Type: application/json"</span> \
  -H <span style={{ color: '#a3e635' }}>"X-Agent-Key: {apiResult.api_key}"</span> \
  -d <span style={{ color: '#a3e635' }}>{`'{"message": "Hello World!"}'`}</span>
                                        </pre>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '48px' }}>
                                    <button onClick={() => navigate('/Home')} style={{ ...btnStyle, background: 'transparent', border: '1px solid #334155', padding: '12px 32px' }}>
                                        Retour au tableau de bord
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ERROR STATE */}
                        {status === 'error' && (
                            <div style={{ animation: 'fadeIn 0.3s', textAlign: 'center', padding: '60px 0', maxWidth: '500px', margin: '0 auto' }}>
                                <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#ef4444' }}>
                                    <AlertCircle size={32} />
                                </div>
                                <h2 style={{ fontSize: '24px', fontWeight: 600, color: '#f8fafc', marginBottom: '16px' }}>Échec du déploiement</h2>
                                <div style={{ background: '#0f172a', border: '1px solid #ef4444', borderRadius: '8px', padding: '16px', color: '#fca5a5', fontSize: '14px', marginBottom: '32px' }}>
                                    {deployError}
                                </div>
                                <button onClick={() => { setStatus('idle'); setStep(3); }} style={{ ...btnStyle, background: '#f8fafc', color: '#0f172a', margin: '0 auto' }}>
                                    Réessayer le déploiement
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            </main>

            <style>{`
                @keyframes fadeInUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
                @keyframes fadeIn { from{opacity:0} to{opacity:1} }
                @keyframes scaleIn { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
                @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
                @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
                .cursor-blink { animation: blink 1s step-end infinite; }
                .deploy-spinner svg { animation: spin 2s linear infinite; }
            `}</style>
        </div>
        </>
    );
};

// ─── Helpers UI ───────────────────────────────
const inputStyle: React.CSSProperties = {
    width: '100%',
    background: '#000000',
    border: '1px solid #334155',
    borderRadius: '8px',
    padding: '12px 16px',
    color: '#f8fafc',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
};

const btnStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 24px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
};

const Card = ({ children }: { children: React.ReactNode }) => (
    <div style={{
        background: '#0f172a',
        border: '1px solid #1e293b',
        borderRadius: '12px',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    }}>
        {children}
    </div>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#e2e8f0', marginBottom: '8px' }}>
            {label}
        </label>
        {children}
    </div>
);

const SummaryItem = ({ label, value }: { label: string; value: string }) => (
    <div>
        <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>{label}</div>
        <div style={{ fontSize: '14px', color: '#e2e8f0', fontWeight: 500 }}>{value}</div>
    </div>
);