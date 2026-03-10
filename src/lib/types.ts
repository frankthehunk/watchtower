export type AssetType = 'vercel' | 'github' | 'supabase' | 'api' | 'database';

export type Status = 'healthy' | 'degraded' | 'critical' | 'unknown';

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  url?: string;
  status: Status;
  lastCheck: Date;
  metrics: {
    uptime: number;
    responseTime: number;
    errorRate: number;
  };
}

export interface Alert {
  id: string;
  assetId: string;
  assetName: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: Date;
  diagnosis?: string;
  suggestedFix?: string;
  acknowledged: boolean;
}

export const mockAssets: Asset[] = [
  {
    id: 'vercel-dashboard',
    name: 'Agent Dashboard',
    type: 'vercel',
    url: 'https://agent-dashboard.vercel.app',
    status: 'healthy',
    lastCheck: new Date(),
    metrics: { uptime: 99.98, responseTime: 234, errorRate: 0.02 },
  },
  {
    id: 'vercel-blog',
    name: 'Blog Site',
    type: 'vercel',
    url: 'https://blog.frankthehunk.com',
    status: 'healthy',
    lastCheck: new Date(),
    metrics: { uptime: 100, responseTime: 189, errorRate: 0 },
  },
  {
    id: 'github-repo',
    name: 'Main Repository',
    type: 'github',
    url: 'https://github.com/frankthehunk/agent-dashboard',
    status: 'degraded',
    lastCheck: new Date(),
    metrics: { uptime: 100, responseTime: 0, errorRate: 0 },
  },
  {
    id: 'supabase-db',
    name: 'Primary Database',
    type: 'supabase',
    status: 'healthy',
    lastCheck: new Date(),
    metrics: { uptime: 99.99, responseTime: 45, errorRate: 0.01 },
  },
  {
    id: 'api-gateway',
    name: 'API Gateway',
    type: 'api',
    status: 'critical',
    lastCheck: new Date(),
    metrics: { uptime: 97.2, responseTime: 1240, errorRate: 4.8 },
  },
];

export const mockAlerts: Alert[] = [
  {
    id: 'alert-1',
    assetId: 'api-gateway',
    assetName: 'API Gateway',
    severity: 'critical',
    message: 'Error rate spiked to 4.8% (threshold: 1%)',
    timestamp: new Date(Date.now() - 5 * 60000),
    diagnosis: 'High error rate detected. Most failures are 500 errors from /api/users endpoint. Likely cause: database connection pool exhaustion or upstream service latency.',
    suggestedFix: '1. Check database connection pool usage\n2. Review recent deployments to /api/users\n3. Scale up if needed: `vercel scale` or increase instance count',
    acknowledged: false,
  },
  {
    id: 'alert-2',
    assetId: 'github-repo',
    assetName: 'Main Repository',
    severity: 'warning',
    message: 'CI pipeline failing on main branch',
    timestamp: new Date(Date.now() - 23 * 60000),
    diagnosis: 'TypeScript compilation errors detected in src/components/Auth.tsx. Likely cause: type mismatch after recent update to user types.',
    suggestedFix: 'Run `npm run type-check` locally to see full error list. Likely fix: update Auth component to handle new UserProfile interface.',
    acknowledged: false,
  },
  {
    id: 'alert-3',
    assetId: 'vercel-dashboard',
    assetName: 'Agent Dashboard',
    severity: 'info',
    message: 'New deployment completed successfully',
    timestamp: new Date(Date.now() - 45 * 60000),
    diagnosis: 'Deployment v2.4.1 rolled out to production with no issues. All health checks passing.',
    suggestedFix: 'No action needed. Monitor for user reports.',
    acknowledged: true,
  },
];

export function getStatusColor(status: Status): string {
  switch (status) {
    case 'healthy': return 'bg-green-500';
    case 'degraded': return 'bg-yellow-500';
    case 'critical': return 'bg-red-500';
    default: return 'bg-gray-500';
  }
}

export function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'critical': return 'text-red-400 bg-red-500/10 border-red-500/30';
    case 'warning': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
    default: return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
  }
}
