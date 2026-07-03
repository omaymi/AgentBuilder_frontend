import { useState, useEffect } from 'react';
import { Save, Trash2, Cpu, User, Palette, Bell, Download, Upload, Monitor } from 'lucide-react';

export const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  
  // Profile State
  const [profile, setProfile] = useState({
    name: localStorage.getItem('profile_name') || 'Admin User',
    email: localStorage.getItem('profile_email') || 'admin@agentbuilder.ai',
  });

  // Preferences State
  const [preferences, setPreferences] = useState({
    theme: localStorage.getItem('pref_theme') || 'light',
    language: localStorage.getItem('pref_language') || 'fr',
  });

  // Experience State
  const [experience, setExperience] = useState({
    notifications: localStorage.getItem('exp_notifications') !== 'false',
    sounds: localStorage.getItem('exp_sounds') === 'true',
  });

  const handleExport = () => {
    const data = JSON.stringify(localStorage);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agent-builder-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (typeof data === 'object' && data !== null) {
          Object.keys(data).forEach(key => localStorage.setItem(key, data[key]));
          window.location.reload();
        }
      } catch (err) {
        alert("Fichier invalide.");
      }
    };
    reader.readAsText(file);
  };

  // Keep preference state in sync if changed from sidebar
  useEffect(() => {
    const handleThemeChange = () => {
      setPreferences(prev => ({
        ...prev,
        theme: localStorage.getItem('pref_theme') || 'light'
      }));
    };
    window.addEventListener('theme-change', handleThemeChange);
    return () => window.removeEventListener('theme-change', handleThemeChange);
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    setSaveMessage('');
    setTimeout(() => {
      // Save Profile
      localStorage.setItem('profile_name', profile.name);
      localStorage.setItem('profile_email', profile.email);

      // Save Preferences
      localStorage.setItem('pref_theme', preferences.theme);
      localStorage.setItem('pref_language', preferences.language);
      
      // Apply theme to DOM
      if (preferences.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      window.dispatchEvent(new Event('theme-change'));

      // Save Experience
      localStorage.setItem('exp_notifications', experience.notifications.toString());
      localStorage.setItem('exp_sounds', experience.sounds.toString());

      setIsSaving(false);
      setSaveMessage('Paramètres sauvegardés avec succès !');
      setTimeout(() => setSaveMessage(''), 3000);
    }, 600);
  };

  const handleClearData = () => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer toutes les données locales (Profil, Clés API, paramètres, etc.) ? Cette action est irréversible.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'preferences', label: 'Préférences', icon: Palette },
    { id: 'experience', label: 'Expérience & Sauvegarde', icon: Monitor },
    { id: 'advanced', label: 'Avancé', icon: Cpu },
  ];

  return (
    <div className="flex-1 p-8 bg-slate-50 dark:bg-slate-950 min-h-full overflow-y-auto transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Paramètres</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Gérez votre profil, vos préférences et la configuration de vos agents.</p>
          </div>
          <div className="flex items-center gap-4">
            {saveMessage && <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 animate-in fade-in">{saveMessage}</span>}
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="px-5 py-2.5 bg-slate-900 dark:bg-orange-600 hover:bg-slate-800 dark:hover:bg-orange-700 disabled:bg-slate-400 dark:disabled:bg-slate-800 text-white rounded-xl font-medium transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Save size={18} />
              {isSaving ? "Sauvegarde..." : "Sauvegarder"}
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 flex-shrink-0">
            <nav className="flex flex-col gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-sm border border-slate-100 dark:border-slate-800/80' 
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200 transparent'
                    }`}
                  >
                    <Icon size={18} className={isActive ? "text-orange-600 dark:text-orange-400" : "text-slate-400 dark:text-slate-500"} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">

            {/* Profil Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Informations Personnelles</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                    Ces informations sont sauvegardées localement et modifient la façon dont l'application s'adresse à vous.
                  </p>
                  
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-20 h-20 bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 rounded-full flex items-center justify-center text-3xl font-bold border-2 border-white dark:border-slate-800 shadow-md uppercase">
                      {profile.name ? profile.name.charAt(0) : 'U'}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">{profile.name}</h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{profile.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Nom complet</label>
                      <input 
                        type="text" 
                        value={profile.name}
                        onChange={(e) => setProfile({...profile, name: e.target.value})}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-slate-700 dark:text-slate-200" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Adresse Email</label>
                      <input 
                        type="email" 
                        value={profile.email}
                        onChange={(e) => setProfile({...profile, email: e.target.value})}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-slate-700 dark:text-slate-200" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">Apparence & Langue</h3>
                  
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Thème de l'interface</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Changez entre le mode clair et le mode sombre.</p>
                      </div>
                      <select 
                        value={preferences.theme}
                        onChange={(e) => setPreferences({...preferences, theme: e.target.value})}
                        className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-200 font-medium outline-none min-w-[200px] cursor-pointer"
                      >
                        <option value="light">Clair (Light)</option>
                        <option value="dark">Sombre (Dark)</option>
                      </select>
                    </div>
                    
                    <hr className="border-slate-100 dark:border-slate-800" />
                    
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Langue</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Langue de l'interface utilisateur.</p>
                      </div>
                      <select 
                        value={preferences.language}
                        onChange={(e) => setPreferences({...preferences, language: e.target.value})}
                        className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-200 font-medium outline-none min-w-[200px] cursor-pointer"
                      >
                        <option value="fr">Français</option>
                        <option value="en">English</option>
                        <option value="es">Español</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Experience & Export Tab */}
            {activeTab === 'experience' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">Expérience Utilisateur</h3>
                  
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg">
                          <Bell size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Notifications d'état</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Afficher des messages lors d'actions réussies.</p>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={experience.notifications} onChange={(e) => setExperience({...experience, notifications: e.target.checked})} />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 dark:peer-focus:ring-orange-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-orange-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Sauvegarde & Export</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                    Exportez toute votre configuration locale (agents, préférences) vers un fichier JSON ou importez-en une.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                      onClick={handleExport}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/40 rounded-xl font-medium transition-colors border border-orange-200/50 dark:border-orange-800/50 cursor-pointer"
                    >
                      <Download size={18} />
                      Exporter les données
                    </button>
                    
                    <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl font-medium transition-colors cursor-pointer border border-slate-200 dark:border-slate-700">
                      <Upload size={18} />
                      Importer un fichier
                      <input 
                        type="file" 
                        accept=".json"
                        className="hidden" 
                        onChange={handleImport}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Advanced Tab */}
            {activeTab === 'advanced' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Gestion des données locales</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                    Votre application stocke toutes vos données en local (Clés API, profil, préférences).
                  </p>

                  <div className="flex items-center justify-between p-4 bg-red-50/50 dark:bg-red-950/10 border border-red-100 dark:border-red-900/20 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors">
                    <div>
                      <h4 className="text-sm font-bold text-red-800 dark:text-red-300">Réinitialiser l'application</h4>
                      <p className="text-xs text-red-600/80 dark:text-red-400/80 mt-1">Supprime toutes les données enregistrées.</p>
                    </div>
                    <button 
                      onClick={handleClearData}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
                    >
                      <Trash2 size={16} />
                      Effacer tout
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};
