import React, { useState, useEffect } from 'react';
import { Database, Trash2, Upload, FileText, Search, Plus, RefreshCw, X, CheckCircle2, AlertCircle, GitBranch, Cpu } from 'lucide-react';

interface UploadStatus {
  success: boolean;
  message: string;
}

const EMBEDDING_OPTIONS = [
  {
    key: 'bge',
    label: 'BGE — BAAI/bge-small-en-v1.5',
    dim: '384 dim',
    description: 'Rapide, léger, excellent pour l\'anglais et le multilangue.',
  },
  {
    key: 'mpnet',
    label: 'MPNET — all-mpnet-base-v2',
    dim: '768 dim',
    description: 'Plus précis, meilleure capture du contexte sémantique.',
  },
];

export const DataManagementPage = () => {
  const [collections, setCollections] = useState<string[]>([]);
  const [filteredCollections, setFilteredCollections] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Ingestion
  const [isUploading, setIsUploading] = useState(false);
  const [collectionName, setCollectionName] = useState('');
  const [embeddingMethod, setEmbeddingMethod] = useState('bge');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus | null>(null);
  const [showIngestion, setShowIngestion] = useState(false);

  useEffect(() => { fetchCollections(); }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredCollections(collections);
    } else {
      setFilteredCollections(
        collections.filter(c => c.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
  }, [searchQuery, collections]);

  const fetchCollections = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/vectors/collections');
      if (res.ok) {
        const data = await res.json();
        setCollections(data.collections || []);
        setFilteredCollections(data.collections || []);
        setError(null);
      } else {
        setError('Erreur lors de la récupération des collections.');
      }
    } catch {
      setError('Impossible de contacter le serveur. Vérifiez que le backend est lancé.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCollection = async (name: string) => {
    if (!confirm(`Supprimer définitivement la collection "${name}" ?`)) return;
    try {
      const res = await fetch(`http://localhost:8000/api/vectors/collections/${name}`, { method: 'DELETE' });
      if (res.ok) setCollections(prev => prev.filter(c => c !== name));
      else alert('Erreur lors de la suppression.');
    } catch {
      alert('Impossible de contacter le serveur.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setSelectedFiles(Array.from(e.target.files));
  };

  const handleIndexDocuments = async () => {
    if (!collectionName.trim()) {
      setUploadStatus({ success: false, message: 'Veuillez entrer un nom de collection.' });
      return;
    }
    if (selectedFiles.length === 0) {
      setUploadStatus({ success: false, message: 'Veuillez sélectionner au moins un fichier.' });
      return;
    }

    setIsUploading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append('collection_name', collectionName.trim());
    formData.append('chunking_strategy', 'parent-child');
    formData.append('embedding_method', embeddingMethod);
    selectedFiles.forEach(file => formData.append('files', file));

    try {
      const res = await fetch('http://localhost:8000/api/vectors/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setUploadStatus({
          success: true,
          message: `✓ ${data.chunks_created} chunks indexés dans "${data.collection}" (${data.embedding_model}, Parent-Child).`,
        });
        await fetchCollections();
        setCollectionName('');
        setSelectedFiles([]);
        setTimeout(() => setShowIngestion(false), 3000);
      } else {
        const err = await res.json();
        setUploadStatus({ success: false, message: err.detail || "Erreur lors de l'indexation." });
      }
    } catch {
      setUploadStatus({ success: false, message: 'Erreur de connexion au serveur.' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex-1 p-8 bg-slate-50 min-h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-xl">
                <Database className="text-orange-600" size={22} />
              </div>
              Gestion des Données
            </h1>
            <p className="text-slate-500 text-sm mt-1 ml-1">
              Indexez vos documents en utilisant le chunking <strong>Parent-Child</strong> pour une recherche vectorielle précise.
            </p>
          </div>
          <button
            onClick={() => { setShowIngestion(!showIngestion); setUploadStatus(null); }}
            className="px-4 py-2.5 bg-orange-600 text-white rounded-xl font-semibold text-sm hover:bg-orange-700 transition-all flex items-center gap-2 shadow-sm hover:shadow-md shadow-orange-200"
          >
            {showIngestion ? <X size={16} /> : <Plus size={16} />}
            {showIngestion ? 'Fermer' : 'Nouvelle Collection'}
          </button>
        </div>

        {/* ─── Ingestion Panel ─── */}
        {showIngestion && (
          <div className="bg-white rounded-2xl border border-orange-100 shadow-lg shadow-orange-100/40 overflow-hidden">
            {/* Panel header */}
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 px-6 py-4 border-b border-orange-100">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Upload size={18} className="text-orange-600" />
                Indexer de nouveaux documents
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Stratégie fixe : <span className="font-semibold text-orange-700">Parent-Child</span> — les gros chunks donnent du contexte au LLM, les petits assurent une recherche précise.
              </p>
            </div>

            <div className="p-6 space-y-6">

              {/* Stratégie (affichage informatif uniquement) */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="w-9 h-9 bg-orange-100 rounded-lg flex items-center justify-center">
                  <GitBranch size={18} className="text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Chunking : Parent-Child</p>
                  <p className="text-xs text-slate-500">Parents ~1500 chars • Enfants ~350 chars</p>
                </div>
                <span className="ml-auto px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-full border border-emerald-200">
                  Actif
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Colonne gauche */}
                <div className="space-y-4">
                  {/* Nom collection */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Nom de la collection
                    </label>
                    <input
                      type="text"
                      value={collectionName}
                      onChange={e => setCollectionName(e.target.value)}
                      placeholder="ex: base_connaissances_rh"
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm transition-all shadow-sm"
                    />
                  </div>

                  {/* Modèle d'embedding */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <Cpu size={14} className="text-slate-500" />
                      Modèle d'Embedding
                    </label>
                    <div className="space-y-2">
                      {EMBEDDING_OPTIONS.map(opt => (
                        <label
                          key={opt.key}
                          className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                            embeddingMethod === opt.key
                              ? 'border-orange-400 bg-orange-50/60 shadow-sm'
                              : 'border-slate-200 bg-white hover:border-orange-200'
                          }`}
                        >
                          <div className="relative flex items-center justify-center mt-0.5">
                            <input
                              type="radio"
                              name="embeddingMethod"
                              value={opt.key}
                              checked={embeddingMethod === opt.key}
                              onChange={() => setEmbeddingMethod(opt.key)}
                              className="peer sr-only"
                            />
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                              embeddingMethod === opt.key ? 'border-orange-500' : 'border-slate-300'
                            }`}>
                              {embeddingMethod === opt.key && (
                                <div className="w-2 h-2 rounded-full bg-orange-500" />
                              )}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-800">{opt.label}</span>
                              <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                                {opt.dim}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">{opt.description}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Colonne droite — Upload */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Documents à indexer
                  </label>
                  <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-orange-200 rounded-xl cursor-pointer bg-orange-50/30 hover:bg-orange-50 transition-colors group">
                    <div className="flex flex-col items-center justify-center p-4 text-center">
                      <Upload className="w-8 h-8 mb-2 text-orange-400 group-hover:text-orange-500 transition-colors" />
                      <p className="text-sm font-semibold text-slate-700">Cliquez pour sélectionner</p>
                      <p className="text-xs text-slate-500 mt-1">PDF, TXT, MD</p>
                    </div>
                    <input type="file" multiple accept=".pdf,.txt,.md" className="hidden" onChange={handleFileChange} />
                  </label>

                  {selectedFiles.length > 0 && (
                    <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5 max-h-28 overflow-y-auto">
                      {selectedFiles.map((f, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                          <FileText size={12} className="text-orange-500 shrink-0" />
                          <span className="truncate flex-1">{f.name}</span>
                          <span className="text-slate-400 shrink-0">{(f.size / 1024).toFixed(0)} KB</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Footer actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <div className="flex-1">
                  {uploadStatus && (
                    <div className={`flex items-start gap-2 p-3 rounded-xl text-sm font-medium ${
                      uploadStatus.success
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {uploadStatus.success
                        ? <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                        : <AlertCircle size={16} className="shrink-0 mt-0.5" />}
                      {uploadStatus.message}
                    </div>
                  )}
                </div>
                <button
                  onClick={handleIndexDocuments}
                  disabled={isUploading || selectedFiles.length === 0 || !collectionName.trim()}
                  className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-300 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl shadow-sm flex items-center gap-2 transition-all shrink-0"
                >
                  {isUploading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Indexation en cours...
                    </>
                  ) : (
                    <>
                      <Database size={16} />
                      Indexer les documents
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── Collections List ─── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between bg-slate-50/60 gap-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Database size={18} className="text-slate-400" />
              Collections existantes
              {collections.length > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-bold rounded-full">
                  {collections.length}
                </span>
              )}
            </h3>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-sm shadow-sm transition-all"
                />
              </div>
              <button
                onClick={fetchCollections}
                className="p-2 text-slate-400 hover:text-orange-600 transition-colors bg-white border border-slate-200 rounded-lg hover:border-orange-200 shadow-sm"
                title="Rafraîchir"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          <div>
            {loading ? (
              <div className="p-10 text-center">
                <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-slate-400 text-sm">Chargement des collections...</p>
              </div>
            ) : error ? (
              <div className="p-10 text-center">
                <AlertCircle size={36} className="text-red-300 mx-auto mb-3" />
                <p className="text-red-500 text-sm font-medium">{error}</p>
              </div>
            ) : filteredCollections.length === 0 ? (
              <div className="p-14 text-center flex flex-col items-center">
                <Database size={48} className="text-slate-200 mb-4" />
                <p className="text-slate-500 font-medium">Aucune collection trouvée.</p>
                <p className="text-sm text-slate-400 mt-1">
                  Cliquez sur "Nouvelle Collection" pour commencer.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {filteredCollections.map((name, idx) => (
                  <li key={idx} className="px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100 shrink-0">
                        <Database size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800">{name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                          <GitBranch size={11} />
                          Parent-Child • Prête pour la recherche vectorielle
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteCollection(name)}
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      title="Supprimer"
                    >
                      <Trash2 size={17} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
