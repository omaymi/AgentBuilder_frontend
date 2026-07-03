import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import LogoChat from '../assets/chat-noir (1).png';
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
        <span className="animate-pulse border-r-2 border-orange-500 ml-1"></span>
      </span>
    );
  };


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login(email, password, rememberMe);

      if (result.success) {
        navigate('/Home');
      } else {
        setError(result.error || 'Erreur de connexion');
      }
    } catch (err) {
      setError('Le serveur ne répond pas. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex overflow-hidden bg-[#09090b] font-sans">

      {/* 1. BACKGROUND EFFECTS (Animated Mesh Gradient) */}
      <div className="absolute inset-0 z-0 overflow-hidden noise">
        {/* Orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-600/20 rounded-full blur-[120px] mix-blend-screen animate-blob" />
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-amber-500/10 rounded-full blur-[120px] mix-blend-screen animate-blob delay-800" />
        <div className="absolute bottom-[-20%] left-[20%] w-[60%] h-[60%] bg-orange-500/10 rounded-full blur-[120px] mix-blend-screen animate-blob delay-450" />
      </div>

      {/* 2. CONTENU PRINCIPAL */}
      <div className="relative z-10 flex w-full">

        {/* --- LEFT SIDE: HERO SECTION (Masqué sur mobile) --- */}
        <div className="hidden lg:flex lg:w-1/2 p-16 items-center justify-center animate-fade-in">
          <div className="max-w-xl">
            {/* Logo & Brand */}
            <div className="mb-10 flex items-center gap-4 animate-slide-in-left delay-75">
              <div className="relative">
                <div className="absolute inset-0 bg-orange-500 rounded-2xl blur-lg opacity-40 animate-glow-pulse" />
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/30">
                  <img src={LogoChat} alt="Logo" className="w-10 h-10 object-contain brightness-0 invert" />
                </div>
              </div>
              <span className="text-3xl font-extrabold text-white tracking-tight">
                Agent Builder
              </span>
            </div>

            {/* Hero Text */}
            <h1 className="text-5xl font-black text-white mb-6 leading-[1.1] animate-slide-in-left delay-150">
              Deploy your ideas<br />
              with <span className="text-gradient-orange">Intelligence</span>
            </h1>

            <p className="text-lg text-zinc-400 mb-10 leading-relaxed min-h-[80px] animate-slide-in-left delay-225">
              <TypewriterLoop
                text="Créez des agents IA puissants avec une interface visuelle intuitive. Transformez vos idées en workflows automatisés en quelques clics."
                delay={40}
                pause={4000}
            />
            </p>

            {/* Features List */}
            <div className="space-y-5 animate-slide-in-left delay-300">
              {[
                "Interface drag & drop intuitive",
                "Agents IA puissants avec LangGraph",
                "Recherche sémantique avec Qdrant"
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-4 text-white group">
                  <div className="w-8 h-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl flex items-center justify-center group-hover:bg-orange-500/20 group-hover:border-orange-500/30 transition-all duration-300">
                    <span className="text-orange-400 font-bold group-hover:scale-110 transition-transform">✓</span>
                  </div>
                  <span className="text-lg font-medium text-zinc-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* --- RIGHT SIDE: LOGIN FORM --- */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12 animate-fade-up delay-150">
          {/* Card Glassmorphism */}
          <div className="w-full max-w-md bg-white/[0.02] backdrop-blur-3xl border border-white/[0.05] p-8 lg:p-10 rounded-[2.5rem] shadow-[0_0_80px_rgba(0,0,0,0.8)] relative overflow-hidden">
            
            {/* Subtle card glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-gradient-to-b from-orange-500/10 to-transparent opacity-50 pointer-events-none" />

            {/* Mobile Logo Only */}
            <div className="lg:hidden mb-8 flex flex-col items-center gap-4">
               <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/30">
                  <img src={LogoChat} alt="Logo" className="w-10 h-10 object-contain brightness-0 invert" />
                </div>
              <span className="text-xl font-bold text-white">Agent Builder</span>
            </div>

            <div className="text-center mb-10 relative z-10">
              <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">Bienvenue</h2>
              <p className="text-zinc-400 font-medium">Connectez-vous pour continuer</p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 animate-fade-in">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6 relative z-10">
              {/* Email */}
              <div className="space-y-2 group">
                <label className="text-sm font-semibold text-zinc-400 ml-1 group-focus-within:text-orange-500 transition-colors">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-orange-500 transition-colors" size={20} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500/50 transition-all font-medium"
                    placeholder="nom@exemple.com"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2 group">
                <label className="text-sm font-semibold text-zinc-400 ml-1 group-focus-within:text-orange-500 transition-colors">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-orange-500 transition-colors" size={20} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500/50 transition-all font-medium"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Options */}
              <div className="flex items-center justify-between px-1">
                <label className="flex items-center group cursor-pointer">
                  <div className="relative flex items-center justify-center w-5 h-5 rounded border border-zinc-700 bg-zinc-900/50 group-hover:border-orange-500/50 transition-colors">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="peer absolute w-full h-full opacity-0 cursor-pointer"
                    />
                    <svg className="w-3.5 h-3.5 text-orange-500 pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 14 14" fill="none">
                      <path d="M2 7.5L5.5 11L12 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span className="ml-3 text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">Se souvenir de moi</span>
                </label>
                <button type="button" className="text-sm text-orange-500 hover:text-orange-400 font-semibold hover:underline transition-all">
                  Oublié ?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn-shimmer w-full py-4 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-orange-600/20 hover:shadow-orange-500/40 disabled:opacity-50 hover:-translate-y-0.5 active:translate-y-0 mt-2"
              >
                {isLoading ? "Connexion en cours..." : "Se connecter"}
              </button>
            </form>

            <div className="mt-8 text-center relative z-10">
              <p className="text-zinc-500 text-sm font-medium">
                Pas encore de compte ?{' '}
                <button onClick={() => navigate('/signup')} className="text-white font-bold hover:text-orange-400 transition-colors">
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
