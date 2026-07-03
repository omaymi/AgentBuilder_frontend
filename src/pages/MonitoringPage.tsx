import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Activity,
  Zap,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Cpu,
  Database,
  Eye,
  Target
} from 'lucide-react';

interface Activity {
  id: number;
  type: 'success' | 'error' | 'warning';
  agent: string;
  action: string;
  time: string;
  duration: string;
}

interface IntentDistribution {
  intent: string;
  count: number;
}

interface MonitoringMetrics {
  totalExecutions: number;
  successRate: number;
  avgResponseTime: number;
  activeAgents: number;
  errorRate: number;
  totalTokens: number;
  intentDistribution: IntentDistribution[];
}

export const MonitoringPage = () => {
  const { agentId } = useParams<{ agentId: string }>();
  const [metrics, setMetrics] = useState<MonitoringMetrics>({
    totalExecutions: 0,
    successRate: 0,
    avgResponseTime: 0,
    activeAgents: 0,
    errorRate: 0,
    totalTokens: 0,
    intentDistribution: []
  });
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
  const [isLive, setIsLive] = useState(true);

  // Charger les données depuis l'API
  const fetchData = async () => {
    try {
      const queryParams = agentId ? `?agent_id=${agentId}` : '';
      const [statsRes, activityRes] = await Promise.all([
        fetch(`http://localhost:8000/api/monitoring/stats${queryParams}`),
        fetch(`http://localhost:8000/api/monitoring/activity${queryParams}`)
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setMetrics(statsData);
      }

      if (activityRes.ok) {
        const activityData = await activityRes.json();
        setRecentActivities(activityData);
      }
    } catch (error) {
      console.error("Erreur monitoring:", error);
    }
  };

  useEffect(() => {
    fetchData();

    if (!isLive) return;
    const interval = setInterval(fetchData, 5000); // Rafraîchir toutes les 5 secondes
    return () => clearInterval(interval);
  }, [isLive, agentId]);

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 min-h-full overflow-y-auto p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Monitoring</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Supervisez les performances de vos agents en temps réel.</p>
          </div>

          {/* Live Indicator */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border shadow-sm cursor-pointer ${
                isLive
                  ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-950/40'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/80'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : 'bg-slate-400'}`} />
              {isLive ? 'EN DIRECT' : 'EN PAUSE'}
            </button>

            <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <Clock size={16} className="text-orange-500 dark:text-orange-400" />
              {new Date().toLocaleTimeString('fr-FR')}
            </div>
          </div>
        </div>

        {/* Stats Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
          
          {/* Card 0 - Total Tokens */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md dark:hover:shadow-slate-950 transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-100 dark:border-amber-900/30">
                <Database size={20} />
              </div>
            </div>
            <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">
              {metrics.totalTokens.toLocaleString()}
            </div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">Tokens Utilisés</div>
          </div>

          {/* Card 1 - Total Executions */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md dark:hover:shadow-slate-950 transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 rounded-xl border border-orange-100 dark:border-orange-900/30">
                <Zap size={20} />
              </div>
            </div>
            <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">
              {metrics.totalExecutions.toLocaleString()}
            </div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">Exécutions Totales</div>
          </div>

          {/* Card 2 - Success Rate */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md dark:hover:shadow-slate-950 transition-shadow relative overflow-hidden">
            <div className="flex items-start justify-between mb-2">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                <CheckCircle size={20} />
              </div>
              <TrendingUp className="text-emerald-500" size={18} />
            </div>
            <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">
              {metrics.successRate}%
            </div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">Taux de Réussite</div>

            {/* Progress line */}
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-100 dark:bg-slate-800">
              <div 
                className="h-full bg-emerald-500 rounded-r-full transition-all duration-1000"
                style={{ width: `${metrics.successRate}%` }}
              />
            </div>
          </div>

          {/* Card 3 - Response Time */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md dark:hover:shadow-slate-950 transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-fuchsia-50 dark:bg-fuchsia-950/40 text-fuchsia-600 dark:text-fuchsia-400 rounded-xl border border-fuchsia-100 dark:border-fuchsia-900/30">
                <Activity size={20} />
              </div>
            </div>
            <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">
              {metrics.avgResponseTime} <span className="text-lg text-slate-400">ms</span>
            </div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">Temps de Réponse Moyen</div>
          </div>

          {/* Card 4 - Active Agents */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md dark:hover:shadow-slate-950 transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 rounded-xl border border-orange-100 dark:border-orange-900/30">
                <Cpu size={20} />
              </div>
              <TrendingUp className="text-orange-500" size={18} />
            </div>
            <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">
              {metrics.activeAgents}
            </div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">Agents Actifs</div>
          </div>
        </div>

        {/* Main Content Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Intent Distribution (Cerveau du Routeur) */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Target className="text-orange-500 dark:text-orange-400" size={20} />
                Distribution du Routage
              </h2>
            </div>

            <div className="flex flex-col flex-1">
              {/* Stacked Bar */}
              <div className="w-full h-8 flex rounded-xl overflow-hidden mt-2 mb-8 bg-slate-100 dark:bg-slate-800 shadow-inner">
                {metrics.intentDistribution.map((item) => {
                  if (metrics.totalExecutions === 0) return null;
                  const percent = (item.count / metrics.totalExecutions) * 100;
                  const color = 
                    item.intent === 'search' ? 'bg-cyan-500' :
                    item.intent === 'web' ? 'bg-orange-500' :
                    item.intent === 'general' ? 'bg-fuchsia-500' : 'bg-rose-500';
                  
                  return (
                    <div
                      key={item.intent}
                      className={`${color} h-full transition-all hover:opacity-90`}
                      style={{ width: `${percent}%` }}
                      title={`${item.intent}: ${percent.toFixed(1)}%`}
                    />
                  );
                })}
              </div>

              {/* Legend List */}
              <div className="space-y-4 flex-1">
                {['search', 'web', 'general', 'fallback'].map(intent => {
                  const data = metrics.intentDistribution.find(d => d.intent === intent) || { intent, count: 0 };
                  const percent = metrics.totalExecutions > 0 ? ((data.count / metrics.totalExecutions) * 100).toFixed(1) : '0.0';
                  
                  const label = 
                    intent === 'search' ? 'RAG / Recherche Doc.' :
                    intent === 'web' ? 'Recherche Web' :
                    intent === 'general' ? 'Discussion Générale' : 'Erreurs / Fallback';
                    
                  const colorMatch = 
                    intent === 'search' ? 'text-cyan-600 bg-cyan-50 dark:text-cyan-400 dark:bg-cyan-950/40 border border-cyan-100 dark:border-cyan-900/30' :
                    intent === 'web' ? 'text-orange-600 bg-orange-50 dark:text-orange-400 dark:bg-orange-950/40 border border-orange-100 dark:border-orange-900/30' :
                    intent === 'general' ? 'text-fuchsia-600 bg-fuchsia-50 dark:text-fuchsia-400 dark:bg-fuchsia-950/40 border border-fuchsia-100 dark:border-fuchsia-900/30' : 'text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/30';
 
                  return (
                    <div key={intent} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${colorMatch.split(' ')[0].replace('text-', 'bg-')}`} />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{data.count}</span>
                        <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${colorMatch}`}>
                          {percent}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Activity Feed */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Eye className="text-orange-600 dark:text-orange-500" size={20} />
                Activité en direct
              </h2>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">
                15 dernières minutes
              </div>
            </div>

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-900/50 rounded-xl hover:border-slate-200 dark:hover:border-slate-800 hover:shadow-sm transition-all"
                >
                  <div className={`mt-0.5 p-2 rounded-xl ${
                    activity.type === 'success' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400' : 
                    activity.type === 'warning' ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400' : 
                    'bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                  }`}>
                    {activity.type === 'success' && <CheckCircle size={18} />}
                    {activity.type === 'warning' && <AlertTriangle size={18} />}
                    {activity.type === 'error' && <XCircle size={18} />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1 truncate">
                      {activity.agent}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                      {activity.action}
                    </div>
                    <div className="flex items-center gap-3 text-xs font-medium">
                      <span className="text-slate-500 dark:text-slate-400">{activity.time}</span>
                      <span className="text-slate-300 dark:text-slate-700">•</span>
                      <span className={`px-2 py-0.5 rounded-md ${
                        parseFloat(activity.duration) > 3 
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400' 
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {activity.duration}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              {recentActivities.length === 0 && (
                <div className="text-center py-12 text-sm text-slate-500 dark:text-slate-400">
                  Aucune activité récente.
                </div>
              )}
            </div>
          </div>

          {/* Custom Scrollbar Styles for the Activity Feed */}
          <style>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 6px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: #f1f5f9;
              border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: #cbd5e1;
              border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: #94a3b8;
            }
          `}</style>
        </div>
      </div>
    </div>
  );
};
