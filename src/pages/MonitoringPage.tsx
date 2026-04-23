import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Activity,
  Zap,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Cpu,
  Database,
  Network,
  MessageSquare,
  Eye,
  Target,
  Sparkles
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
  const [loading, setLoading] = useState(true);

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

      setLoading(false);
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
    <div className="min-h-screen text-white p-6">
      {/* Header avec effet néon */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400">Real-time Agent Performance Monitoring</p>
          </div>

          {/* Live Indicator */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${isLive
                ? 'bg-red-500/20 border border-red-500 text-red-400'
                : 'bg-gray-800 border border-gray-700 text-gray-400'
                }`}
            >
              <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
              {isLive ? 'LIVE' : 'PAUSED'}
            </button>

            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Clock size={16} />
              {new Date().toLocaleTimeString('fr-FR')}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
        {/* Card 0 - Total Tokens (Nouveau) */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition-opacity" />
          <div className="relative bg-gray-900/90 backdrop-blur border border-yellow-500/30 rounded-2xl p-6 hover:border-yellow-500/60 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-xl">
                <Database className="text-yellow-400" size={24} />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1 bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-amber-400">
              {metrics.totalTokens.toLocaleString()}
            </div>
            <div className="text-sm text-gray-400">Tokens Utilisés</div>
          </div>
        </div>

        {/* Card 1 - Total Executions */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition-opacity" />
          <div className="relative bg-gray-900/90 backdrop-blur border border-cyan-500/30 rounded-2xl p-6 hover:border-cyan-500/60 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-cyan-500/20 rounded-xl">
                <Zap className="text-cyan-400" size={24} />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400">
              {metrics.totalExecutions.toLocaleString()}
            </div>
            <div className="text-sm text-gray-400">Total Executions</div>
          </div>
        </div>

        {/* Card 2 - Success Rate */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition-opacity" />
          <div className="relative bg-gray-900/90 backdrop-blur border border-green-500/30 rounded-2xl p-6 hover:border-green-500/60 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-xl">
                <CheckCircle className="text-green-400" size={24} />
              </div>
              <TrendingUp className="text-green-400" size={20} />
            </div>
            <div className="text-3xl font-bold mb-1 text-green-400">
              {metrics.successRate}%
            </div>
            <div className="text-sm text-gray-400">Success Rate</div>

            {/* Progress ring */}
            <div className="mt-4 flex items-center justify-center">
              <div className="relative w-16 h-16">
                <svg className="transform -rotate-90 w-16 h-16">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                    className="text-gray-800"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - metrics.successRate / 100)}`}
                    className="text-green-400"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                  {metrics.successRate}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3 - Response Time */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition-opacity" />
          <div className="relative bg-gray-900/90 backdrop-blur border border-purple-500/30 rounded-2xl p-6 hover:border-purple-500/60 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <Activity className="text-purple-400" size={24} />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
              {metrics.avgResponseTime}ms
            </div>
            <div className="text-sm text-gray-400">Avg Response Time</div>
          </div>
        </div>

        {/* Card 4 - Active Agents */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition-opacity" />
          <div className="relative bg-gray-900/90 backdrop-blur border border-orange-500/30 rounded-2xl p-6 hover:border-orange-500/60 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-xl">
                <Cpu className="text-orange-400" size={24} />
              </div>
              <TrendingUp className="text-orange-400" size={20} />
            </div>
            <div className="text-3xl font-bold mb-1 text-orange-400">
              {metrics.activeAgents}
            </div>
            <div className="text-sm text-gray-400">Active Agents</div>
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Intent Distribution (Cerveau du Routeur) */}
        <div className="relative group lg:col-span-1">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl blur-xl" />
          <div className="relative bg-gray-900/90 backdrop-blur border border-gray-700/50 rounded-2xl p-6 h-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Target className="text-indigo-400" />
                Distribution du Routage
              </h2>
            </div>

            <div className="flex flex-col h-[calc(100%-48px)]">
              {/* Fake Pie Chart with pure CSS (Stacked Bar or Circle depending on representation) -> Stacked bar is cleaner for modern dashboard */}
              <div className="w-full h-8 flex rounded-full overflow-hidden mt-2 mb-6">
                {metrics.intentDistribution.map((item, idx) => {
                  if (metrics.totalExecutions === 0) return null;
                  const percent = (item.count / metrics.totalExecutions) * 100;
                  const color = item.intent === 'search' ? 'bg-cyan-500' :
                    item.intent === 'web' ? 'bg-indigo-500' :
                      item.intent === 'general' ? 'bg-purple-500' : 'bg-rose-500';
                  return (
                    <div
                      key={item.intent}
                      className={`${color} h-full transition-all`}
                      style={{ width: `${percent}%` }}
                      title={`${item.intent}: ${percent.toFixed(1)}%`}
                    />
                  );
                })}
                {metrics.totalExecutions === 0 && <div className="w-full h-full bg-gray-800" />}
              </div>

              {/* Legend List */}
              <div className="space-y-4 flex-1">
                {['search', 'web', 'general', 'fallback'].map(intent => {
                  const data = metrics.intentDistribution.find(d => d.intent === intent) || { intent, count: 0 };
                  const percent = metrics.totalExecutions > 0 ? ((data.count / metrics.totalExecutions) * 100).toFixed(1) : '0.0';
                  const label = intent === 'search' ? 'RAG / Document Search' :
                    intent === 'web' ? 'Web Search' :
                      intent === 'general' ? 'General Chat' : 'Fallback / Errors';
                  const colorMatch = intent === 'search' ? 'text-cyan-400 bg-cyan-400/20' :
                    intent === 'web' ? 'text-indigo-400 bg-indigo-400/20' :
                      intent === 'general' ? 'text-purple-400 bg-purple-400/20' : 'text-rose-400 bg-rose-400/20';

                  return (
                    <div key={intent} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${colorMatch.split(' ')[0].replace('text-', 'bg-')}`} />
                        <span className="text-sm text-gray-300">{label}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold">{data.count}</span>
                        <span className={`text-xs px-2 py-1 rounded-md ${colorMatch}`}>
                          {percent}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="relative group lg:col-span-2">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-2xl blur-xl" />
          <div className="relative bg-gray-900/90 backdrop-blur border border-gray-700/50 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Eye className="text-cyan-400" />
                Live Activity
              </h2>
              <div className="text-xs text-gray-400">Last 15 min</div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-all"
                >
                  <div className={`mt-1 p-1.5 rounded-lg ${activity.type === 'success'
                    ? 'bg-green-500/20'
                    : activity.type === 'warning'
                      ? 'bg-yellow-500/20'
                      : 'bg-red-500/20'
                    }`}>
                    {activity.type === 'success' && <CheckCircle className="text-green-400" size={16} />}
                    {activity.type === 'warning' && <AlertTriangle className="text-yellow-400" size={16} />}
                    {activity.type === 'error' && <XCircle className="text-red-400" size={16} />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold mb-1 truncate">
                      {activity.agent}
                    </div>
                    <div className="text-xs text-gray-400 mb-1">
                      {activity.action}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>{activity.time}</span>
                      <span>•</span>
                      <span className={`font-mono ${parseFloat(activity.duration) > 3 ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                        {activity.duration}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Custom Scrollbar Styles */}
        <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(31, 41, 55, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.7);
        }
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
      `}</style>
      </div>
    </div>
  );
};
