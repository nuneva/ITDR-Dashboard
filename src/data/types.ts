/**
 * ITDR (Identity Threat Detection and Response) - Type Definitions
 */

// Signal strength/severity levels
export type SignalStrength = 
  | 'Low'
  | 'Low-Medium'
  | 'Medium'
  | 'Medium-High'
  | 'High'
  | 'High confidence, rare'
  | 'Medium-High when combined';

// Detection type identifiers
export type DetectionType =
  | 'anonymization_change'
  | 'bogons_ip_address'
  | 'brute_force'
  | 'country_change'
  | 'data_center_ip_address'
  | 'fast_travel'
  | 'firehol_ip_address'
  | 'many_ip_changes'
  | 'many_user_agent_changes'
  | 'missing_user_agent'
  | 'multiple_ips'
  | 'new_asn'
  | 'new_ip_address'
  | 'new_user_agent'
  | 'tor_ip_address'
  | 'uncommon_user_agent'
  | 'vpn_ip_address';

// Risk categories
export type RiskCategory =
  | 'Evasion'
  | 'Session Takeover'
  | 'Spoofing'
  | 'Malicious Infrastructure'
  | 'Account Takeover'
  | 'Credential Reuse'
  | 'Hijacking'
  | 'Automation'
  | 'Threat Infrastructure'
  | 'Stolen Credentials'
  | 'Scripting'
  | 'Proxy Rotation'
  | 'Botnets'
  | 'Network Change'
  | 'Credential Misuse'
  | 'Anonymization'
  | 'Abuse'
  | 'Privacy';

// Detection definition (reference data)
export interface DetectionDefinition {
  id: DetectionType;
  name: string;
  description: string;
  riskSignals: string;
  strength: SignalStrength;
  strengthNumeric: number; // 1-5 for sorting/filtering
}

// Individual detection event (runtime data)
export interface DetectionEvent {
  id: string;
  detectionType: DetectionType;
  timestamp: string; // ISO 8601
  userId: string;
  userEmail: string;
  ipAddress: string;
  userAgent?: string;
  location?: {
    country: string;
    countryCode: string;
    city?: string;
    latitude?: number;
    longitude?: number;
  };
  metadata?: Record<string, unknown>;
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

// User identity with threat context
export interface Identity {
  id: string;
  email: string;
  displayName: string;
  department?: string;
  title?: string;
  riskScore: number; // 0-100
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  lastActivity: string;
  detectionCount: number;
  unresolvedDetections: number;
}

// Aggregated threat summary
export interface ThreatSummary {
  totalDetections: number;
  unresolvedDetections: number;
  highSeverityCount: number;
  mediumSeverityCount: number;
  lowSeverityCount: number;
  affectedUsers: number;
  topDetectionTypes: Array<{
    type: DetectionType;
    count: number;
  }>;
  recentTrend: 'increasing' | 'stable' | 'decreasing';
}

// Time-series data point for charts
export interface TimeSeriesDataPoint {
  timestamp: string;
  count: number;
  detectionType?: DetectionType;
}

// Filter options for detection list
export interface DetectionFilters {
  detectionTypes?: DetectionType[];
  strengthLevels?: SignalStrength[];
  dateRange?: {
    start: string;
    end: string;
  };
  resolved?: boolean;
  userId?: string;
  searchQuery?: string;
}

