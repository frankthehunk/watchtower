'use client';

import { useState, useEffect } from 'react';
import { mockAssets, mockAlerts, getStatusColor, getSeverityColor, type Asset, type Alert } from '@/lib/types';

interface GitHubRepoData {
  repo: string;
  name: string;
  latestCommit: {
    sha: string;
    message: string;
    author: string;
    date: string;
    url: string;
  } | null;
  ciStatus: {
    name: string;
    conclusion: string;
    branch: string;
    url: string;
  } | null;
}

function AssetCard({ asset }: { asset: Asset }) {
  const statusColor = getStatusColor(asset.status);
  
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${statusColor} animate-pulse`} />
          <span className="font-semibold text-white">{asset.name}</span>
        </div>
        <span className="text-xs text-gray-500 uppercase">{asset.type}</span>
      </div>
      
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <div className="text-2xl font-bold text-green-400">{asset.metrics.uptime}%</div>
          <div className="text-xs text-gray-500">Uptime</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-blue-400">{asset.metrics.responseTime}ms</div>
          <div className="text-xs text-gray-500">Latency</div>
        </div>
        <div>
          <div className={`text-2xl font-bold ${asset.metrics.errorRate > 1 ? 'text-red-400' : 'text-gray-400'}`}>
            {asset.metrics.errorRate}%
          </div>
          <div className="text-xs text-gray-500">Errors</div>
        </div>
      </div>
      
      <div className="mt-4 pt-3 border-t border-gray-800 text-xs text-gray-500">
        Last checked: {asset.lastCheck.toLocaleTimeString()}
      </div>
    </div>
  );
}

function AlertCard({ alert }: { alert: Alert }) {
  return (
    <div className={`p-4 rounded-lg border ${getSeverityColor(alert.severity)} ${alert.acknowledged ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold uppercase ${alert.severity === 'critical' ? 'text-red-400' : alert.severity === 'warning' ? 'text-yellow-400' : 'text-blue-400'}`}>
            {alert.severity}
          </span>
          <span className="text-gray-400 text-xs">{alert.timestamp.toLocaleTimeString()}</span>
        </div>
        {!alert.acknowledged && (
          <button className="text-xs text-gray-500 hover:text-white">Acknowledge</button>
        )}
      </div>
      
      <p className="text-white mt-2 font-medium">{alert.message}</p>
      
      {alert.diagnosis && (
        <div className="mt-3 pt-3 border-t border-gray-700">
          <div className="text-xs text-purple-400 font-semibold mb-1">🤖 AI Diagnosis</div>
          <p className="text-gray-300 text-sm">{alert.diagnosis}</p>
        </div>
      )}
      
      {alert.suggestedFix && (
        <div className="mt-2">
          <div className="text-xs text-green-400 font-semibold mb-1">💡 Suggested Fix</div>
          <pre className="text-gray-400 text-xs whitespace-pre-wrap bg-black/30 p-2 rounded">{alert.suggestedFix}</pre>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors = {
    healthy: 'bg-green-500/20 text-green-400',
    degraded: 'bg-yellow-500/20 text-yellow-400',
    critical: 'bg-red-500/20 text-red-400',
    unknown: 'bg-gray-500/20 text-gray-400',
    success: 'bg-green-500/20 text-green-400',
    failure: 'bg-red-500/20 text-red-400',
    pending: 'bg-yellow-500/20 text-yellow-400',
  };
  
  const colorKey = status.toLowerCase() as keyof typeof colors;
  const colorClass = colors[colorKey] || colors.unknown;
  
  return (
    <span className={`px-2 py-1 rounded text-xs font-medium ${colorClass}`}>
      {status.toUpperCase()}
    </span>
  );
}

function GitHubCard({ repo }: { repo: GitHubRepoData }) {
  const ciConclusion = repo.ciStatus?.conclusion || 'unknown';
  
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">🐙</span>
          <span className="font-semibold text-white">{repo.name}</span>
        </div>
        {repo.ciStatus && (
          <StatusBadge status={repo.ciStatus.conclusion} />
        )}
      </div>
      
      {repo.latestCommit && (
        <div className="mb-3">
          <div className="text-xs text-gray-500 mb-1">Latest Commit</div>
          <div className="flex items-center gap-2">
            <code className="text-xs bg-gray-800 px-1.5 py-0.5 rounded text-purple-400">
              {repo.latestCommit.sha}
            </code>
            <span className="text-xs text-gray-400 truncate flex-1">
              {repo.latestCommit.message}
            </span>
          </div>
        </div>
      )}
      
      {repo.ciStatus && (
        <div className="pt-2 border-t border-gray-800">
          <div className="text-xs text-gray-500">CI: {repo.ciStatus.name}</div>
          <div className="text-xs text-gray-400">
            Branch: {repo.ciStatus.branch}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [githubData, setGitHubData] = useState<GitHubRepoData[]>([]);
  const [githubLoading, setGitHubLoading] = useState(true);
  const [githubError, setGitHubError] = useState(false);
  
  useEffect(() => {
    fetch('/api/github')
      .then(res => res.json())
      .then(data => {
        if (data.repos) {
          setGitHubData(data.repos);
        }
        setGitHubLoading(false);
      })
      .catch(() => {
        setGitHubError(true);
        setGitHubLoading(false);
      });
  }, []);
  
  const criticalCount = mockAlerts.filter(a => a.severity === 'critical' && !a.acknowledged).length;
  const warningCount = mockAlerts.filter(a => a.severity === 'warning' && !a.acknowledged).length;
  const healthyCount = mockAssets.filter(a => a.status === 'healthy').length;
  
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-2xl">🛡️</div>
              <div>
                <h1 className="text-xl font-bold">Watchtower</h1>
                <p className="text-xs text-gray-500">AI-Powered Infrastructure Monitoring</p>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">{healthyCount}</div>
                <div className="text-xs text-gray-500">Healthy</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400">{warningCount}</div>
                <div className="text-xs text-gray-500">Warnings</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-400">{criticalCount}</div>
                <div className="text-xs text-gray-500">Critical</div>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm text-gray-400">Agent Active</span>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Assets Grid */}
        <section className="mb-10">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>📊</span> Monitored Assets
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockAssets.map(asset => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
        </section>
        
        {/* Alerts Feed */}
        <section>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>🚨</span> Active Alerts
            <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">
              {mockAlerts.filter(a => !a.acknowledged).length}
            </span>
          </h2>
          <div className="space-y-3">
            {mockAlerts.map(alert => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </div>
        </section>
        
        {/* GitHub Integration */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>🐙</span> GitHub Status
          </h2>
          {githubLoading ? (
            <div className="text-gray-500 text-sm">Loading GitHub data...</div>
          ) : githubError ? (
            <div className="text-red-400 text-sm">Failed to load GitHub data</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {githubData.map(repo => (
                <GitHubCard key={repo.repo} repo={repo} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
