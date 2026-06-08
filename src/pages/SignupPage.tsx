import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react';
import { useAuth } from '../hooks/AuthContext';
// Import de tes assets
import backg from '../assets/background.png';
import LogoChat from '../assets/chat-noir (1).png';


export const SignupPage = () => {

  const { signup } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 1. Validations locales (on les garde)
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (!acceptTerms) {
      setError("Veuillez accepter les conditions d'utilisation");
      return;
    }

    setIsLoading(true);

    try {
      // 2. APPEL RÉEL AU BACKEND via le context
      const result = await signup(formData.name, formData.email, formData.password);

      if (result.success) {
        // Succès ! On redirige vers la home (l'utilisateur est maintenant connecté)
        navigate('/');
      } else {
        // Le backend a renvoyé une erreur (ex: email déjà utilisé)
        setError(result.error || "Erreur lors de l'inscription");
      }
    } catch (err) {
      setError('Une erreur réseau est survenue.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex overflow-hidden bg-black font-sans">

      {/* 1. BACKGROUND IMAGE (Global) */}
      <div className="absolute inset-0 z-0">
        <img
          src={backg}
          alt="background"
          className="w-full h-full object-cover blur-[6px] scale-105 opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/20 to-black/70" />
      </div>

      {/* 2. MAIN CONTENT CONTAINER */}
      <div className="relative z-10 flex w-full">

        {/* --- LEFT SIDE: HERO --- */}
        <div className="hidden lg:flex lg:w-1/2 p-16 items-center justify-center">
          <div className="max-w-xl">
            <div className="mb-10 flex items-center gap-4">
              <img src={LogoChat} alt="Logo" className="w-20 h-20 drop-shadow-2xl" />
              <span className="text-3xl font-extrabold text-white tracking-tight">Agent Builder</span>
            </div>

            <h1 className="text-5xl font-black text-white mb-8 leading-[1.1]">
              Commencez votre<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Parcours</span> Aujourd'hui
            </h1>

            <p className="text-xl text-gray-200 mb-10 leading-relaxed min-h-[80px]">
              Rejoignez des milliers d'utilisateurs qui créent des agents IA innovants. Transformez vos idées en workflows puissants.
            </p>

            <div className="space-y-5">
              {["Accès complet à tous les outils", "Pas de carte de crédit requise", "Support 24/7"].map((item, i) => (
                <div key={i} className="flex items-center gap-4 text-white group">
                  <div className="w-10 h-10 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl flex items-center justify-center group-hover:bg-yellow-500/20 transition-colors">
                    <span className="text-yellow-400 font-bold">✓</span>
                  </div>
                  <span className="text-lg font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* --- RIGHT SIDE: SIGNUP FORM --- */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          {/* Card Glassmorphism */}
          <div className="w-full max-w-md bg-white/[0.03] backdrop-blur-2xl border border-white/10 p-8 lg:p-10 rounded-[2.5rem] shadow-2xl overflow-y-auto max-h-[95vh]">

            <div className="lg:hidden mb-8 flex flex-col items-center gap-2">
              <img src={LogoChat} alt="Logo" className="w-16 h-16" />
              <span className="text-xl font-bold text-white">Agent Builder</span>
            </div>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">Créer un Compte</h2>
              <p className="text-gray-400">Commencez à créer des agents IA incroyables</p>
            </div>

            {error && (
              <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSignup} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-300 ml-1">Nom complet</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all"
                    placeholder="Jean Dupont"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-300 ml-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all"
                    placeholder="jean@exemple.com"
                    required
                  />
                </div>
              </div>

              {/* Passwords (Grid for Desktop) */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-300 ml-1">Mot de passe</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full pl-12 pr-12 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all"
                      placeholder="••••••••"
                      required
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-300 ml-1">Confirmer le mot de passe</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full pl-12 pr-12 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all"
                      placeholder="••••••••"
                      required
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Terms */}
              <label className="flex items-start mt-2 group cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="w-4 h-4 mt-1 rounded border-white/20 bg-white/5 text-yellow-500 focus:ring-0"
                />
                <span className="ml-3 text-xs text-gray-400 group-hover:text-gray-200 transition-colors">
                  J'accepte les <span className="text-yellow-500">Conditions d'utilisation</span> et la <span className="text-yellow-500">Politique de confidentialité</span>
                </span>
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-4 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50"
              >
                {isLoading ? "Création du compte..." : "Créer un Compte"}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-gray-400 text-sm">
                Vous avez déjà un compte ?{' '}
                <button onClick={() => navigate('/login')} className="text-white font-bold hover:underline">
                  Se connecter
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};