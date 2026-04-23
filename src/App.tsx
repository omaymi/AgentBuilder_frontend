import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { MonitoringPage } from './pages/MonitoringPage';
import { BienvenuePage } from './pages/bienvenue';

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
  const { setNodes, setEdges } = useWorkflowStore();

  useEffect(() => {
    // 1. Reset immédiat pour éviter l'affichage de l'agent précédent
    console.log("🛠️ Workspace: changement d'agent détecté ->", agentId);
    setNodes([]);
    setEdges([]);
    setLoading(true);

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
      setLoading(false);
    }
  }, [agentId, setNodes, setEdges]);

  if (loading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-gray-100">Chargement de l'espace de travail...</div>;
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-100">
      {/* Top toolbar : On lui passe la fonction pour ouvrir le chat */}
      <Toolbar onReviewClick={() => setIsChatOpen(true)} agentId={agentId} />

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden relative">
        <Canvas />
        <ChatPreview
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          threadId={threadId}
          agentId={agentId || ""}
        />
        <ConfigPanel />
        <NodeLibrary />
      </div>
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
      <div className="h-screen w-screen flex items-center justify-center bg-black text-white">
        Chargement...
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