/**
 * ITDR Account-centric Data Model
 * 
 * Provides account reputation scoring and 30-day rollup evidence
 */

import { generatedAlerts, Alert } from './alertsData';
import { AssociatedAccount } from './eventsData';

// Account reputation levels
export type AccountReputation = 'High' | 'Medium' | 'Low';

// Account with reputation data
export interface RankedAccount {
  id: string;
  rank: number;
  username: string;
  email: string;
  servicePlan: string;
  
  // Reputation
  reputation: AccountReputation;
  reputationScore: number; // 0-100
  riskTrend: 'increasing' | 'stable' | 'decreasing';
  
  // 30-day rollup stats
  stats: {
    totalAlerts: number;
    highRiskAlerts: number;
    mediumRiskAlerts: number;
    lowRiskAlerts: number;
    totalEvents: number;
    totalDetections: number;
    uniqueDetectionTypes: number;
  };

  // Alert breakdown
  alerts: Alert[];
  
  // Unique detections triggered (for "Why this reputation")
  detectionBreakdown: {
    id: string;
    name: string;
    severity: string;
    count: number;
  }[];
  
  // Location activity
  locationActivity: {
    country: string;
    countryCode: string;
    city: string;
    eventCount: number;
  }[];
  
  // Timeline data
  firstActivityTime: string;
  lastActivityTime: string;
  timeAgo: string;
  
  // Status summary
  statusSummary: {
    open: number;
    inProgress: number;
    pending: number;
    escalated: number;
    resolved: number;
  };
}


// Seeded random for consistent data
class SeededRandom {
  private seed: number;
  constructor(seed: number) { this.seed = seed; }
  next(): number {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }
}

// Calculate account reputation based on alerts
function calculateReputation(alerts: Alert[]): {
  reputation: AccountReputation;
  reputationScore: number;
  riskTrend: 'increasing' | 'stable' | 'decreasing';
} {
  if (alerts.length === 0) {
    return { reputation: 'Low', reputationScore: 10, riskTrend: 'stable' };
  }

  let score = 0;
  let highCount = 0;
  let mediumCount = 0;

  alerts.forEach(alert => {
    if (alert.severity === 'Critical' || alert.severity === 'High') {
      score += 25;
      highCount++;
    } else if (alert.severity === 'Medium') {
      score += 10;
      mediumCount++;
    } else {
      score += 3;
    }

    // Bonus for multiple detections
    score += alert.detectionCount * 2;
  });
  
  // Cap at 100
  score = Math.min(100, score);
  
  let reputation: AccountReputation;
  if (highCount >= 2 || score >= 60) {
    reputation = 'High';
  } else if (highCount >= 1 || mediumCount >= 2 || score >= 30) {
    reputation = 'Medium';
  } else {
    reputation = 'Low';
  }
  
  // Simple trend based on alert timing
  const rng = new SeededRandom(alerts.length * 17);
  const trendRoll = rng.next();
  const riskTrend = trendRoll < 0.3 ? 'increasing' : trendRoll < 0.7 ? 'stable' : 'decreasing';

  return { reputation, reputationScore: score, riskTrend };
}

// Generate ranked accounts from alerts
export function generateRankedAccounts(): RankedAccount[] {
  // Aggregate alerts by account
  const accountAlertsMap = new Map<string, { account: AssociatedAccount; alerts: Alert[] }>();

  generatedAlerts.forEach(alert => {
    alert.accounts.forEach(account => {
      const existing = accountAlertsMap.get(account.id);
      if (existing) {
        // Only add alert if not already tracked
        if (!existing.alerts.find(a => a.id === alert.id)) {
          existing.alerts.push(alert);
        }
      } else {
        accountAlertsMap.set(account.id, { account, alerts: [alert] });
      }
    });
  });
  
  // Convert to RankedAccount array
  const rankedAccounts: RankedAccount[] = [];

  accountAlertsMap.forEach(({ account, alerts }) => {
    const { reputation, reputationScore, riskTrend } = calculateReputation(alerts);

    // Calculate stats
    const highRiskAlerts = alerts.filter(a => a.severity === 'Critical' || a.severity === 'High').length;
    const mediumRiskAlerts = alerts.filter(a => a.severity === 'Medium').length;
    const lowRiskAlerts = alerts.filter(a => a.severity === 'Low').length;
    const totalEvents = alerts.reduce((sum, a) => sum + a.eventCount, 0);
    const totalDetections = alerts.reduce((sum, a) => sum + a.detectionCount, 0);

    // Unique detection types
    const detectionCountMap = new Map<string, { id: string; name: string; severity: string; count: number }>();
    alerts.forEach(alert => {
      alert.detections.forEach(d => {
        const existing = detectionCountMap.get(d.id);
        if (existing) {
          existing.count++;
        } else {
          detectionCountMap.set(d.id, { id: d.id, name: d.name, severity: d.severity, count: 1 });
        }
      });
    });
    const detectionBreakdown = Array.from(detectionCountMap.values())
      .sort((a, b) => b.count - a.count);

    // Location activity
    const locationMap = new Map<string, { country: string; countryCode: string; city: string; eventCount: number }>();
    alerts.forEach(alert => {
      alert.events.forEach(event => {
        const key = `${event.context.city}-${event.context.country}`;
        const existing = locationMap.get(key);
        if (existing) {
          existing.eventCount++;
        } else {
          locationMap.set(key, {
            country: event.context.country,
            countryCode: event.context.countryCode,
            city: event.context.city || 'Unknown',
            eventCount: 1,
          });
        }
      });
    });
    const locationActivity = Array.from(locationMap.values())
      .sort((a, b) => b.eventCount - a.eventCount)
      .slice(0, 5);

    // Status summary using AlertStatus values
    const statusSummary = {
      open: alerts.filter(a => a.status === 'Open').length,
      inProgress: alerts.filter(a => a.status === 'In Progress').length,
      pending: alerts.filter(a => a.status === 'Pending').length,
      escalated: alerts.filter(a => a.status === 'Escalated').length,
      resolved: alerts.filter(a => a.status === 'Resolved').length,
    };

    // Time range
    const sortedAlerts = [...alerts].sort((a, b) =>
      new Date(a.firstEventTime).getTime() - new Date(b.firstEventTime).getTime()
    );
    const firstActivityTime = sortedAlerts[0]?.firstEventTime || '';
    const lastActivityTime = sortedAlerts[sortedAlerts.length - 1]?.lastEventTime || '';
    const timeAgo = sortedAlerts[sortedAlerts.length - 1]?.timeAgo || '';
    
    rankedAccounts.push({
      id: account.id,
      rank: 0, // Will be assigned after sorting
      username: account.username,
      email: account.email,
      servicePlan: account.servicePlan || 'Standard',
      reputation,
      reputationScore,
      riskTrend,
      stats: {
        totalAlerts: alerts.length,
        highRiskAlerts,
        mediumRiskAlerts,
        lowRiskAlerts,
        totalEvents,
        totalDetections,
        uniqueDetectionTypes: detectionBreakdown.length,
      },
      alerts,
      detectionBreakdown,
      locationActivity,
      firstActivityTime,
      lastActivityTime,
      timeAgo,
      statusSummary,
    });
  });
  
  // Sort by reputation score and assign ranks
  rankedAccounts.sort((a, b) => b.reputationScore - a.reputationScore);
  rankedAccounts.forEach((account, index) => {
    account.rank = index + 1;
  });
  
  return rankedAccounts;
}

// Pre-generate ranked accounts
export const rankedAccounts = generateRankedAccounts();

// Get account reputation summary for alert display
export function getAccountReputationSummary(accounts: AssociatedAccount[]): {
  total: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
} {
  let highRisk = 0;
  let mediumRisk = 0;
  let lowRisk = 0;
  
  accounts.forEach(account => {
    const rankedAccount = rankedAccounts.find(ra => ra.id === account.id);
    if (rankedAccount) {
      if (rankedAccount.reputation === 'High') highRisk++;
      else if (rankedAccount.reputation === 'Medium') mediumRisk++;
      else lowRisk++;
    } else {
      lowRisk++; // Default to low if not found
    }
  });
  
  return { total: accounts.length, highRisk, mediumRisk, lowRisk };
}


// Calculate account stats
export interface AccountStats {
  totalAccounts: number;
  highReputationCount: number;
  mediumReputationCount: number;
  lowReputationCount: number;
  trendingUp: number;
  trendingDown: number;
}

export function calculateAccountStats(accounts: RankedAccount[] = rankedAccounts): AccountStats {
  return {
    totalAccounts: accounts.length,
    highReputationCount: accounts.filter(a => a.reputation === 'High').length,
    mediumReputationCount: accounts.filter(a => a.reputation === 'Medium').length,
    lowReputationCount: accounts.filter(a => a.reputation === 'Low').length,
    trendingUp: accounts.filter(a => a.riskTrend === 'increasing').length,
    trendingDown: accounts.filter(a => a.riskTrend === 'decreasing').length,
  };
}

export const accountStats = calculateAccountStats();

