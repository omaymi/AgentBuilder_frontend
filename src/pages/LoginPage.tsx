import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import LogoChat from '../assets/chat-noir (1).png';
import backg from '../assets/background.png'
import { useAuth } from '../hooks/AuthContext';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const TypewriterLoop = ({ text, delay = 50, pause = 3000 }: { text: string; delay?: number; pause?: number }) => {
    const [currentText, setCurrentText] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {

      let timeout: ReturnType<typeof setTimeout>;

      if (!isDeleting && currentIndex < text.length) {
        // En train d'écrire
        timeout = setTimeout(() => {
          setCurrentText((prev) => prev + text[currentIndex]);
          setCurrentIndex((prev) => prev + 1);
        }, delay);
      } else if (isDeleting && currentIndex > 0) {
        // En train d'effacer
        timeout = setTimeout(() => {
          setCurrentText((prev) => prev.slice(0, -1));
          setCurrentIndex((prev) => prev - 1);
        }, delay / 2); // On efface plus vite qu'on écrit
      } else if (currentIndex === text.length && !isDeleting) {
        // Texte fini : on attend avant d'effacer
        timeout = setTimeout(() => setIsDeleting(true), pause);
      } else if (currentIndex === 0 && isDeleting) {
        // Texte totalement effacé : on recommence
        setIsDeleting(false);
      }

      return () => clearTimeout(timeout);
    }, [currentIndex, isDeleting, text, delay, pause]);

    return (
      <span>
        {currentText}
        <span className="animate-pulse border-r-2 border-yellow-500 ml-1"></span>
      </span>
    );
  };


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // ✅ 1. On utilise les variables email, password et rememberMe de tes states
      // Pas besoin de "formData" qui n'existe pas ici

      const result = await login(email, password, rememberMe);

      if (result.success) {
        // ✅ 2. On redirige simplement. 
        // Pourquoi ? Parce que ton AuthContext s'est déjà occupé 
        // de stocker le token dans le localStorage/sessionStorage !
        navigate('/Home');
      } else {
        // ✅ 3. On affiche l'erreur renvoyée par le backend (ex: "Identifiants incorrects")
        setError(result.error || 'Erreur de connexion');
      }
    } catch (err) {
      setError('Le serveur ne répond pas. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex overflow-hidden bg-black font-sans">

      {/* 1. BACKGROUND IMAGE (Couvre tout l'écran) */}
      <div className="absolute inset-0 z-0">
        <img
          src={backg}
          alt="background"
          className="w-full h-full object-cover blur-[6px] scale-105 opacity-50"
        // scale-105 évite les bords blancs dus au blur
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-transparent to-black/60" />
      </div>

      {/* 2. CONTENU PRINCIPAL */}
      <div className="relative z-10 flex w-full">

        {/* --- LEFT SIDE: HERO SECTION (Masqué sur mobile) --- */}
        <div className="hidden lg:flex lg:w-1/2 p-16 items-center justify-center">
          <div className="max-w-xl">
            {/* Logo & Brand */}
            <div className="mb-10 flex items-center gap-4">
              <img src={LogoChat} alt="Logo" className="w-20 h-20 drop-shadow-2xl" />
              <span className="text-3xl font-extrabold text-white tracking-tight">
                Agent Builder
              </span>
            </div>

            {/* Hero Text */}
            <h1 className="text-4xl font-black text-white mb-4 leading-[1.1]">
              Faites partie de<br />
              quelque chose de <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Magnifique</span>
            </h1>

            <p className="text-lg text-gray-200 mb-10 leading-relaxed min-h-[80px]">
              <TypewriterLoop
                text="Créez des agents IA intelligents avec une interface visuelle intuitive. Transformez vos idées en workflows puissants et automatisés."
                delay={40}
                pause={4000}
              />
            </p>

            {/* Features List */}
            <div className="space-y-5">
              {[
                "Interface drag & drop intuitive",
                "Agents IA puissants avec LangGraph",
                "Recherche sémantique avec Qdrant"
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-4 text-white group">
                  <div className="w-8 h-8 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl flex items-center justify-center group-hover:bg-yellow-500/20 transition-colors">
                    <span className="text-yellow-400 font-bold">✓</span>
                  </div>
                  <span className="text-lg font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* --- RIGHT SIDE: LOGIN FORM --- */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          {/* Card avec effet flou (Glassmorphism) */}
          <div className="w-full max-w-md bg-white/[0.03] backdrop-blur-2xl border border-white/10 p-8 lg:p-10 rounded-[2rem] shadow-2xl">

            {/* Mobile Logo Only */}
            <div className="lg:hidden mb-8 flex flex-col items-center gap-2">
              <img src={LogoChat} alt="Logo" className="w-16 h-16" />
              <span className="text-xl font-bold text-white">Agent Builder</span>
            </div>

            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-white mb-3">Bienvenue</h2>
              <p className="text-gray-400">Connectez-vous pour continuer</p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm animate-pulse">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 ml-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500/50 transition-all"
                    placeholder="nom@exemple.com"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 ml-1">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500/50 transition-all"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Options */}
              <div className="flex items-center justify-between px-1">
                <label className="flex items-center group cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-white/5 text-yellow-500 focus:ring-0 focus:ring-offset-0"
                  />
                  <span className="ml-2 text-sm text-gray-400 group-hover:text-gray-200 transition-colors">Se souvenir</span>
                </label>
                <button type="button" className="text-sm text-yellow-500 hover:text-yellow-400 font-medium">
                  Oublié ?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50"
              >
                {isLoading ? "Connexion en cours..." : "Se connecter"}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-gray-400 text-sm">
                Pas encore de compte ?{' '}
                <button onClick={() => navigate('/signup')} className="text-white font-bold hover:underline">
                  Créer un compte
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
