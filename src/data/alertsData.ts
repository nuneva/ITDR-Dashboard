/**
 * ITDR Alerts Data Model
 * 
 * Primary ranked object = Alerts (Aggregations)
 * Alerts aggregate multiple events, accounts, and detections
 */

import {
  RankedEvent,
  AssociatedAccount,
  TriggeredDetection,
  AlertStatus,
  RiskSeverity,
  generatedEvents,
  detectionCatalog,
  eventTypeLabels,
  EventType,
  socDetectionDefinitions,
  getSocDetectionById,
} from './eventsData';

// User information for assignment
export interface User {
  userId: string;
  name: string;
  email: string;
  initials: string;
  role?: string;
}

// Assignment tracking
export interface Assignment {
  userId: string;
  name: string;
  email: string;
  initials: string;
  assignedAt: string;
}

// Triage status for alerts
export type TriageStatus =
  | 'pending'
  | 'true_positive_malicious'
  | 'true_positive_suspicious'
  | 'true_positive_policy_violation'
  | 'benign_authorized_testing'
  | 'benign_user_error'
  | 'benign_approved_exception'
  | 'false_positive_tuning_required'
  | 'false_positive_data_quality';

// Escalation information
export interface EscalationInfo {
  escalatedTo: User;
  escalatedBy: User;
  escalatedAt: string;
  note: string;
}

// Single entry in the triage activity log
export interface TriageEntry {
  id: string;
  timestamp: string;
  author: { userId: string; name: string; initials: string };
  statusChange?: { from: AlertStatus; to: AlertStatus; resolvedAs?: 'Fixed' | 'False Positive' };
  assigneeChange?: { fromName: string | null; toName: string | null; toTier?: string | null };
  comment?: string;
}

// Alert represents an aggregation of related events
export interface Alert {
  id: string;
  rank: number;
  title: string;
  description: string;

  // Aggregated entities
  events: RankedEvent[];
  accounts: AssociatedAccount[];
  detections: TriggeredDetection[];

  // Counts for quick display
  eventCount: number;
  accountCount: number;
  detectionCount: number;

  // Primary event type (most common in this alert)
  primaryEventType: EventType;
  primaryEventTypeLabel: string;

  // Risk assessment
  severity: RiskSeverity;
  riskScore: number;
  riskType: string; // e.g., "Account Takeover", "Brute Force Activity", "Impossible Travel"

  // Detection pattern - high-level attack classification
  detectionName: string; // e.g., "Account Takeover - Successful Breach", "Credential Stuffing Campaign"

  // Status - uses AlertStatus workflow
  status: AlertStatus;
  resolvedAs?: 'Fixed' | 'False Positive';

  // Triage comment (latest)
  comment?: string;

  // Triage activity log
  triageHistory: TriageEntry[];

  // Assignment tracking
  assignedTo?: Assignment;

  // Triage tracking
  triageStatus: TriageStatus;
  escalation?: EscalationInfo;

  // Timing
  firstEventTime: string;
  lastEventTime: string;
  timeAgo: string;

  // Context (from highest risk event)
  primaryContext: {
    ipAddress: string;
    country: string;
    countryCode: string;
    city: string;
  };

  // Aggregation context - explains why events were grouped
  aggregationContext: {
    strategy: 'ip_based' | 'account_based' | 'single_event';
    primaryReason: string;
    correlationFactors: {
      sameIP: boolean;
      sameAccount: boolean;
      sameASN: boolean;
      closeTimeWindow: boolean;
      timeWindowMinutes: number;
      sharedDetections: number;
    };
    confidence: number;
    activityNarrative: string;
  };
}

// Alert type categories
export type AlertType =
  | 'brute_force_attack'
  | 'account_takeover'
  | 'suspicious_location'
  | 'automated_attack'
  | 'credential_stuffing'
  | 'anomalous_behavior'
  | 'multi_account_abuse';

export const alertTypeLabels: Record<AlertType, string> = {
  brute_force_attack: 'Brute Force Activity',
  account_takeover: 'Account Takeover Attempt',
  suspicious_location: 'Suspicious Location Activity',
  automated_attack: 'Automated/Bot Activity',
  credential_stuffing: 'Credential Stuffing',
  anomalous_behavior: 'Anomalous Behavior',
  multi_account_abuse: 'Multi-Account Abuse',
};

// Mock users for assignment
export const availableUsers: User[] = [
  { userId: 'user-1', name: 'Sarah Chen', email: 'sarah.chen@secureops.com', initials: 'SC', role: 'SOC Analyst - Tier 1' },
  { userId: 'user-2', name: 'Michael Rodriguez', email: 'michael.r@secureops.com', initials: 'MR', role: 'Security Analyst - Tier 2' },
  { userId: 'user-3', name: 'Emily Watson', email: 'emily.w@secureops.com', initials: 'EW', role: 'Alert Responder - Tier 2' },
  { userId: 'user-4', name: 'David Kim', email: 'david.kim@secureops.com', initials: 'DK', role: 'Threat Hunter - Tier 3' },
  { userId: 'user-5', name: 'Lisa Martinez', email: 'lisa.m@secureops.com', initials: 'LM', role: 'SOC Analyst - Tier 1' },
];

// Current logged-in user
export const currentUser: User = availableUsers[0]; // Sarah Chen

// Seeded random for consistent aggregation
class SeededRandom {
  private seed: number;
  constructor(seed: number) { this.seed = seed; }
  next(): number {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  pick<T>(array: T[]): T {
    return array[Math.floor(this.next() * array.length)];
  }
}

// Matches the lookup in eventsData.ts — keep in sync
const countryFirstOctets: Record<string, number[]> = {
  JP: [1, 14, 27, 60, 126, 210],
  US: [8, 23, 24, 67, 98],
  CN: [14, 27, 58, 61, 111, 123],
  KR: [1, 14, 27, 59, 110],
  TW: [1, 27, 61, 210],
  TH: [1, 27, 58, 101, 171],
  RU: [5, 31, 77, 87, 95],
  DE: [5, 80, 85, 87, 93],
  GB: [5, 31, 86, 90, 212],
  SG: [27, 101, 116, 203],
  AU: [1, 27, 58, 101, 203],
  NL: [5, 31, 77, 94],
  UA: [5, 31, 77, 95],
  NG: [41, 102, 105, 154],
  CA: [24, 70, 142, 174],
};

function generateIP(rng: SeededRandom, countryCode?: string): string {
  const octets = countryCode ? (countryFirstOctets[countryCode] ?? [8, 23, 45, 77, 85, 101]) : [8, 23, 45, 77, 85, 101];
  const first = octets[Math.floor(rng.next() * octets.length)];
  return `${first}.${rng.nextInt(0, 255)}.${rng.nextInt(0, 255)}.${rng.nextInt(1, 254)}`;
}

/**
 * Evaluates whether events should trigger an Impossible Travel detection
 * @returns Object with trigger status and supporting signal analysis
 */
function evaluateImpossibleTravel(detections: TriggeredDetection[]): {
  isTriggered: boolean;
  primarySignal: string | null;
  supportingSignals: string[];
  confidence: number;
  riskBoostPercent: number;
} {
  const detectionIds = new Set(detections.map(d => d.id));

  // Primary trigger - ONLY fast_travel is sufficient alone
  const hasFastTravel = detectionIds.has('fast_travel');

  // If no primary signal, cannot trigger
  if (!hasFastTravel) {
    return {
      isTriggered: false,
      primarySignal: null,
      supportingSignals: [],
      confidence: 0,
      riskBoostPercent: 0
    };
  }

  // Identify supporting signals (short_timeframe is NOT used for Impossible Travel)
  const supportingSignalIds = ['country_change', 'new_user_agent', 'new_ip_address', 'new_asn'];
  const supportingSignals = supportingSignalIds.filter(id => detectionIds.has(id));

  // Calculate confidence boost (12.5% per supporting signal, max 4 signals = 100%)
  const confidence = 0.5 + (supportingSignals.length * 0.125); // Base 50%, +12.5% each

  // Calculate risk score boost percentage (6.25% per supporting signal, max 25%)
  const riskBoostPercent = supportingSignals.length * 6.25;

  return {
    isTriggered: true,
    primarySignal: 'fast_travel',
    supportingSignals,
    confidence: Math.min(1.0, confidence),
    riskBoostPercent
  };
}

/**
 * Evaluates whether events should trigger a Brute Force detection
 * @returns Object with trigger status and supporting signal analysis
 */
function evaluateBruteForce(detections: TriggeredDetection[]): {
  isTriggered: boolean;
  primarySignal: string | null;
  supportingSignals: string[];
  confidence: number;
  riskBoostPercent: number;
} {
  const detectionIds = new Set(detections.map(d => d.id));

  // Primary trigger - ONLY brute_force is sufficient alone
  const hasBruteForce = detectionIds.has('brute_force');

  // If no primary signal, cannot trigger
  if (!hasBruteForce) {
    return {
      isTriggered: false,
      primarySignal: null,
      supportingSignals: [],
      confidence: 0,
      riskBoostPercent: 0
    };
  }

  // Identify supporting signals for Brute Force
  const supportingSignalIds = ['new_user_agent', 'new_ip_address', 'new_asn', 'firehol_ip_address'];
  const supportingSignals = supportingSignalIds.filter(id => detectionIds.has(id));

  // Calculate confidence boost (12.5% per supporting signal, max 4 signals = 100%)
  const confidence = 0.5 + (supportingSignals.length * 0.125); // Base 50%, +12.5% each

  // Calculate risk score boost percentage (6.25% per supporting signal, max 25%)
  const riskBoostPercent = supportingSignals.length * 6.25;

  return {
    isTriggered: true,
    primarySignal: 'brute_force',
    supportingSignals,
    confidence: Math.min(1.0, confidence),
    riskBoostPercent
  };
}

/**
 * Credential Sharing: Many IP changes OR Many User-Agent changes
 */
function evaluateCredentialSharing(detections: TriggeredDetection[]): {
  isTriggered: boolean; primarySignal: string | null; supportingSignals: string[];
  confidence: number; riskBoostPercent: number;
} {
  const ids = new Set(detections.map(d => d.id));
  const hasManyIp = ids.has('many_ip_changes') || ids.has('multiple_ips');
  const hasManyUa = ids.has('many_user_agent_changes');
  if (!hasManyIp && !hasManyUa) return { isTriggered: false, primarySignal: null, supportingSignals: [], confidence: 0, riskBoostPercent: 0 };
  const supporting = ['new_user_agent', 'new_ip_address', 'new_asn', 'country_change', 'fast_travel'].filter(id => ids.has(id));
  return { isTriggered: true, primarySignal: hasManyIp ? 'many_ip_changes' : 'many_user_agent_changes', supportingSignals: supporting, confidence: Math.min(1.0, 0.5 + supporting.length * 0.1), riskBoostPercent: supporting.length * 5 };
}

/**
 * Account Hijacking: Novel IP + anonymization signal + novel access indicator
 */
function evaluateAccountHijacking(detections: TriggeredDetection[]): {
  isTriggered: boolean; primarySignal: string | null; supportingSignals: string[];
  confidence: number; riskBoostPercent: number;
} {
  const ids = new Set(detections.map(d => d.id));
  const hasNewIp = ids.has('new_ip_address');
  const hasAnon = ids.has('vpn_ip_address') || ids.has('tor_ip_address') || ids.has('data_center_ip_address') || ids.has('firehol_ip_address');
  const hasNovel = ids.has('new_user_agent') || ids.has('new_asn') || ids.has('country_change');
  if (!hasNewIp || !hasAnon || !hasNovel) return { isTriggered: false, primarySignal: null, supportingSignals: [], confidence: 0, riskBoostPercent: 0 };
  const supporting = ['new_user_agent', 'new_asn', 'country_change', 'firehol_ip_address', 'tor_ip_address', 'vpn_ip_address', 'data_center_ip_address'].filter(id => ids.has(id));
  return { isTriggered: true, primarySignal: 'new_ip_address', supportingSignals: supporting, confidence: Math.min(1.0, 0.45 + supporting.length * 0.08), riskBoostPercent: supporting.length * 4 };
}

/**
 * Bot / Header Manipulation: Missing User-Agent OR Bogon IP
 */
function evaluateBotHeaderManipulation(detections: TriggeredDetection[]): {
  isTriggered: boolean; primarySignal: string | null; supportingSignals: string[];
  confidence: number; riskBoostPercent: number;
} {
  const ids = new Set(detections.map(d => d.id));
  const hasMissingUA = ids.has('missing_user_agent');
  const hasBogon = ids.has('bogons_ip_address');
  if (!hasMissingUA && !hasBogon) return { isTriggered: false, primarySignal: null, supportingSignals: [], confidence: 0, riskBoostPercent: 0 };
  const supporting = ['uncommon_user_agent', 'new_user_agent', 'new_ip_address'].filter(id => ids.has(id));
  return { isTriggered: true, primarySignal: hasMissingUA ? 'missing_user_agent' : 'bogons_ip_address', supportingSignals: supporting, confidence: Math.min(1.0, 0.55 + supporting.length * 0.12), riskBoostPercent: supporting.length * 6 };
}

/**
 * Attempted Evasion: (Uncommon UA OR Missing UA) AND (VPN OR Datacenter OR Tor)
 */
function evaluateAttemptedEvasion(detections: TriggeredDetection[]): {
  isTriggered: boolean; primarySignal: string | null; supportingSignals: string[];
  confidence: number; riskBoostPercent: number;
} {
  const ids = new Set(detections.map(d => d.id));
  const hasUaEvasion = ids.has('uncommon_user_agent') || ids.has('missing_user_agent');
  const hasAnon = ids.has('vpn_ip_address') || ids.has('data_center_ip_address') || ids.has('tor_ip_address');
  if (!hasUaEvasion || !hasAnon) return { isTriggered: false, primarySignal: null, supportingSignals: [], confidence: 0, riskBoostPercent: 0 };
  const supporting = ['new_user_agent', 'new_ip_address', 'new_asn', 'firehol_ip_address', 'anonymization_change'].filter(id => ids.has(id));
  return { isTriggered: true, primarySignal: ids.has('uncommon_user_agent') ? 'uncommon_user_agent' : 'missing_user_agent', supportingSignals: supporting, confidence: Math.min(1.0, 0.6 + supporting.length * 0.08), riskBoostPercent: supporting.length * 5 };
}

// Determine risk type based on detection combinations
function determineRiskType(detections: TriggeredDetection[], _events: RankedEvent[]): string {
  if (evaluateImpossibleTravel(detections).isTriggered) return 'Impossible Travel';
  if (evaluateBruteForce(detections).isTriggered) return 'Brute Force Attack';
  if (evaluateAttemptedEvasion(detections).isTriggered) return 'Attempted Evasion';
  if (evaluateBotHeaderManipulation(detections).isTriggered) return 'Bot / Header Manipulation';
  if (evaluateCredentialSharing(detections).isTriggered) return 'Credential Sharing';
  if (evaluateAccountHijacking(detections).isTriggered) return 'Account Hijacking';
  return 'Suspicious Activity';
}

// Determine detection name based on attack pattern combinations
function determineDetectionName(detections: TriggeredDetection[], _events: RankedEvent[]): string {
  if (evaluateImpossibleTravel(detections).isTriggered) return 'Impossible Travel';
  if (evaluateBruteForce(detections).isTriggered) return 'Brute Force Attack';
  if (evaluateAttemptedEvasion(detections).isTriggered) return 'Attempted Evasion';
  if (evaluateBotHeaderManipulation(detections).isTriggered) return 'Bot / Header Manipulation';
  if (evaluateCredentialSharing(detections).isTriggered) return 'Credential Sharing';
  if (evaluateAccountHijacking(detections).isTriggered) return 'Account Hijacking';
  return 'Uncategorized Suspicious Activity';
}

// Generate alert title based on its composition
function generateAlertTitle(
  detections: TriggeredDetection[],
  events: RankedEvent[],
  _accounts: AssociatedAccount[]
): { title: string; description: string } {
  const detectionNames = [...new Set(detections.map(d => d.name))];

  if (evaluateImpossibleTravel(detections).isTriggered) {
    return {
      title: 'Impossible Travel Detected',
      description: 'Authentication events from geographically distant locations within an impossibly short timeframe, indicating potential credential compromise.',
    };
  }
  if (evaluateBruteForce(detections).isTriggered) {
    return {
      title: 'Brute Force Attack Detected',
      description: 'Multiple rapid authentication attempts detected, indicating an automated attack attempting to guess valid credentials.',
    };
  }
  if (evaluateAttemptedEvasion(detections).isTriggered) {
    return {
      title: 'Attempted Evasion Detected',
      description: 'Uncommon or missing browser fingerprint combined with anonymization infrastructure (VPN/Tor/datacenter IP), indicating deliberate identity concealment.',
    };
  }
  if (evaluateBotHeaderManipulation(detections).isTriggered) {
    return {
      title: 'Bot or Header Manipulation Detected',
      description: 'Missing or bogon IP detected, indicating scripted automation, header stripping, or malformed client infrastructure attempting to authenticate.',
    };
  }
  if (evaluateCredentialSharing(detections).isTriggered) {
    return {
      title: 'Credential Sharing Detected',
      description: 'The same account authenticated from an unusually high number of distinct IPs or user-agent signatures, suggesting credentials are being shared across multiple users or devices.',
    };
  }
  if (evaluateAccountHijacking(detections).isTriggered) {
    return {
      title: 'Account Hijacking Attempt',
      description: 'Access from a new IP address combined with anonymization signals and novel access patterns, suggesting a threat actor using stolen credentials from unrecognised infrastructure.',
    };
  }

  return {
    title: 'Uncategorized Suspicious Activity',
    description: `${events.length} suspicious event${events.length > 1 ? 's' : ''} with correlated signals: ${detectionNames.slice(0, 3).join(', ')}${detectionNames.length > 3 ? ` and ${detectionNames.length - 3} more` : ''}.`,
  };
}

// Generate aggregation context explaining why events were grouped
function generateAggregationContext(
  events: RankedEvent[],
  strategy: 'ip_based' | 'account_based' | 'single_event'
): Alert['aggregationContext'] {
  if (strategy === 'single_event') {
    return {
      strategy: 'single_event',
      primaryReason: 'This is an isolated high-risk event that was not correlated with other activity.',
      correlationFactors: {
        sameIP: false,
        sameAccount: false,
        sameASN: false,
        closeTimeWindow: false,
        timeWindowMinutes: 0,
        sharedDetections: 0,
      },
      confidence: 100,
      activityNarrative: `Single event detected on ${events[0].account.email} from ${events[0].context.ipAddress} (${events[0].context.city}, ${events[0].context.country}).`,
    };
  }

  // Analyze correlation factors
  const uniqueIPs = new Set(events.map(e => e.context.ipAddress));
  const uniqueAccounts = new Set(events.map(e => e.account.id));
  const uniqueASNs = new Set(events.map(e => e.context.asn));
  const allDetectionIds = new Set(events.flatMap(e => e.detections.map(d => d.id)));

  // Calculate time window
  const timestamps = events.map(e => new Date(e.timestamp).getTime());
  const minTime = Math.min(...timestamps);
  const maxTime = Math.max(...timestamps);
  const timeWindowMinutes = Math.round((maxTime - minTime) / (1000 * 60));
  const closeTimeWindow = timeWindowMinutes <= 60;

  // Determine correlation factors
  const sameIP = uniqueIPs.size === 1;
  const sameAccount = uniqueAccounts.size === 1;
  const sameASN = uniqueASNs.size === 1;
  const sharedDetections = allDetectionIds.size;

  // Calculate confidence score
  let confidence = 60; // Base confidence
  if (sameIP) confidence += 15;
  if (sameAccount) confidence += 10;
  if (sameASN && !sameIP) confidence += 10;
  if (closeTimeWindow) confidence += 15;
  if (sharedDetections >= 3) confidence += 10;
  confidence = Math.min(100, confidence);

  // Build primary reason and narrative based on strategy
  let primaryReason = '';
  let activityNarrative = '';

  if (strategy === 'ip_based') {
    const ipAddress = events[0].context.ipAddress;
    const location = `${events[0].context.city}, ${events[0].context.country}`;
    const accountList = uniqueAccounts.size === 1
      ? `account ${events[0].account.email}`
      : `${uniqueAccounts.size} different accounts`;

    if (uniqueAccounts.size > 1) {
      primaryReason = `Multiple accounts (${uniqueAccounts.size}) targeted from the same IP address, suggesting coordinated activity or compromised infrastructure.`;

      const detectionNames = [...allDetectionIds].map(id => {
        const det = detectionCatalog.find(d => d.id === id);
        return det ? det.name : id;
      }).slice(0, 3).join(', ');

      activityNarrative = `Source IP ${ipAddress} (${location}) targeted ${accountList} within a ${timeWindowMinutes}-minute window. `;
      activityNarrative += `Activity pattern includes: ${detectionNames}. `;

      if (sameASN) {
        const asn = events[0].context.asn;
        activityNarrative += `All activity originated from ASN ${asn}, indicating potential use of VPN, proxy, or compromised infrastructure. `;
      }

      activityNarrative += `This multi-account targeting is characteristic of password spraying or credential stuffing campaigns.`;
    } else {
      primaryReason = `Multiple events (${events.length}) from the same IP address against a single account, indicating persistent targeting.`;

      activityNarrative = `Source IP ${ipAddress} (${location}) made ${events.length} attempts against ${events[0].account.email} over ${timeWindowMinutes} minutes. `;

      const hasBruteForce = events.some(e => e.detections.some(d => d.id === 'brute_force'));
      const hasMultipleIPs = events.some(e => e.detections.some(d => d.id === 'multiple_ips'));

      if (hasBruteForce) {
        activityNarrative += `Multiple authentication attempts indicate ongoing brute force activity.`;
      } else if (hasMultipleIPs) {
        activityNarrative += `Activity from multiple IPs suggests credential stuffing or distributed activity.`;
      } else {
        activityNarrative += `Repeated suspicious activity from the same origin suggests reconnaissance or persistent access attempts.`;
      }
    }
  } else if (strategy === 'account_based') {
    const accountEmails = [...new Set(events.map(e => e.account.email))];
    const accountCount = uniqueAccounts.size;
    const accountDisplay = accountCount === 1
      ? `Account ${accountEmails[0]}`
      : `${accountCount} accounts (${accountEmails.slice(0, 2).join(', ')}${accountCount > 2 ? ` +${accountCount - 2} more` : ''})`;
    const locationCount = uniqueIPs.size;

    if (locationCount > 1) {
      // Check if this is specifically an Impossible Travel Detection
      const allDetections = events.flatMap(e => e.detections);
      const impossibleTravelEval = evaluateImpossibleTravel(allDetections);
      const isImpossibleTravel = impossibleTravelEval.isTriggered;

      if (isImpossibleTravel) {
        primaryReason = `Sequential authentication events from geographically distant locations within an impossibly short timeframe, indicating stolen credentials.`;

        const countries = [...new Set(events.map(e => e.context.country))];
        const locations = [...new Set(events.map(e => `${e.context.city}, ${e.context.country}`))].slice(0, 3);

        activityNarrative = `${accountDisplay} authenticated from ${countries.length} different ${countries.length > 1 ? 'countries' : 'country'} within ${timeWindowMinutes} minutes: ${locations.join(' → ')}. `;
        activityNarrative += `The ${events.length} authentication events occurred in a timeframe that makes physical travel between these locations impossible. `;
        activityNarrative += `This pattern is a strong indicator of credential compromise, where an attacker is using stolen credentials from a different geographic location while the legitimate user may still have active sessions.`;
      } else {
        primaryReason = accountCount > 1
          ? `${accountCount} accounts accessed from multiple locations (${locationCount} IPs), indicating potential credential sharing or coordinated suspicious activity.`
          : `Single account accessed from multiple locations (${locationCount} IPs), indicating potential account compromise or suspicious session activity.`;

        const locations = [...new Set(events.map(e => `${e.context.city}, ${e.context.country}`))].slice(0, 3);
        activityNarrative = `${accountDisplay} showed activity from ${locationCount} different IP addresses within ${timeWindowMinutes} minutes: ${locations.join('; ')}. `;

        const hasLocationChange = events.some(e => e.detections.some(d => d.id === 'country_change'));
        if (hasLocationChange) {
          activityNarrative += `Rapid location changes detected, suggesting credential sharing or account takeover. `;
        }

        activityNarrative += `This pattern is consistent with compromised credentials being used from multiple locations simultaneously.`;
      }
    } else {
      primaryReason = accountCount > 1
        ? `Multiple suspicious events (${events.length}) detected across ${accountCount} accounts, showing escalating risk patterns.`
        : `Multiple suspicious events (${events.length}) detected for the same account, showing escalating risk patterns.`;

      const ipAddress = events[0].context.ipAddress;
      const location = `${events[0].context.city}, ${events[0].context.country}`;

      activityNarrative = `${accountDisplay} exhibited ${events.length} suspicious events from ${ipAddress} (${location}) over ${timeWindowMinutes} minutes. `;

      const detectionNames = [...allDetectionIds].map(id => {
        const det = detectionCatalog.find(d => d.id === id);
        return det ? det.name : id;
      }).slice(0, 3).join(', ');

      activityNarrative += `Detection signatures include: ${detectionNames}. `;
      activityNarrative += `The combination and frequency of these events indicate a high-confidence security incident requiring investigation.`;
    }
  }

  return {
    strategy,
    primaryReason,
    correlationFactors: {
      sameIP,
      sameAccount,
      sameASN,
      closeTimeWindow,
      timeWindowMinutes,
      sharedDetections,
    },
    confidence,
    activityNarrative,
  };
}

// Calculate aggregated severity with balanced distribution
function calculateAlertSeverity(events: RankedEvent[]): { severity: RiskSeverity; riskScore: number } {
  let totalScore = 0;
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;
  
  events.forEach(e => {
    totalScore += e.riskScore;
    if (e.severity === 'Critical') criticalCount++;
    else if (e.severity === 'High') highCount++;
    else if (e.severity === 'Medium') mediumCount++;
    else lowCount++;
  });
  
  // Average score across events
  const avgScore = totalScore / events.length;
  
  let severity: RiskSeverity;
  // More lenient thresholds to allow Low severity alerts
  if (criticalCount >= 2 || (criticalCount >= 1 && events.length >= 3)) {
    severity = 'Critical';
  } else if (criticalCount >= 1 || (highCount >= 2 && events.length >= 3)) {
    severity = 'High';
  } else if (highCount >= 1 || avgScore >= 55) {
    severity = 'Medium';
  } else if (mediumCount >= 2 || avgScore >= 35) {
    severity = 'Medium';
  } else {
    // Single event alerts with low/medium detections = Low severity
    severity = 'Low';
  }
  
  // Risk score based on average, capped at 100
  let riskScore = Math.min(100, Math.round(avgScore + (events.length - 1) * 2));

  // Apply Impossible Travel confidence boost if applicable
  const impossibleTravelEval = evaluateImpossibleTravel(
    events.flatMap(e => e.detections)
  );
  if (impossibleTravelEval.isTriggered) {
    const boost = (riskScore * impossibleTravelEval.riskBoostPercent) / 100;
    riskScore = Math.min(100, Math.round(riskScore + boost));
  }

  // Apply Brute Force confidence boost if applicable
  const bruteForceEval = evaluateBruteForce(
    events.flatMap(e => e.detections)
  );
  if (bruteForceEval.isTriggered) {
    const boost = (riskScore * bruteForceEval.riskBoostPercent) / 100;
    riskScore = Math.min(100, Math.round(riskScore + boost));
  }

  return { severity, riskScore };
}

// Generate alerts by aggregating events
export function generateAlerts(events: RankedEvent[] = generatedEvents, seed: number = 42): Alert[] {
  const rng = new SeededRandom(seed);
  const alerts: Alert[] = [];
  const usedEventIds = new Set<string>();

  // Sort events by risk score descending
  const sortedEvents = [...events].sort((a, b) => b.riskScore - a.riskScore);

  let alertId = 1;

  // Target distribution: 175 alerts split equally among 7 detection types (25 each)
  const TARGET_TOTAL = 175;
  const PER_TYPE = 25;
  const TARGET_IMPOSSIBLE_TRAVEL = PER_TYPE;
  const TARGET_BRUTE_FORCE = PER_TYPE;
  const TARGET_ATTEMPTED_EVASION = PER_TYPE;
  const TARGET_BOT_MANIPULATION = PER_TYPE;
  const TARGET_CREDENTIAL_SHARING = PER_TYPE;
  const TARGET_ACCOUNT_HIJACKING = PER_TYPE;
  const TARGET_UNCATEGORIZED = TARGET_TOTAL - PER_TYPE * 6; // 25

  // Separate events by detection type (priority order — most specific first)
  const impossibleTravelEvents = sortedEvents.filter(e =>
    e.detections.some(d => d.id === 'fast_travel')
  );
  const bruteForceEvents = sortedEvents.filter(e => {
    const ids = new Set(e.detections.map(d => d.id));
    return ids.has('brute_force') && !ids.has('fast_travel');
  });
  const attemptedEvasionEvents = sortedEvents.filter(e => {
    const ids = new Set(e.detections.map(d => d.id));
    const hasUaEvasion = ids.has('uncommon_user_agent') || ids.has('missing_user_agent');
    const hasAnon = ids.has('vpn_ip_address') || ids.has('data_center_ip_address') || ids.has('tor_ip_address');
    return hasUaEvasion && hasAnon && !ids.has('fast_travel') && !ids.has('brute_force');
  });
  const botManipulationEvents = sortedEvents.filter(e => {
    const ids = new Set(e.detections.map(d => d.id));
    const hasUaEvasion = ids.has('uncommon_user_agent') || ids.has('missing_user_agent');
    const hasAnon = ids.has('vpn_ip_address') || ids.has('data_center_ip_address') || ids.has('tor_ip_address');
    const isEvasion = hasUaEvasion && hasAnon;
    return (ids.has('missing_user_agent') || ids.has('bogons_ip_address'))
      && !ids.has('fast_travel') && !ids.has('brute_force') && !isEvasion;
  });
  const credentialSharingEvents = sortedEvents.filter(e => {
    const ids = new Set(e.detections.map(d => d.id));
    return (ids.has('many_ip_changes') || ids.has('many_user_agent_changes') || ids.has('multiple_ips'))
      && !ids.has('fast_travel') && !ids.has('brute_force');
  });
  const accountHijackingEvents = sortedEvents.filter(e => {
    const ids = new Set(e.detections.map(d => d.id));
    const hasAnon = ids.has('vpn_ip_address') || ids.has('tor_ip_address') || ids.has('data_center_ip_address') || ids.has('firehol_ip_address');
    const hasNovel = ids.has('new_user_agent') || ids.has('new_asn') || ids.has('country_change');
    const hasUaEvasion = ids.has('uncommon_user_agent') || ids.has('missing_user_agent');
    return ids.has('new_ip_address') && hasAnon && hasNovel
      && !ids.has('fast_travel') && !ids.has('brute_force') && !hasUaEvasion;
  });
  const otherEvents = sortedEvents.filter(e => {
    const ids = new Set(e.detections.map(d => d.id));
    const isIT = ids.has('fast_travel');
    const isBF = ids.has('brute_force');
    const hasUaEvasion = ids.has('uncommon_user_agent') || ids.has('missing_user_agent');
    const hasAnon = ids.has('vpn_ip_address') || ids.has('data_center_ip_address') || ids.has('tor_ip_address');
    const isEvasion = hasUaEvasion && hasAnon;
    const isBot = (ids.has('missing_user_agent') || ids.has('bogons_ip_address')) && !isEvasion;
    const isCred = ids.has('many_ip_changes') || ids.has('many_user_agent_changes') || ids.has('multiple_ips');
    const hasAnonHijack = ids.has('vpn_ip_address') || ids.has('tor_ip_address') || ids.has('data_center_ip_address') || ids.has('firehol_ip_address');
    const hasNovel = ids.has('new_user_agent') || ids.has('new_asn') || ids.has('country_change');
    const isHijack = ids.has('new_ip_address') && hasAnonHijack && hasNovel && !hasUaEvasion;
    return !isIT && !isBF && !isEvasion && !isBot && !isCred && !isHijack;
  });

  // Helper function to create an alert
  const createAlert = (eventsToUse: RankedEvent[], strategy: 'account_based' | 'single_event'): Alert => {
    eventsToUse.forEach(e => usedEventIds.add(e.id));

    const allDetections = eventsToUse.flatMap(e => e.detections);
    const uniqueDetections = [...new Map(allDetections.map(d => [d.id, d])).values()];
    const accounts = [...new Map(eventsToUse.map(e => [e.account.id, e.account])).values()];

    const { title, description } = generateAlertTitle(uniqueDetections, eventsToUse, accounts);
    const { severity, riskScore } = calculateAlertSeverity(eventsToUse);

    // Filter to only show relevant signals for specific detection types
    const detectionName = determineDetectionName(uniqueDetections, eventsToUse);
    let finalDetections = uniqueDetections;
    if (detectionName === 'Impossible Travel') {
      const signals = new Set(['fast_travel', 'country_change', 'new_user_agent', 'missing_user_agent', 'data_center_ip_address', 'new_ip_address', 'new_asn']);
      finalDetections = uniqueDetections.filter(d => signals.has(d.id));
    } else if (detectionName === 'Brute Force Attack') {
      const signals = new Set([
        'brute_force',
        'data_center_ip_address',
        'tor_ip_address',
        'anonymization_change',
        'multiple_ips',
        'new_user_agent',
        'new_ip_address',
        'new_asn',
        'firehol_ip_address',
      ]);
      finalDetections = uniqueDetections.filter(d => signals.has(d.id));
    } else if (detectionName === 'Attempted Evasion') {
      const signals = new Set(['uncommon_user_agent', 'missing_user_agent', 'vpn_ip_address', 'data_center_ip_address', 'tor_ip_address', 'new_user_agent', 'new_ip_address', 'new_asn', 'firehol_ip_address', 'anonymization_change']);
      finalDetections = uniqueDetections.filter(d => signals.has(d.id));
    } else if (detectionName === 'Bot / Header Manipulation') {
      const signals = new Set(['missing_user_agent', 'bogons_ip_address', 'uncommon_user_agent', 'new_user_agent', 'new_ip_address']);
      finalDetections = uniqueDetections.filter(d => signals.has(d.id));
    } else if (detectionName === 'Credential Sharing') {
      const signals = new Set(['many_ip_changes', 'many_user_agent_changes', 'multiple_ips', 'new_user_agent', 'new_ip_address', 'new_asn', 'country_change', 'fast_travel']);
      finalDetections = uniqueDetections.filter(d => signals.has(d.id));
    } else if (detectionName === 'Account Hijacking') {
      const signals = new Set(['new_ip_address', 'vpn_ip_address', 'tor_ip_address', 'data_center_ip_address', 'firehol_ip_address', 'new_user_agent', 'new_asn', 'country_change']);
      finalDetections = uniqueDetections.filter(d => signals.has(d.id));
    }

    // Tag each detection with its role (primary / supporting / contextual).
    // Reuses the same evaluate functions used for scoring so the classification
    // is always consistent with what triggered the alert.
    const evalResult = ((): { primarySignal: string | null; supportingSignals: string[] } | null => {
      const fns = [
        evaluateImpossibleTravel,
        evaluateBruteForce,
        evaluateAttemptedEvasion,
        evaluateBotHeaderManipulation,
        evaluateCredentialSharing,
        evaluateAccountHijacking,
      ];
      for (const fn of fns) {
        const result = fn(finalDetections);
        if (result.isTriggered) return result;
      }
      return null;
    })();
    if (evalResult) {
      finalDetections = finalDetections.map(d => ({
        ...d,
        role: d.id === evalResult.primarySignal
          ? 'primary' as const
          : evalResult.supportingSignals.includes(d.id)
            ? 'supporting' as const
            : 'contextual' as const,
      }));
    }

    const eventTypeCounts = new Map<EventType, number>();
    eventsToUse.forEach(e => {
      eventTypeCounts.set(e.eventType, (eventTypeCounts.get(e.eventType) || 0) + 1);
    });
    let primaryEventType: EventType = 'authentication';
    let maxCount = 0;
    eventTypeCounts.forEach((count, type) => {
      if (count > maxCount) {
        maxCount = count;
        primaryEventType = type;
      }
    });

    const sortedByTime = [...eventsToUse].sort((a, b) =>
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    // Generate AlertStatus based on severity
    let alertStatus: AlertStatus;
    const statusRoll = rng.next();

    if (severity === 'Critical' || severity === 'High') {
      if (statusRoll < 0.35) alertStatus = 'Open';
      else if (statusRoll < 0.60) alertStatus = 'In Progress';
      else if (statusRoll < 0.75) alertStatus = 'Escalated';
      else if (statusRoll < 0.85) alertStatus = 'Pending';
      else alertStatus = 'Resolved';
    } else if (severity === 'Medium') {
      if (statusRoll < 0.30) alertStatus = 'Open';
      else if (statusRoll < 0.55) alertStatus = 'In Progress';
      else if (statusRoll < 0.65) alertStatus = 'Escalated';
      else if (statusRoll < 0.75) alertStatus = 'Pending';
      else alertStatus = 'Resolved';
    } else {
      if (statusRoll < 0.20) alertStatus = 'Open';
      else if (statusRoll < 0.35) alertStatus = 'In Progress';
      else if (statusRoll < 0.40) alertStatus = 'Pending';
      else alertStatus = 'Resolved';
    }

    // Resolved sub-classification
    const resolvedAs: 'Fixed' | 'False Positive' | undefined =
      alertStatus === 'Resolved' ? (rng.next() < 0.7 ? 'Fixed' : 'False Positive') : undefined;

    // Assignment logic
    let assignedTo: Assignment | undefined;
    if (alertStatus !== 'Open') {
      const user = rng.pick(availableUsers);
      const hoursAgo = rng.nextInt(1, 72);
      const assignedDate = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
      assignedTo = {
        userId: user.userId,
        name: user.name,
        email: user.email,
        initials: user.initials,
        assignedAt: assignedDate.toISOString(),
      };
    } else if (rng.next() < 0.3) {
      const user = rng.pick(availableUsers);
      const hoursAgo = rng.nextInt(1, 72);
      const assignedDate = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
      assignedTo = {
        userId: user.userId,
        name: user.name,
        email: user.email,
        initials: user.initials,
        assignedAt: assignedDate.toISOString(),
      };
    }

    return {
      id: `ALT-${String(alertId++).padStart(5, '0')}`,
      rank: 0,
      title,
      description,
      events: eventsToUse,
      accounts,
      detections: finalDetections,
      eventCount: eventsToUse.length,
      accountCount: accounts.length,
      detectionCount: finalDetections.length,
      primaryEventType,
      primaryEventTypeLabel: eventTypeLabels[primaryEventType],
      severity,
      riskScore,
      riskType: determineRiskType(uniqueDetections, eventsToUse),
      detectionName: detectionName,
      status: alertStatus,
      resolvedAs,
      assignedTo,
      triageHistory: [],
      triageStatus: 'pending',
      firstEventTime: sortedByTime[0].timestamp,
      lastEventTime: sortedByTime[sortedByTime.length - 1].timestamp,
      timeAgo: eventsToUse[0].timeAgo,
      primaryContext: {
        ipAddress: eventsToUse[0].context.ipAddress,
        country: eventsToUse[0].context.country,
        countryCode: eventsToUse[0].context.countryCode,
        city: eventsToUse[0].context.city || 'Unknown',
      },
      aggregationContext: generateAggregationContext(eventsToUse, strategy),
    };
  };

  // Helper: generate multi-event alerts from a pool
  const generateFromPool = (
    pool: RankedEvent[],
    target: number,
    counter: { value: number },
    minEvents: number,
    maxEvents: number,
    allowSingle = false
  ) => {
    let idx = 0;
    while (counter.value < target && idx < pool.length) {
      const numEvents = Math.min(rng.nextInt(minEvents, maxEvents), pool.length - idx);
      if (numEvents < minEvents && counter.value + 1 < target && !allowSingle) { idx++; continue; }
      const eventsToUse = pool.slice(idx, idx + Math.max(allowSingle ? 1 : 2, numEvents));
      if (eventsToUse.length >= (allowSingle ? 1 : 2)) {
        alerts.push(createAlert(eventsToUse, eventsToUse.length > 1 ? 'account_based' : 'single_event'));
        counter.value++;
      }
      idx += eventsToUse.length;
    }
  };

  const itCount   = { value: 0 };
  const bfCount   = { value: 0 };
  const aeCount   = { value: 0 };
  const bmCount   = { value: 0 };
  const csCount   = { value: 0 };
  const ahCount   = { value: 0 };
  const ucCount   = { value: 0 };

  // Impossible Travel: group events by account — each alert must belong to exactly one account
  {
    const byAccount = new Map<string, RankedEvent[]>();
    impossibleTravelEvents.forEach(e => {
      const key = e.account.id;
      if (!byAccount.has(key)) byAccount.set(key, []);
      byAccount.get(key)!.push(e);
    });
    for (const accountEvents of byAccount.values()) {
      if (itCount.value >= TARGET_IMPOSSIBLE_TRAVEL) break;
      if (accountEvents.length < 2) continue;
      let idx = 0;
      while (itCount.value < TARGET_IMPOSSIBLE_TRAVEL && idx < accountEvents.length) {
        const numEvents = Math.min(rng.nextInt(2, 5), accountEvents.length - idx);
        if (numEvents < 2) break;
        const eventsToUse = accountEvents.slice(idx, idx + numEvents);
        if (eventsToUse.length >= 2) {
          alerts.push(createAlert(eventsToUse, 'account_based'));
          itCount.value++;
        }
        idx += eventsToUse.length;
      }
    }
  }
  generateFromPool(bruteForceEvents,        TARGET_BRUTE_FORCE,        bfCount, 8, 8);
  generateFromPool(attemptedEvasionEvents,  TARGET_ATTEMPTED_EVASION,  aeCount, 2, 5);
  generateFromPool(botManipulationEvents,   TARGET_BOT_MANIPULATION,   bmCount, 2, 5);
  generateFromPool(credentialSharingEvents, TARGET_CREDENTIAL_SHARING, csCount, 3, 7);
  generateFromPool(accountHijackingEvents,  TARGET_ACCOUNT_HIJACKING,  ahCount, 2, 5);
  generateFromPool(otherEvents,             TARGET_UNCATEGORIZED,      ucCount, 1, 4, true);

  
  // Sort by risk score and assign ranks
  alerts.sort((a, b) => b.riskScore - a.riskScore);
  
  // Limit to target total
  const limitedAlerts = alerts.slice(0, TARGET_TOTAL);
  
  // Force specific distribution:
  // High Risk: 20% = 35 alerts (ranks 1-35)
  // Medium Risk: 55% = 96 alerts (ranks 36-131)
  // Low Risk: 25% = 44 alerts (ranks 132-175)
  const HIGH_COUNT = Math.floor(TARGET_TOTAL * 0.20); // 35
  const MEDIUM_COUNT = Math.floor(TARGET_TOTAL * 0.55); // 96
  // LOW_COUNT = rest = 44
  
  limitedAlerts.forEach((alert, index) => {
    alert.rank = index + 1;

    // Assign severity based on rank position
    if (index < HIGH_COUNT) {
      alert.severity = 'High';
      // Ensure high risk score for High severity
      alert.riskScore = Math.max(alert.riskScore, 70 + Math.floor((HIGH_COUNT - index) / HIGH_COUNT * 30));
    } else if (index < HIGH_COUNT + MEDIUM_COUNT) {
      alert.severity = 'Medium';
      // Medium risk score range
      alert.riskScore = 35 + Math.floor(((HIGH_COUNT + MEDIUM_COUNT - index) / MEDIUM_COUNT) * 34);
    } else {
      alert.severity = 'Low';
      // Lower risk score for Low severity
      alert.riskScore = 5 + Math.floor(((TARGET_TOTAL - index) / (TARGET_TOTAL - HIGH_COUNT - MEDIUM_COUNT)) * 29);
    }
  });

  // Post-process: Ensure geographic diversity for Impossible Travel alerts
  limitedAlerts.forEach(alert => {
    if (alert.detectionName === 'Impossible Travel' && alert.events.length >= 2) {
      // Impossible Travel requires successful authentications — failed logins don't
      // constitute impossible travel. Force all events to Success so the summary
      // card and timeline are consistent.
      alert.events.forEach(e => { e.context.authOutcome = 'Success'; });

      // Check if all events are from the same country
      const countries = new Set(alert.events.map(e => e.context.country));

      if (countries.size === 1) {
        // All events from same country - need to add diversity
        // Find events with fast_travel or country_change detections that have previous location data
        const eventsWithPrevLocation = alert.events.filter(e =>
          e.detections.some(d =>
            (d.id === 'fast_travel' || d.id === 'country_change') &&
            d.previousLocation
          )
        );

        if (eventsWithPrevLocation.length > 0) {
          // Sort events by timestamp first
          const sortedEvents = [...alert.events].sort((a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          );

          // Modify the first half of events to use previous locations from detection metadata
          const numToModify = Math.ceil(alert.events.length / 2);

          for (let i = 0; i < Math.min(numToModify, eventsWithPrevLocation.length); i++) {
            const event = eventsWithPrevLocation[i];
            const detection = event.detections.find(d =>
              (d.id === 'fast_travel' || d.id === 'country_change') &&
              d.previousLocation
            );

            if (detection?.previousLocation) {
              // Use the previous location from the legacy field
              event.context = {
                ...event.context,
                country: detection.previousLocation.country,
                countryCode: detection.previousLocation.countryCode,
                city: detection.previousLocation.city,
                ipAddress: generateIP(rng, detection.previousLocation.countryCode),
              };

              // Adjust timestamp to be ~6 hours before the next event —
              // physically impossible travel time for intercontinental distances
              // (e.g. London → Tokyo = 13+ hour flight), yet plausible enough
              // to be convincing in a real investigation timeline.
              const eventIndex = sortedEvents.findIndex(e => e.id === event.id);
              if (eventIndex >= 0 && eventIndex < sortedEvents.length - 1) {
                const nextEvent = sortedEvents[eventIndex + 1];
                const nextEventTime = new Date(nextEvent.timestamp).getTime();
                const newTimestamp = new Date(nextEventTime - 6 * 60 * 60 * 1000); // 6 hours before
                event.timestamp = newTimestamp.toISOString();
              }
            }
          }

          // Re-sort events by timestamp after modifications
          alert.events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

          // Update firstEventTime and lastEventTime
          alert.firstEventTime = alert.events[0].timestamp;
          alert.lastEventTime = alert.events[alert.events.length - 1].timestamp;

          // Update primary context if the first event was modified
          if (alert.events.length > 0) {
            alert.primaryContext = {
              ipAddress: alert.events[0].context.ipAddress,
              country: alert.events[0].context.country,
              countryCode: alert.events[0].context.countryCode,
              city: alert.events[0].context.city || 'Unknown',
            };
          }
        }
      }

      // Enforce minimum 6-hour gap between location transitions for ALL IT alerts,
      // regardless of whether the diversity came from raw generation or the patch
      // above. Without this, naturally-diverse alerts keep their original ~1-minute
      // gaps, which looks unrealistic.
      {
        const sorted = [...alert.events].sort(
          (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
        // Find the first event index where the country differs from the previous event
        let transitionIdx = -1;
        for (let i = 1; i < sorted.length; i++) {
          if (sorted[i].context.country !== sorted[i - 1].context.country) {
            transitionIdx = i;
            break;
          }
        }
        if (transitionIdx > 0) {
          const lastBefore = sorted[transitionIdx - 1];
          const firstAfter = sorted[transitionIdx];
          const gapMs = new Date(firstAfter.timestamp).getTime() - new Date(lastBefore.timestamp).getTime();
          const minGapMs = 6 * 60 * 60 * 1000; // 6 hours
          if (gapMs < minGapMs) {
            // Shift all pre-transition events back so the gap becomes exactly 6 hours
            const shiftMs = minGapMs - gapMs;
            for (let i = 0; i < transitionIdx; i++) {
              const ev = sorted[i];
              ev.timestamp = new Date(new Date(ev.timestamp).getTime() - shiftMs).toISOString();
            }
            alert.events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
            alert.firstEventTime = alert.events[0].timestamp;
            alert.lastEventTime  = alert.events[alert.events.length - 1].timestamp;
          }
        }
      }

      // Distribute signals across events to tell the IT attack narrative:
      //   Pre-transition events  : data_center_ip + missing_user_agent (suspicious but before the jump)
      //   Transition event       : ALL 5 signals (fast_travel primary, country_change, new_user_agent, data_center, missing_ua)
      //   Post-transition events : new_user_agent + data_center_ip + missing_user_agent (attacker's tool fingerprint)
      {
        const pool = new Map<string, typeof alert.events[0]['detections'][0]>();
        alert.events.forEach(e => e.detections.forEach(d => { if (!pool.has(d.id)) pool.set(d.id, d); }));
        alert.detections.forEach(d => { if (!pool.has(d.id)) pool.set(d.id, d); });

        const sorted = [...alert.events].sort(
          (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );

        let transIdx = -1;
        for (let i = 1; i < sorted.length; i++) {
          if (sorted[i].context.country !== sorted[i - 1].context.country) {
            transIdx = i;
            break;
          }
        }

        if (transIdx >= 0) {
          sorted.forEach((e, i) => {
            const assigned: typeof alert.events[0]['detections'] = [];
            const dc  = pool.get('data_center_ip_address');
            const mua = pool.get('missing_user_agent');
            const ft  = pool.get('fast_travel');
            const cc  = pool.get('country_change');
            const nua = pool.get('new_user_agent');

            if (i < transIdx) {
              if (dc)  assigned.push(dc);
              if (mua) assigned.push(mua);
            } else if (i === transIdx) {
              if (ft)  assigned.push(ft);
              if (cc)  assigned.push(cc);
              if (nua) assigned.push(nua);
              if (dc)  assigned.push(dc);
              if (mua) assigned.push(mua);
            } else {
              if (nua) assigned.push(nua);
              if (dc)  assigned.push(dc);
              if (mua) assigned.push(mua);
            }
            if (assigned.length > 0) e.detections = assigned;
          });
        }
      }

    }

    // Post-process: Brute Force Attack — 7 failures culminating in a final successful breach
    if (alert.detectionName === 'Brute Force Attack' && alert.events.length >= 2) {
      // Sort chronologically
      alert.events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

      // Compress timestamps to rapid-fire (4–8 seconds between attempts — automated script speed)
      const anchorTime = new Date(alert.events[alert.events.length - 1].timestamp).getTime();
      for (let i = 0; i < alert.events.length - 1; i++) {
        const stepsBack = alert.events.length - 1 - i;
        alert.events[i].timestamp = new Date(anchorTime - stepsBack * 6000).toISOString();
      }
      alert.firstEventTime = alert.events[0].timestamp;
      alert.lastEventTime  = alert.events[alert.events.length - 1].timestamp;

      // All attempts are failures; only the final event (breach) is a success
      alert.events.forEach((e, i) => {
        e.context.authOutcome = i === alert.events.length - 1 ? 'Success' : 'Failure';
      });

      // Distribute signals across events to tell a progressive attack narrative:
      //   Events 1–2 : Brute Force + Data Center IP (automated probe from cloud infra)
      //   Event  3   : + Tor IP + Anonymization Change (attacker layers in Tor)
      //   Events 4–4 : Brute Force + Data Center IP + Tor IP (sustained Tor attack)
      //   Events 5–8 : + Multiple IPs (scale of attack now flagged)
      //   Event  8   : full signal stack on the breach event
      {
        // Collect one canonical detection object per ID from the full event pool
        const pool = new Map<string, typeof alert.events[0]['detections'][0]>();
        alert.events.forEach(e => e.detections.forEach(d => { if (!pool.has(d.id)) pool.set(d.id, d); }));

        // Helper: grab a detection from the pool (or from alert.detections as fallback)
        const get = (id: string) => pool.get(id) ?? alert.detections.find(d => d.id === id);

        alert.events.forEach((e, i) => {
          const n = i + 1; // 1-based event number
          const assigned: typeof e.detections = [];

          const bf  = get('brute_force');           if (bf)  assigned.push(bf);
          const dc  = get('data_center_ip_address'); if (dc)  assigned.push(dc);
          const tor = get('tor_ip_address');
          if (tor && n >= 3)                          assigned.push(tor);
          const anon = get('anonymization_change');
          if (anon && n === 3)                        assigned.push(anon);
          const mips = get('multiple_ips');
          if (mips && n >= 5)                         assigned.push(mips);

          // Only overwrite if we found at least brute_force; otherwise leave untouched
          if (assigned.length > 0) e.detections = assigned;
        });
      }
    }

    // For all alerts: ensure events from different countries have different IPs,
    // and that each country's IP comes from its realistic IP range.
    const refreshedCountries = new Set(alert.events.map(e => e.context.countryCode));
    if (refreshedCountries.size > 1) {
      // Build countryCode → { currentIP, events } map
      const codeToData = new Map<string, { ip: string; events: typeof alert.events }>();
      alert.events.forEach(e => {
        const code = e.context.countryCode;
        if (!codeToData.has(code)) {
          codeToData.set(code, { ip: e.context.ipAddress, events: [] });
        }
        codeToData.get(code)!.events.push(e);
      });

      // Assign each country a unique country-appropriate IP
      const usedIPs = new Set<string>();
      codeToData.forEach((data, code) => {
        // Generate a fresh country-correct IP (always, to enforce range correctness)
        let newIP: string;
        do { newIP = generateIP(rng, code); } while (usedIPs.has(newIP));
        usedIPs.add(newIP);
        data.events.forEach(e => { e.context = { ...e.context, ipAddress: newIP }; });
      });
    }
  });

  return limitedAlerts;
}

// Pre-generate alerts (with geographic diversity for Impossible Travel)
export const generatedAlerts = generateAlerts();

// Pre-populate triage history on select alerts for a realistic out-of-box experience
const _mins = (n: number) => new Date(Date.now() - n * 60000).toISOString();
const _hrs  = (n: number) => _mins(n * 60);
const _days = (n: number) => _hrs(n * 24);

const _sc = { userId: 'user-1', name: 'Sarah Chen',       initials: 'SC' };
const _mr = { userId: 'user-2', name: 'Michael Rodriguez', initials: 'MR' };
const _ew = { userId: 'user-3', name: 'Emily Watson',      initials: 'EW' };
const _dk = { userId: 'user-4', name: 'David Kim',         initials: 'DK' };
const _lm = { userId: 'user-5', name: 'Lisa Martinez',     initials: 'LM' };

if (generatedAlerts.length > 0) {
  // Alert 0 — rich history: assigned → in progress → comment
  generatedAlerts[0].triageHistory = [
    {
      id: 'seed-0-3', timestamp: _hrs(2), author: _sc,
      comment: 'Reviewed the login attempts and cross-referenced with travel records. Activity appears to originate from a known VPN exit node used by the corporate travel team. Recommend closing as false positive after confirming with the user\'s manager.',
    },
    {
      id: 'seed-0-2', timestamp: _days(1), author: _sc,
      statusChange: { from: 'Open', to: 'In Progress' },
      assigneeChange: { fromName: 'Michael Rodriguez', toName: 'Emily Watson', toTier: 'Tier 2' },
    },
    {
      id: 'seed-0-1', timestamp: _days(2), author: _mr,
      assigneeChange: { fromName: null, toName: 'Michael Rodriguez', toTier: 'Tier 2' },
      comment: 'Picked up for initial triage. Will review geo-location data and authentication logs.',
    },
  ];
}

if (generatedAlerts.length > 2) {
  // Alert 2 — status moved to In Progress with a note
  generatedAlerts[2].triageHistory = [
    {
      id: 'seed-2-2', timestamp: _hrs(1), author: _dk,
      comment: 'Correlated with SIEM — same source IP triggered three other low-severity alerts this week. Pattern suggests automated credential probing.',
    },
    {
      id: 'seed-2-1', timestamp: _hrs(3), author: _dk,
      statusChange: { from: 'Open', to: 'In Progress' },
    },
  ];
}

if (generatedAlerts.length > 4) {
  // Alert 4 — quick assignment, no further action yet
  generatedAlerts[4].triageHistory = [
    {
      id: 'seed-4-1', timestamp: _mins(45), author: _sc,
      assigneeChange: { fromName: null, toName: 'Lisa Martinez', toTier: 'Tier 1' },
      comment: 'Assigning to Tier 1 for initial review and data collection.',
    },
  ];
}

if (generatedAlerts.length > 6) {
  // Alert 6 — escalation path: open → in progress → escalated
  generatedAlerts[6].triageHistory = [
    {
      id: 'seed-6-3', timestamp: _hrs(1), author: _mr,
      comment: 'Confirmed the account was accessed from two continents within a 40-minute window. No active VPN or travel policy on file. Escalating for incident response.',
    },
    {
      id: 'seed-6-2', timestamp: _hrs(5), author: _sc,
      statusChange: { from: 'In Progress', to: 'Escalated' },
      assigneeChange: { fromName: 'Lisa Martinez', toName: 'Michael Rodriguez', toTier: 'Tier 2' },
    },
    {
      id: 'seed-6-1', timestamp: _days(1), author: _lm,
      statusChange: { from: 'Open', to: 'In Progress' },
      assigneeChange: { fromName: null, toName: 'Lisa Martinez', toTier: 'Tier 1' },
    },
  ];
}

if (generatedAlerts.length > 9) {
  // Alert 9 — comment only, early stage
  generatedAlerts[9].triageHistory = [
    {
      id: 'seed-9-1', timestamp: _mins(20), author: _ew,
      comment: 'Flagged for review. The affected account belongs to a contractor whose access was recently extended. Checking with IT before making a determination.',
    },
  ];
}

if (generatedAlerts.length > 12) {
  // Alert 12 — resolved with full paper trail
  generatedAlerts[12].triageHistory = [
    {
      id: 'seed-12-3', timestamp: _hrs(1), author: _dk,
      statusChange: { from: 'In Progress', to: 'Resolved', resolvedAs: 'False Positive' },
      comment: 'Confirmed with user — they were accessing from a hotel in Singapore on a business trip. No policy violation. Closing as false positive.',
    },
    {
      id: 'seed-12-2', timestamp: _hrs(6), author: _dk,
      statusChange: { from: 'Open', to: 'In Progress' },
      assigneeChange: { fromName: null, toName: 'David Kim', toTier: 'Tier 3' },
    },
    {
      id: 'seed-12-1', timestamp: _days(1), author: _sc,
      comment: 'User reported no suspicious activity on their end. Starting investigation to rule out false positive.',
    },
  ];
  generatedAlerts[12].status = 'Resolved';
  generatedAlerts[12].resolvedAs = 'False Positive';
}

// Calculate alert stats
export interface AlertStats {
  totalAlerts: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  totalEvents: number;
  totalAccounts: number;
  avgEventsPerAlert: number;
}

export function calculateAlertStats(alerts: Alert[] = generatedAlerts): AlertStats {
  const criticalCount = alerts.filter(a => a.severity === 'Critical').length;
  const highCount = alerts.filter(a => a.severity === 'High').length;
  const mediumCount = alerts.filter(a => a.severity === 'Medium').length;
  const lowCount = alerts.filter(a => a.severity === 'Low').length;
  
  const totalEvents = alerts.reduce((sum, a) => sum + a.eventCount, 0);
  const uniqueAccountIds = new Set(alerts.flatMap(a => a.accounts.map(acc => acc.id)));
  
  return {
    totalAlerts: alerts.length,
    criticalCount,
    highCount,
    mediumCount,
    lowCount,
    totalEvents,
    totalAccounts: uniqueAccountIds.size,
    avgEventsPerAlert: Math.round((totalEvents / alerts.length) * 10) / 10,
  };
}

export const alertStats = calculateAlertStats();

// Look up all active alerts that involve a given account (by email), excluding the current alert
export function getAlertsByAccount(accountEmail: string, excludeAlertId: string): Alert[] {
  return generatedAlerts.filter(a =>
    a.id !== excludeAlertId &&
    a.status !== 'Resolved' &&
    a.accounts.some(acc => acc.email === accountEmail)
  );
}

// Re-export needed types from eventsData
export type { RankedEvent, AssociatedAccount, TriggeredDetection, AlertStatus, RiskSeverity, EventType };
export { eventTypeLabels, detectionCatalog, generatedEvents, socDetectionDefinitions, getSocDetectionById };

