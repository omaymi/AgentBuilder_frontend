import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { MonitoringPage } from './pages/MonitoringPage';
import { BienvenuePage } from './pages/bienvenue';
import { DataManagementPage } from './pages/DataManagementPage';
import { SettingsPage } from './pages/SettingsPage';

// 1. Imports de tes composants existants
import { Toolbar } from './components/Toolbar/Toolbar';
import { NodeLibrary } from './components/NodeLibrary/NodeLibrary';
import { Canvas } from './components/Canvas/Canvas';
import { ConfigPanel } from './components/ConfigPanel/ConfigPanel';
import { ChatPreview } from './components/workflow/ChatPreview';
import { useWorkflowStore } from './store/workflowStore';
import { MainLayout } from './layouts/MainLayout';
// 2. Imports de l'authentification (Ajuste les chemins selon tes dossiers)
import { AuthProvider, useAuth } from './hooks/AuthContext'; // <-- Le fichier qu'on a créé tout à l'heure
import { LoginPage } from './pages/LoginPage'; // <-- Ta page de login
import { SignupPage } from './pages/SignupPage';
import { DeployPage } from './pages/deploy'; // <-- Ta page d'inscription
import 'reactflow/dist/style.css';
import './App.css';

// ==========================================
// COMPOSANT 1 : TON INTERFACE PRINCIPALE (Ce qui était dans ton App avant)
// ==========================================
function BuilderWorkspace() {
  const { agentId } = useParams<{ agentId: string }>();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [threadId] = useState(() => crypto.randomUUID());
  const [loading, setLoading] = useState(true);
  const { setNodes, setEdges, selectedNode } = useWorkflowStore();

  useEffect(() => {
    // 1. Reset immédiat pour éviter l'affichage de l'agent précédent
    console.log("🛠️ Workspace: changement d'agent détecté ->", agentId);
    // faire le reset de façon asynchrone pour éviter les rendus en cascade
    setTimeout(() => {
      setNodes([]);
      setEdges([]);
      setLoading(true);
    }, 0);

    if (agentId) {
      console.log(`📡 Chargement des données pour l'agent ${agentId}...`);
      fetch(`http://localhost:8000/api/agents/${agentId}/graph`)
        .then(res => {
          if (!res.ok) throw new Error("Failed to load graph");
          return res.json();
        })
        .then(data => {
          console.log("📥 Données reçues du serveur:", data);
          // 2. On applique les nodes/edges s'ils existent, sinon on garde vide []
          setNodes(data.nodes || []);
          setEdges(data.edges || []);
          console.log(`✅ Graphe chargé : ${(data.nodes || []).length} nodes.`);
          setLoading(false);
        })
        .catch(err => {
          console.error("❌ Erreur de chargement du graphe:", err);
          setLoading(false);
        });
    } else {
      console.log("Pas d'agentId, démarrage avec un workspace vide.");
      setTimeout(() => setLoading(false), 0);
    }
  }, [agentId, setNodes, setEdges]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#09090b] text-white">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-t-2 border-orange-500 animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-r-2 border-amber-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
        </div>
        <div className="mt-6 text-zinc-400 font-medium animate-pulse tracking-wide">Chargement de l'espace de travail...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans">
      
      {/* Panneau Latéral Gauche : Bibliothèque */}
      <NodeLibrary />

      {/* Zone Principale : Canvas au fond, Toolbar flottante au-dessus */}
      <div className="flex-1 relative h-full w-full overflow-hidden">
        
        {/* Toolbar Flottante (Absolute Center Top) */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50">
          <Toolbar onReviewClick={() => setIsChatOpen(true)} agentId={agentId} />
        </div>

        {/* Le Canvas prend toute la place */}
        <div className="absolute inset-0">
          <Canvas />
        </div>

        {/* Chat Preview (Flottant) */}
        <ChatPreview
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          threadId={threadId}
          agentId={agentId || ""}
        />
      </div>

      {/* Modale de Configuration (affichée par dessus tout) */}
      {selectedNode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <ConfigPanel />
        </div>
      )}
      
    </div>
  );
}

// ==========================================
// COMPOSANT 2 : ROUTE PROTÉGÉE (Empêche l'accès sans être connecté)
// ==========================================
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  // Pendant qu'on vérifie si le token est valide dans le localStorage
  if (isLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#09090b] text-white">
        <div className="relative w-12 h-12 flex items-center justify-center mb-4">
          <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-amber-400 rounded-xl shadow-[0_0_20px_rgba(249,115,22,0.4)] animate-pulse" />
        </div>
        <div className="text-zinc-500 text-sm font-medium">Authentification...</div>
      </div>
    );
  }

  // Si pas connecté, on renvoie vers le login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Si connecté, on affiche le contenu (le BuilderWorkspace)
  return <>{children}</>;
};

// ==========================================
// COMPOSANT 3 : APP PRINCIPALE (Le point d'entrée avec le Routeur)
// ==========================================
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Routes publiques */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/deploy" element={<DeployPage />} />

          <Route element={<MainLayout />}>
            <Route path="/monitoring/:agentId?" element={<MonitoringPage />} />
            <Route path="/data" element={<ProtectedRoute><DataManagementPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route
              path="/BuilderWorkspace/:agentId?"
              element={
                <ProtectedRoute>
                  <BuilderWorkspace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/Home"
              element={
                <ProtectedRoute>
                  {/* <BuilderWorkspace /> */}
                  <BienvenuePage />
                </ProtectedRoute>
              }
            />
          </Route>
          {/* Redirection si l'utilisateur tape n'importe quoi dans l'URL */}
          <Route path="*" element={<Navigate to="/Home" replace />} />
        </Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;