import { useState } from 'react';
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

    const [step, setStep] = useState(1); // 1 = Config, 2 = Paramètres, 3 = Confirmation
    const [status, setStatus] = useState<DeployStatus>('idle');
    const [copied, setCopied] = useState(false);
    const [copiedKey, setCopiedKey] = useState(false);
    const [apiResult, setApiResult] = useState<{ api_key: string; endpoint: string } | null>(null);
    const [deployError, setDeployError] = useState<string | null>(null);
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
        try {
            const res = await fetch(`http://localhost:8000/api/agents/${agentInfo.id}/publish`, {
                method: 'POST',
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Erreur lors de la publication');
            }
            const data = await res.json();
            setApiResult({ api_key: data.api_key, endpoint: `http://localhost:8000${data.endpoint}` });
            setStatus('success');
        } catch (e: any) {
            setDeployError(e.message || 'Erreur inconnue');
            setStatus('error');
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
            color: 'white',
            fontFamily: "'Inter', sans-serif",
            display: 'flex',
            flexDirection: 'column',
        }}>
            {/* ── Header ── */}
            <header style={{
                padding: '20px 32px',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                background: 'rgba(0,0,0,0.2)',
                backdropFilter: 'blur(12px)',
            }}>
                <button
                    onClick={() => navigate('/Home')}
                    style={{
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        color: 'white',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                    }}
                >
                    <ChevronLeft size={16} /> Retour
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '36px', height: '36px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <Rocket size={18} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>Publier l'Agent</h1>
                        <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>{config.agentName}</p>
                    </div>
                </div>

                {/* Stepper */}
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {[1, 2, 3].map((s) => (
                        <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                                width: '28px', height: '28px', borderRadius: '50%',
                                background: step >= s ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '12px', fontWeight: 600,
                                border: step === s ? '2px solid #a78bfa' : '2px solid transparent',
                                transition: 'all 0.3s',
                            }}>
                                {step > s ? <Check size={12} /> : s}
                            </div>
                            {s < 3 && <div style={{ width: '24px', height: '2px', background: step > s ? '#6366f1' : 'rgba(255,255,255,0.15)', transition: 'background 0.3s' }} />}
                        </div>
                    ))}
                </div>
            </header>

            {/* ── Body ── */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '40px 24px' }}>
                <div style={{ width: '100%', maxWidth: '680px' }}>

                    {/* ══ ÉTAPE 1 : Configuration ══ */}
                    {step === 1 && (
                        <div>
                            <SectionTitle icon={<Zap size={18} />} title="Configuration de l'agent" subtitle="Définissez le nom et la description publique de votre agent" />

                            <Card>
                                <Field label="Nom de l'agent">
                                    <input
                                        value={config.agentName}
                                        onChange={(e) => setConfig({ ...config, agentName: e.target.value })}
                                        style={inputStyle}
                                        placeholder="Ex: Assistant Juridique"
                                    />
                                </Field>
                                <Field label="Description publique">
                                    <textarea
                                        value={config.description}
                                        onChange={(e) => setConfig({ ...config, description: e.target.value })}
                                        rows={3}
                                        style={{ ...inputStyle, resize: 'vertical' }}
                                        placeholder="Décrivez ce que fait votre agent..."
                                    />
                                </Field>
                                <Field label="Version">
                                    <input
                                        value={config.version}
                                        onChange={(e) => setConfig({ ...config, version: e.target.value })}
                                        style={inputStyle}
                                        placeholder="1.0.0"
                                    />
                                </Field>
                            </Card>

                            {/* Visibilité */}
                            <SectionTitle icon={<Globe size={18} />} title="Visibilité" subtitle="Qui peut accéder à votre agent ?" style={{ marginTop: '28px' }} />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                {(['public', 'private'] as const).map((v) => (
                                    <div
                                        key={v}
                                        onClick={() => setConfig({ ...config, visibility: v })}
                                        style={{
                                            padding: '16px',
                                            borderRadius: '12px',
                                            border: `2px solid ${config.visibility === v ? '#6366f1' : 'rgba(255,255,255,0.1)'}`,
                                            background: config.visibility === v ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.04)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        <div style={{
                                            width: '36px', height: '36px',
                                            background: config.visibility === v ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.08)',
                                            borderRadius: '8px',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}>
                                            {v === 'public' ? <Globe size={16} /> : <Lock size={16} />}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '14px', textTransform: 'capitalize' }}>{v === 'public' ? 'Public' : 'Privé'}</div>
                                            <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                                                {v === 'public' ? 'Accessible à tous' : 'Accès restreint'}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ══ ÉTAPE 2 : Paramètres avancés ══ */}
                    {step === 2 && (
                        <div>
                            <SectionTitle icon={<Shield size={18} />} title="Sécurité & Limites" subtitle="Configurez les accès et les limites d'utilisation" />

                            <Card>
                                {/* Auth toggle */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '14px' }}>Authentification requise</div>
                                        <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Les appels API nécessitent une clé d'API</div>
                                    </div>
                                    <div
                                        onClick={() => setConfig({ ...config, requireAuth: !config.requireAuth })}
                                        style={{
                                            width: '48px', height: '26px', borderRadius: '13px',
                                            background: config.requireAuth ? '#6366f1' : 'rgba(255,255,255,0.15)',
                                            cursor: 'pointer',
                                            position: 'relative',
                                            transition: 'background 0.3s',
                                        }}
                                    >
                                        <div style={{
                                            width: '20px', height: '20px', borderRadius: '50%',
                                            background: 'white',
                                            position: 'absolute',
                                            top: '3px',
                                            left: config.requireAuth ? '25px' : '3px',
                                            transition: 'left 0.3s',
                                        }} />
                                    </div>
                                </div>

                                <Field label="Rate limit (requêtes / minute)">
                                    <input
                                        type="number"
                                        value={config.rateLimit}
                                        onChange={(e) => setConfig({ ...config, rateLimit: e.target.value })}
                                        style={inputStyle}
                                        min={1}
                                    />
                                </Field>

                                <Field label="Région de déploiement">
                                    <select
                                        value={config.region}
                                        onChange={(e) => setConfig({ ...config, region: e.target.value })}
                                        style={inputStyle}
                                    >
                                        <option value="eu-west-1">🇪🇺 Europe Ouest (Paris)</option>
                                        <option value="us-east-1">🇺🇸 USA Est (Virginie)</option>
                                        <option value="ap-southeast-1">🌏 Asie Pacifique (Singapour)</option>
                                    </select>
                                </Field>
                            </Card>

                            {/* Aperçu endpoint */}
                            <SectionTitle icon={<Code2 size={18} />} title="Endpoint API généré" subtitle="URL qui sera disponible après déploiement" style={{ marginTop: '28px' }} />
                            <div style={{
                                background: 'rgba(0,0,0,0.4)',
                                border: '1px solid rgba(99,102,241,0.3)',
                                borderRadius: '12px',
                                padding: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                            }}>
                                <code style={{ flex: 1, fontSize: '12px', color: '#a5b4fc', wordBreak: 'break-all' }}>
                                    POST http://localhost:8000/api/execute/{agentInfo?.id ?? '<agent_id>'}
                                </code>
                                <button onClick={() => handleCopy(`http://localhost:8000/api/execute/${agentInfo?.id ?? ''}`, setCopied)} style={{
                                    background: 'rgba(99,102,241,0.2)',
                                    border: '1px solid rgba(99,102,241,0.4)',
                                    color: 'white', cursor: 'pointer',
                                    padding: '8px', borderRadius: '8px',
                                    display: 'flex', alignItems: 'center',
                                    flexShrink: 0,
                                }}>
                                    {copied ? <Check size={16} style={{ color: '#4ade80' }} /> : <Copy size={16} />}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ══ ÉTAPE 3 : Confirmation & Déploiement ══ */}
                    {step === 3 && (
                        <div>
                            {status === 'idle' && (
                                <>
                                    <SectionTitle icon={<Activity size={18} />} title="Récapitulatif" subtitle="Vérifiez les informations avant de publier" />
                                    <Card>
                                        {[
                                            { label: 'Nom', value: config.agentName },
                                            { label: 'Version', value: config.version },
                                            { label: 'Visibilité', value: config.visibility === 'public' ? '🌐 Public' : '🔒 Privé' },
                                            { label: 'Authentification', value: config.requireAuth ? '✅ Requise' : '❌ Désactivée' },
                                            { label: 'Rate limit', value: `${config.rateLimit} req/min` },
                                            { label: 'Région', value: config.region },
                                        ].map(({ label, value }) => (
                                            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                                <span style={{ color: '#94a3b8', fontSize: '13px' }}>{label}</span>
                                                <span style={{ fontWeight: 600, fontSize: '13px' }}>{value}</span>
                                            </div>
                                        ))}
                                        {config.description && (
                                            <div style={{ marginTop: '12px' }}>
                                                <span style={{ color: '#94a3b8', fontSize: '12px' }}>Description</span>
                                                <p style={{ fontSize: '13px', marginTop: '4px', color: '#e2e8f0' }}>{config.description}</p>
                                            </div>
                                        )}
                                    </Card>

                                    <div style={{ marginTop: '16px', padding: '12px 16px', background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: '10px', display: 'flex', gap: '10px' }}>
                                        <AlertCircle size={16} style={{ color: '#fbbf24', flexShrink: 0, marginTop: '1px' }} />
                                        <p style={{ fontSize: '12px', color: '#fde68a', margin: 0 }}>
                                            Le déploiement rendra votre agent disponible via API. Assurez-vous que la configuration est correcte avant de continuer.
                                        </p>
                                    </div>
                                </>
                            )}

                            {/* Deploying animation */}
                            {status === 'deploying' && (
                                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                                    <div style={{
                                        width: '72px', height: '72px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        margin: '0 auto 20px',
                                        animation: 'pulse 1.5s infinite',
                                    }}>
                                        <Rocket size={32} />
                                    </div>
                                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Déploiement en cours...</h2>
                                    <p style={{ color: '#94a3b8', fontSize: '14px' }}>Préparation des serveurs et configuration des routes API</p>
                                    <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '300px', margin: '32px auto 0' }}>
                                        {['Compilation du workflow', 'Configuration de l\'API Gateway', 'Allocation des ressources', 'Tests de santé...'].map((step, i) => (
                                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', animation: `fadeIn 0.5s ${i * 0.4}s both` }}>
                                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#6366f1', flexShrink: 0 }} />
                                                <span style={{ fontSize: '12px', color: '#94a3b8' }}>{step}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Success */}
                            {status === 'success' && apiResult && (
                                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                    <div style={{
                                        width: '72px', height: '72px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #10b981, #059669)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        margin: '0 auto 20px',
                                    }}>
                                        <CheckCircle2 size={36} />
                                    </div>
                                    <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Agent publié ! 🎉</h2>
                                    <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px' }}>Votre agent est maintenant disponible via API</p>

                                    {/* Endpoint */}
                                    <div style={{ textAlign: 'left', maxWidth: '540px', margin: '0 auto 16px' }}>
                                        <p style={{ fontSize: '11px', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Endpoint</p>
                                        <div style={{
                                            background: 'rgba(0,0,0,0.4)',
                                            border: '1px solid rgba(16,185,129,0.3)',
                                            borderRadius: '10px', padding: '12px 14px',
                                            display: 'flex', alignItems: 'center', gap: '10px',
                                        }}>
                                            <code style={{ flex: 1, fontSize: '12px', color: '#6ee7b7', wordBreak: 'break-all' }}>
                                                POST {apiResult.endpoint}
                                            </code>
                                            <button onClick={() => handleCopy(apiResult.endpoint, setCopied)} style={{
                                                background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)',
                                                color: 'white', cursor: 'pointer', padding: '6px', borderRadius: '6px',
                                                display: 'flex', alignItems: 'center', flexShrink: 0,
                                            }}>
                                                {copied ? <Check size={14} style={{ color: '#4ade80' }} /> : <Copy size={14} />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Clé API */}
                                    <div style={{ textAlign: 'left', maxWidth: '540px', margin: '0 auto 16px' }}>
                                        <p style={{ fontSize: '11px', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Clé API <span style={{ color: '#f59e0b' }}>(copiez-la, elle ne sera plus affichée !)</span></p>
                                        <div style={{
                                            background: 'rgba(0,0,0,0.5)',
                                            border: '2px solid rgba(251,191,36,0.4)',
                                            borderRadius: '10px', padding: '12px 14px',
                                            display: 'flex', alignItems: 'center', gap: '10px',
                                        }}>
                                            <code style={{ flex: 1, fontSize: '12px', color: '#fde68a', wordBreak: 'break-all', fontWeight: 600 }}>
                                                {apiResult.api_key}
                                            </code>
                                            <button onClick={() => handleCopy(apiResult.api_key, setCopiedKey)} style={{
                                                background: 'rgba(251,191,36,0.15)', border: '1px solid rgba(251,191,36,0.4)',
                                                color: 'white', cursor: 'pointer', padding: '6px', borderRadius: '6px',
                                                display: 'flex', alignItems: 'center', flexShrink: 0,
                                            }}>
                                                {copiedKey ? <Check size={14} style={{ color: '#4ade80' }} /> : <Copy size={14} />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Exemple curl */}
                                    <div style={{ textAlign: 'left', maxWidth: '540px', margin: '0 auto 24px' }}>
                                        <p style={{ fontSize: '11px', color: '#64748b', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Exemple d'appel</p>
                                        <pre style={{
                                            background: 'rgba(0,0,0,0.5)',
                                            border: '1px solid rgba(99,102,241,0.25)',
                                            borderRadius: '10px', padding: '14px',
                                            fontSize: '11px', color: '#a5b4fc',
                                            overflowX: 'auto', margin: 0, textAlign: 'left',
                                        }}>{`curl -X POST ${apiResult.endpoint} \\\n  -H "Content-Type: application/json" \\\n  -H "X-Agent-Key: ${apiResult.api_key}" \\\n  -d '{"message": "Bonjour !"}'`}</pre>
                                    </div>

                                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                                        <button onClick={() => navigate('/Home')} style={{
                                            ...btnStyle,
                                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        }}>
                                            Retour au Dashboard
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Error */}
                            {status === 'error' && (
                                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                    <div style={{
                                        width: '72px', height: '72px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        margin: '0 auto 20px',
                                    }}>
                                        <AlertCircle size={36} />
                                    </div>
                                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Erreur de publication</h2>
                                    <p style={{ color: '#fca5a5', fontSize: '14px', marginBottom: '24px' }}>{deployError}</p>
                                    <button onClick={() => { setStatus('idle'); setStep(3); }} style={{ ...btnStyle, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }}>
                                        Réessayer
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Navigation boutons bas ── */}
                    {status === 'idle' && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
                            <button
                                onClick={() => step > 1 ? setStep(step - 1) : navigate('/Home')}
                                style={{ ...btnStyle, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
                            >
                                <ChevronLeft size={16} /> {step === 1 ? 'Annuler' : 'Précédent'}
                            </button>
                            {step < 3 ? (
                                <button
                                    onClick={() => setStep(step + 1)}
                                    disabled={!config.agentName}
                                    style={{ ...btnStyle, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', opacity: !config.agentName ? 0.5 : 1 }}
                                >
                                    Suivant <ChevronRight size={16} />
                                </button>
                            ) : (
                                <button
                                    onClick={handleDeploy}
                                    style={{ ...btnStyle, background: 'linear-gradient(135deg, #10b981, #059669)', padding: '12px 28px' }}
                                >
                                    <Rocket size={16} /> Publier l'agent
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.08);opacity:0.85} }
                @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
            `}</style>
        </div>
    );
};

// ─── Helpers UI ───────────────────────────────
const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '10px',
    padding: '10px 14px',
    color: 'white',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
};

const btnStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    borderRadius: '10px',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
    transition: 'opacity 0.2s',
};

const Card = ({ children }: { children: React.ReactNode }) => (
    <div style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '14px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
    }}>
        {children}
    </div>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#94a3b8', marginBottom: '6px' }}>
            {label}
        </label>
        {children}
    </div>
);

const SectionTitle = ({ icon, title, subtitle, style }: { icon: React.ReactNode; title: string; subtitle: string; style?: React.CSSProperties }) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '16px', ...style }}>
        <div style={{
            width: '32px', height: '32px',
            background: 'rgba(99,102,241,0.2)',
            borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#a78bfa', flexShrink: 0,
        }}>
            {icon}
        </div>
        <div>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>{title}</div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{subtitle}</div>
        </div>
    </div>
);