/**
 * ITDR Events Data - Event-Centric Data Model
 * 
 * Primary ranked object = Events (not Accounts)
 * Events contain triggering detections and associated entities
 */

export type EventType = 'authentication';

export type RiskSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

// Alert Status - status only applies at Alert level
export type AlertStatus = 'Open' | 'In Progress' | 'Pending' | 'Escalated' | 'Resolved';

// Signal Metadata - Forensic evidence attached to each signal type
// These match the SQL schema "Attached Data" column exactly
export type SignalMetadata =
  | { signalId: 'fast_travel'; data: {
      start_location: { latitude: number; longitude: number; accuracy_radius_km: number };
      end_location: { latitude: number; longitude: number; accuracy_radius_km: number };
      raw_distance_miles: number;
      adjusted_distance_miles: number;
      time_hours: number;
      speed_mph: number;
      previous_timestamp: string;
      current_timestamp: string;
    }}
  | { signalId: 'brute_force'; data: {
      lag_10_failure_timestamp: string;
    }}
  | { signalId: 'anonymization_change'; data: {
      previous_is_anonymized: boolean;
      current_is_anonymized: boolean;
      previous_timestamp: string;
      current_timestamp: string;
      anonymization_is_proxy: boolean;
      anonymization_is_tor: boolean;
      anonymization_is_vpn: boolean;
    }}
  | { signalId: 'country_change'; data: {
      previous_country: string;
      current_country: string;
      previous_timestamp: string;
      current_timestamp: string;
    }}
  | { signalId: 'multiple_ips'; data: {
      distinct_ips_last_24h: number;
      ip_list: string[];
      window_start: string;
      window_end: string;
    }}
  | { signalId: 'new_ip_address'; data: {
      new_ip_address: string;
      first_usage_timestamp: string;
    }}
  | { signalId: 'new_user_agent'; data: {
      new_user_agent: string;
      first_usage_timestamp: string;
    }}
  | { signalId: 'new_asn'; data: {
      new_asn_id: string;
      new_asn_name: string;
      ip_address: string;
      first_usage_timestamp: string;
    }}
  | { signalId: 'data_center_ip_address'; data: {
      proxy_matches: string;
    }}
  | { signalId: 'tor_ip_address'; data: {
      blocklist_matches: string;
    }}
  | { signalId: 'vpn_ip_address'; data: {
      proxy_matches: string;
    }}
  | { signalId: 'firehol_ip_address'; data: {
      blocklist_matches: string;
    }}
  | { signalId: 'bogons_ip_address'; data: {
      blocklist_matches: string;
    }}
  | { signalId: 'many_ip_changes'; data: {
      lag_15_ip_change_timestamp: string;
    }}
  | { signalId: 'many_user_agent_changes'; data: {
      lag_15_ua_change_timestamp: string;
    }}
  | { signalId: 'missing_user_agent'; data: {
      has_user_agent: boolean;
    }}
  | { signalId: 'uncommon_user_agent'; data: {
      user_agent: string;
      first_usage_timestamp: string;
    }}
  | { signalId: 'short_timeframe'; data: {
      time_hours: number;
      previous_timestamp: string;
      current_timestamp: string;
    }};

// Detection that fired on an event
export interface TriggeredDetection {
  id: string;
  name: string;
  severity: 'high' | 'medium-high' | 'medium' | 'low-medium' | 'low';
  role?: 'primary' | 'supporting' | 'contextual'; // Signal role within the detection
  metadata?: SignalMetadata; // Forensic evidence for this signal
  // Additional context for location-based detections (legacy, now in metadata)
  previousLocation?: {
    country: string;
    city: string;
    countryCode: string;
  };
  travelTimeHours?: number; // Time since last login from different location
  distanceKm?: number; // Approximate distance between locations
}

// Detection Categories for SOC workflows
export type DetectionCategory =
  | 'Authentication Anomaly'
  | 'MFA Abuse'
  | 'Privilege Abuse'
  | 'Token Abuse'
  | 'API Abuse'
  | 'Reconnaissance'
  | 'Credential Abuse';

// Triage workflow step
export interface TriageStep {
  step: number;
  title: string;
  description: string;
  actions?: string[];
}

// Comprehensive detection definition with SOC metadata
export interface DetectionDefinition {
  id: string;
  name: string;
  category: DetectionCategory;
  baseSeverity: 'high' | 'medium-high' | 'medium' | 'low-medium' | 'low';
  trigger: string;
  whyItMatters: string;
  triageWorkflow: TriageStep[];
  riskFactors: string[];
  impactModifiers: {
    baseImpactScore: number; // 1-10 scale
    escalationFactors: {
      [key: string]: number; // e.g., 'mfa_bypassed': +3
    };
  };
}

// Associated user account entity (Docomo user)
export interface AssociatedAccount {
  id: string;
  username: string;
  email: string;
  servicePlan?: string;
}

// Event context - the raw attributes
export interface EventContext {
  ipAddress: string;
  asn: string;
  asnOrg: string;
  country: string;
  countryCode: string;
  city?: string;
  device?: string;
  browser?: string;
  userAgent?: string;
  isVpn?: boolean;
  isTor?: boolean;
  isDataCenter?: boolean;
  isProxy?: boolean;
  authOutcome?: 'Success' | 'Failure';
  authType?: string;
  // Real schema new fields (only populated in real-schema mode)
  isp?: string;
  authTwoStep?: boolean;
  roaming?: string; // 3-digit country code from X-DCMRoaming header
  subdivision1?: string; // matched_geolocation.subdivision_1_name
}

// Primary data object: Ranked Event
export interface RankedEvent {
  id: string;
  rank: number;
  eventType: EventType;
  eventTypeLabel: string;
  timestamp: string;
  timeAgo: string;
  severity: RiskSeverity;
  riskScore: number; // 0-100 for sorting
  detections: TriggeredDetection[];
  detectionCount: number;
  account: AssociatedAccount;
  context: EventContext;
}

// Dashboard stats for events
export interface EventDashboardStats {
  totalEvents: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}

// Event type labels
export const eventTypeLabels: Record<EventType, string> = {
  authentication: 'Authentication',
};

// All event types as array for filtering
export const allEventTypes: EventType[] = ['authentication'];

// All 15 ITDR detections with UX metadata
const allDetections: Array<{
  id: string;
  name: string;
  description: string;
  riskSignals: string;
  severity: 'high' | 'medium-high' | 'medium' | 'low-medium' | 'low';
  weight: number;
  uxVisualization: string;
  uxNotes: string;
}> = [
  {
    id: 'new_ip_address',
    name: 'New IP Address',
    description: 'Login from previously unseen IP',
    riskSignals: 'Weak alone, common',
    severity: 'low',
    weight: 25,
    uxVisualization: 'Neutral "new IP" chip; collapsed by default',
    uxNotes: 'Never alarm-styled',
  },
  {
    id: 'vpn_ip_address',
    name: 'VPN IP Address',
    description: 'Login via VPN service',
    riskSignals: 'Privacy or evasion',
    severity: 'low-medium',
    weight: 18,
    uxVisualization: 'VPN badge; "new VPN" or "VPN changed" state',
    uxNotes: 'Context is everything',
  },
  {
    id: 'new_user_agent',
    name: 'New User Agent',
    description: 'Login from new browser/device',
    riskSignals: 'Credential misuse',
    severity: 'medium',
    weight: 15,
    uxVisualization: 'Device comparison ("iOS Safari → Windows Chrome")',
    uxNotes: 'Best in combination',
  },
  {
    id: 'country_change',
    name: 'Country Change',
    description: 'Login from a new country',
    riskSignals: 'Credential reuse, hijacking',
    severity: 'medium',
    weight: 12,
    uxVisualization: 'Country flag change on timeline; old → new country label',
    uxNotes: 'Never show alone',
  },
  {
    id: 'new_asn',
    name: 'New ASN',
    description: 'Login from a new network provider',
    riskSignals: 'Network-level change',
    severity: 'medium-high',
    weight: 10,
    uxVisualization: '"New network provider" indicator',
    uxNotes: 'Often more meaningful than IP change',
  },
  {
    id: 'multiple_ips',
    name: 'Multiple IPs',
    description: 'Many IPs used by same account in short time',
    riskSignals: 'Proxy rotation, botnets, sharing',
    severity: 'medium',
    weight: 10,
    uxVisualization: 'IP count badge ("12 IPs / 1 hr"); mini bar chart',
    uxNotes: 'Show counts, not raw IPs',
  },
  {
    id: 'data_center_ip_address',
    name: 'Data Center IP',
    description: 'Login from cloud hosting provider',
    riskSignals: 'Automated or threat-controlled infra',
    severity: 'medium-high',
    weight: 9,
    uxVisualization: '"Cloud network" badge; ASN/provider label',
    uxNotes: 'Combine with VPN/Tor visually',
  },
  {
    id: 'uncommon_user_agent',
    name: 'Uncommon User Agent',
    description: 'Rare browser/device fingerprint',
    riskSignals: 'Automation frameworks',
    severity: 'medium',
    weight: 8,
    uxVisualization: 'Rarity label ("<0.01% of users"); baseline comparison',
    uxNotes: 'Analysts love population context',
  },
  {
    id: 'missing_user_agent',
    name: 'Missing User Agent',
    description: 'Browser/device info not sent',
    riskSignals: 'Automation, scripting',
    severity: 'medium-high',
    weight: 7,
    uxVisualization: 'Greyed-out device icon; tooltip',
    uxNotes: 'Powerful when paired with brute force',
  },
  {
    id: 'anonymization_change',
    name: 'Anonymization Change',
    description: 'User started or stopped hiding their network identity mid-activity',
    riskSignals: 'Evasion, session takeover',
    severity: 'medium-high',
    weight: 6,
    uxVisualization: 'Timeline marker: "Network privacy changed"; before/after badges',
    uxNotes: 'Show change, not just "VPN = bad"',
  },
  {
    id: 'brute_force',
    name: 'Brute Force',
    description: 'Many login attempts in short time',
    riskSignals: 'Account takeover attempt',
    severity: 'high',
    weight: 5,
    uxVisualization: 'Login attempts histogram; velocity chart with threshold',
    uxNotes: 'Familiar signal—clarity over novelty',
  },
  {
    id: 'tor_ip_address',
    name: 'Tor IP Address',
    description: 'Traffic originates from Tor network',
    riskSignals: 'Strong anonymization, abuse',
    severity: 'high',
    weight: 4,
    uxVisualization: '"Tor Network" badge; explanation tooltip',
    uxNotes: 'High-risk but low-volume',
  },
  {
    id: 'fast_travel',
    name: 'Fast Travel',
    description: 'User appears to travel impossibly fast',
    riskSignals: 'Stolen credentials',
    severity: 'high',
    weight: 3,
    uxVisualization: 'Map with two points + arc; distance/time label',
    uxNotes: 'Hero visualization; very intuitive',
  },
  {
    id: 'short_timeframe',
    name: 'Short Timeframe',
    description: 'Events occurred within a suspiciously short time window',
    riskSignals: 'Impossible timing, stolen credentials',
    severity: 'high',
    weight: 3,
    uxVisualization: 'Time badge with clock icon',
    uxNotes: 'Companion signal to impossible travel',
  },
  {
    id: 'firehol_ip_address',
    name: 'FireHOL IP Address',
    description: 'IP appears on known threat blocklist',
    riskSignals: 'Known malicious infrastructure',
    severity: 'high',
    weight: 2,
    uxVisualization: '"Known malicious IP" tag; simple attribution tooltip',
    uxNotes: 'Avoid overemphasis of feed names',
  },
  {
    id: 'bogons_ip_address',
    name: 'Bogons IP Address',
    description: 'IP address should not exist on the public internet',
    riskSignals: 'Spoofing, malformed or malicious infra',
    severity: 'high',
    weight: 1,
    uxVisualization: 'Red "Invalid IP" chip; tooltip explanation',
    uxNotes: 'Great for analyst trust',
  },
  {
    id: 'many_ip_changes',
    name: 'Many IP Changes',
    description: 'Account authenticated from many different IPs in a short window',
    riskSignals: 'Credential sharing, proxy rotation, account compromise',
    severity: 'medium-high',
    weight: 5,
    uxVisualization: 'IP rotation count badge; timeline spread',
    uxNotes: 'Primary signal for Credential Sharing detection',
  },
  {
    id: 'many_user_agent_changes',
    name: 'Many User-Agent Changes',
    description: 'Account used many different browser or device fingerprints in a short window',
    riskSignals: 'Credential sharing, multiple users on same account',
    severity: 'medium-high',
    weight: 4,
    uxVisualization: 'UA change count; device type history timeline',
    uxNotes: 'Primary signal for Credential Sharing detection',
  },
];

// SOC Detection Definitions with comprehensive triage workflows
export const socDetectionDefinitions: DetectionDefinition[] = [
  {
    id: 'impossible_travel',
    name: 'Impossible Travel / Anomalous Authentication',
    category: 'Authentication Anomaly',
    baseSeverity: 'high',
    trigger: 'Successful or failed authentication from geographically distant locations within an impossible time window (e.g., Tokyo to New York in 2 hours)',
    whyItMatters: 'Indicates credential theft or account sharing. Threat actors often authenticate from their infrastructure after stealing credentials. Time-distance anomalies are strong signals that the legitimate user could not have physically traveled between locations.',
    triageWorkflow: [
      {
        step: 1,
        title: 'Review authentication timeline',
        description: 'Examine the sequence of authentication events',
        actions: ['Check timestamps of both locations', 'Calculate actual travel time', 'Verify if travel is physically impossible'],
      },
      {
        step: 2,
        title: 'Check authentication outcomes',
        description: 'Determine if authentications succeeded or failed',
        actions: ['Review success/failure status', 'Check MFA completion', 'Identify authentication methods used'],
      },
      {
        step: 3,
        title: 'Analyze IP reputation and network context',
        description: 'Investigate the source IPs involved',
        actions: ['Check IP reputation scores', 'Identify VPN/proxy/datacenter IPs', 'Review ASN and hosting provider'],
      },
      {
        step: 4,
        title: 'Review user device fingerprints',
        description: 'Compare device characteristics',
        actions: ['Check user agent changes', 'Review device types (mobile vs desktop)', 'Identify browser and OS changes'],
      },
      {
        step: 5,
        title: 'Check user activity patterns',
        description: 'Look for behavioral anomalies',
        actions: ['Review typical login locations for this user', 'Check login frequency patterns', 'Identify deviations from baseline behavior'],
      },
      {
        step: 6,
        title: 'Assess user risk and context',
        description: 'Determine user privilege level and impact',
        actions: ['Check if user has admin privileges', 'Review access to sensitive resources', 'Identify business context (travel schedule, VPN usage)'],
      },
      {
        step: 7,
        title: 'Escalate or close',
        description: 'Make triage decision',
        actions: ['Escalate if: successful auth, high privilege, bad IP reputation', 'Suppress if: legitimate travel confirmed, corporate VPN', 'Document decision and rationale'],
      },
    ],
    riskFactors: ['successful_auth', 'mfa_bypassed', 'new_device', 'bad_ip_reputation', 'admin_account', 'off_hours'],
    impactModifiers: {
      baseImpactScore: 8,
      escalationFactors: {
        'successful_auth': 3,
        'mfa_bypassed': 4,
        'new_device': 2,
        'bad_ip_reputation': 3,
        'admin_account': 3,
        'off_hours': 1,
      },
    },
  },
  {
    id: 'mfa_fatigue',
    name: 'MFA Fatigue / MFA Push Abuse',
    category: 'MFA Abuse',
    baseSeverity: 'high',
    trigger: 'Repeated MFA prompts sent to user in a short time window (10+ pushes in 15 minutes), especially if eventually approved',
    whyItMatters: 'Threat actors with stolen passwords spam MFA push notifications hoping the user accidentally approves or gets fatigued and approves to stop the spam. This is a common account takeover technique.',
    triageWorkflow: [
      {
        step: 1,
        title: 'Count MFA prompts',
        description: 'Quantify the frequency of push notifications',
        actions: ['Count total MFA prompts in time window', 'Calculate rate (prompts per minute)', 'Identify if pattern is automated'],
      },
      {
        step: 2,
        title: 'Check final MFA outcome',
        description: 'Determine if user eventually approved',
        actions: ['Check if any push was approved', 'Review which prompt was approved (first vs last)', 'Identify time between prompts and approval'],
      },
      {
        step: 3,
        title: 'Review source IP and location',
        description: 'Investigate where prompts originated',
        actions: ['Check source IP reputation', 'Verify location vs user normal location', 'Identify if VPN/proxy/datacenter'],
      },
      {
        step: 4,
        title: 'Check post-authentication activity',
        description: 'If MFA was approved, review what happened next',
        actions: ['Check for suspicious actions after approval', 'Review data access or exfiltration', 'Identify privilege escalation attempts'],
      },
      {
        step: 5,
        title: 'Contact user',
        description: 'Verify if user initiated these attempts',
        actions: ['Ask user if they were trying to login', 'Confirm if they approved any MFA prompts', 'Document user response'],
      },
      {
        step: 6,
        title: 'Review credential compromise indicators',
        description: 'Look for signs of password theft',
        actions: ['Check for password spray attempts', 'Review other failed logins for this account', 'Check leaked credential databases'],
      },
      {
        step: 7,
        title: 'Escalate or close',
        description: 'Make triage decision',
        actions: ['Escalate if: MFA approved, suspicious post-auth activity, user denies', 'Force password reset if credential compromise suspected', 'Document decision'],
      },
    ],
    riskFactors: ['mfa_approved', 'high_frequency_prompts', 'suspicious_ip', 'post_auth_anomaly', 'user_denies'],
    impactModifiers: {
      baseImpactScore: 8,
      escalationFactors: {
        'mfa_approved': 5,
        'high_frequency_prompts': 2,
        'suspicious_ip': 3,
        'post_auth_anomaly': 4,
        'user_denies': 5,
      },
    },
  },
  {
    id: 'new_device_mfa',
    name: 'New Device / New MFA Factor Registration',
    category: 'MFA Abuse',
    baseSeverity: 'medium-high',
    trigger: 'Enrollment of new authenticator app, phone number, FIDO key, or device for MFA, especially from unusual location or after suspicious authentication activity',
    whyItMatters: 'Threat actors who compromise accounts often register their own MFA device to maintain persistent access even if the user changes their password. This is a key step in account takeover.',
    triageWorkflow: [
      {
        step: 1,
        title: 'Identify what was registered',
        description: 'Determine the type of new MFA factor',
        actions: ['Check if authenticator app, SMS, FIDO key', 'Review device details if available', 'Identify registration timestamp'],
      },
      {
        step: 2,
        title: 'Review registration context',
        description: 'Investigate where and when registration occurred',
        actions: ['Check source IP and location', 'Review user agent and device', 'Compare to user normal locations'],
      },
      {
        step: 3,
        title: 'Check preceding authentication activity',
        description: 'Look for suspicious logins before registration',
        actions: ['Review last 24h of auth events', 'Check for impossible travel', 'Identify password resets or MFA changes'],
      },
      {
        step: 4,
        title: 'Verify if previous MFA factors were removed',
        description: 'Check if threat actor removed legitimate factors',
        actions: ['Review MFA factor deletion events', 'Check if user\'s original device was deregistered', 'Identify timeline of changes'],
      },
      {
        step: 5,
        title: 'Contact user',
        description: 'Verify user initiated the registration',
        actions: ['Ask user if they added new MFA device', 'Confirm they still have access to their account', 'Document user response'],
      },
      {
        step: 6,
        title: 'Check post-registration activity',
        description: 'Review account activity after MFA change',
        actions: ['Check for data access or downloads', 'Review privilege escalation attempts', 'Identify account setting changes'],
      },
      {
        step: 7,
        title: 'Escalate or close',
        description: 'Make triage decision',
        actions: ['Escalate if: user denies registration, suspicious IP, previous factors removed', 'Remove unauthorized MFA device', 'Force password reset if compromised'],
      },
    ],
    riskFactors: ['previous_factors_removed', 'suspicious_ip', 'recent_password_reset', 'user_denies', 'post_registration_anomaly'],
    impactModifiers: {
      baseImpactScore: 7,
      escalationFactors: {
        'previous_factors_removed': 4,
        'suspicious_ip': 3,
        'recent_password_reset': 2,
        'user_denies': 5,
        'post_registration_anomaly': 3,
      },
    },
  },
  {
    id: 'privilege_escalation',
    name: 'Privilege Escalation / Role Assignment',
    category: 'Privilege Abuse',
    baseSeverity: 'high',
    trigger: 'User added to privileged role (Global Admin, Security Admin, etc.), especially if the granting admin or target user shows other suspicious indicators',
    whyItMatters: 'Privilege escalation is a key objective in many attacks. Threat actors compromise lower-privilege accounts then escalate to admin roles to gain full control of the environment.',
    triageWorkflow: [
      {
        step: 1,
        title: 'Identify the role granted',
        description: 'Determine level of privilege granted',
        actions: ['Check if Global Admin, Security Admin, etc.', 'Review permissions associated with role', 'Identify scope of access'],
      },
      {
        step: 2,
        title: 'Review who granted the role',
        description: 'Investigate the admin who made the change',
        actions: ['Check admin account for compromise indicators', 'Review admin recent authentication history', 'Verify admin has authority to grant this role'],
      },
      {
        step: 3,
        title: 'Check target user context',
        description: 'Investigate the user receiving privileges',
        actions: ['Review user job role and justification', 'Check if new employee or contractor', 'Identify user recent activity patterns'],
      },
      {
        step: 4,
        title: 'Look for compromise indicators',
        description: 'Check both admin and target for suspicious activity',
        actions: ['Review recent impossible travel events', 'Check for MFA fatigue attacks', 'Identify unusual authentication patterns'],
      },
      {
        step: 5,
        title: 'Verify change request ticket',
        description: 'Confirm this was authorized change',
        actions: ['Check for IT ticket or approval workflow', 'Contact requesting manager', 'Review change management logs'],
      },
      {
        step: 6,
        title: 'Check post-escalation activity',
        description: 'Review what target user did after getting role',
        actions: ['Check for mass data access', 'Review configuration changes', 'Identify creation of new accounts'],
      },
      {
        step: 7,
        title: 'Escalate or close',
        description: 'Make triage decision',
        actions: ['Escalate if: no ticket, suspicious activity, unauthorized grant', 'Revoke role if unauthorized', 'Force password reset for compromised accounts'],
      },
    ],
    riskFactors: ['no_change_ticket', 'admin_compromised', 'off_hours', 'suspicious_post_activity', 'external_user'],
    impactModifiers: {
      baseImpactScore: 9,
      escalationFactors: {
        'no_change_ticket': 3,
        'admin_compromised': 5,
        'off_hours': 2,
        'suspicious_post_activity': 4,
        'external_user': 3,
      },
    },
  },
  {
    id: 'token_abuse',
    name: 'Abnormal Token Usage / Session Anomalies',
    category: 'Token Abuse',
    baseSeverity: 'medium-high',
    trigger: 'OAuth or session token used from new IP, ASN, or device fingerprint that differs from where it was issued',
    whyItMatters: 'Stolen tokens allow attackers to bypass MFA and password protections. Token theft via malware, phishing, or network interception is increasingly common.',
    triageWorkflow: [
      {
        step: 1,
        title: 'Review token issuance context',
        description: 'Check where token was originally created',
        actions: ['Identify token issuance IP and location', 'Review device used during issuance', 'Check MFA status at issuance time'],
      },
      {
        step: 2,
        title: 'Compare to current usage context',
        description: 'Identify differences in usage',
        actions: ['Check current IP and location', 'Compare device fingerprints', 'Calculate distance between locations'],
      },
      {
        step: 3,
        title: 'Check token age and lifetime',
        description: 'Review how long token has been active',
        actions: ['Check token creation timestamp', 'Identify expected expiration', 'Review if token lifetime is abnormal'],
      },
      {
        step: 4,
        title: 'Review API calls made with token',
        description: 'Investigate what resources were accessed',
        actions: ['Check API endpoints accessed', 'Review data queries or downloads', 'Identify administrative actions'],
      },
      {
        step: 5,
        title: 'Look for token theft indicators',
        description: 'Check for compromise vectors',
        actions: ['Review recent phishing attempts', 'Check for malware on user device', 'Identify network interception risks'],
      },
      {
        step: 6,
        title: 'Contact user',
        description: 'Verify user activity',
        actions: ['Ask if user is traveling', 'Confirm user is actively using the service', 'Document user response'],
      },
      {
        step: 7,
        title: 'Escalate or close',
        description: 'Make triage decision',
        actions: ['Escalate if: sensitive data accessed, user denies, large location delta', 'Revoke token if stolen', 'Force re-authentication'],
      },
    ],
    riskFactors: ['large_location_delta', 'sensitive_data_access', 'device_fingerprint_mismatch', 'user_denies', 'long_lived_token'],
    impactModifiers: {
      baseImpactScore: 7,
      escalationFactors: {
        'large_location_delta': 3,
        'sensitive_data_access': 4,
        'device_fingerprint_mismatch': 2,
        'user_denies': 4,
        'long_lived_token': 2,
      },
    },
  },
  {
    id: 'service_account_abuse',
    name: 'Service Account / API Abuse',
    category: 'API Abuse',
    baseSeverity: 'medium',
    trigger: 'Service account (bot, API key, service principal) used interactively or from unexpected location/network',
    whyItMatters: 'Service accounts often have elevated privileges and no MFA. Interactive use suggests credential theft. Threat actors target service account credentials to gain persistent access.',
    triageWorkflow: [
      {
        step: 1,
        title: 'Identify service account type',
        description: 'Determine account classification',
        actions: ['Check if bot, API key, service principal', 'Review account naming convention', 'Identify expected usage pattern'],
      },
      {
        step: 2,
        title: 'Review authentication method',
        description: 'Check how account authenticated',
        actions: ['Identify if interactive login vs API call', 'Check authentication protocol used', 'Review if method matches expected use'],
      },
      {
        step: 3,
        title: 'Check source IP and location',
        description: 'Verify if location is expected',
        actions: ['Compare to known service locations', 'Check if datacenter vs residential IP', 'Identify if VPN/proxy used'],
      },
      {
        step: 4,
        title: 'Review actions taken',
        description: 'Investigate what account did',
        actions: ['Check API calls or commands executed', 'Review data accessed or modified', 'Identify administrative actions'],
      },
      {
        step: 5,
        title: 'Check service account permissions',
        description: 'Assess potential impact',
        actions: ['Review role assignments', 'Identify sensitive resources accessible', 'Check scope of privileges'],
      },
      {
        step: 6,
        title: 'Contact service owner',
        description: 'Verify with team responsible for service',
        actions: ['Identify service owner from CMDB', 'Confirm recent changes or deployments', 'Document owner response'],
      },
      {
        step: 7,
        title: 'Escalate or close',
        description: 'Make triage decision',
        actions: ['Escalate if: interactive use, unexpected location, suspicious actions', 'Rotate credentials if compromised', 'Document decision'],
      },
    ],
    riskFactors: ['interactive_use', 'unexpected_location', 'elevated_privileges', 'no_service_owner', 'suspicious_actions'],
    impactModifiers: {
      baseImpactScore: 6,
      escalationFactors: {
        'interactive_use': 3,
        'unexpected_location': 2,
        'elevated_privileges': 3,
        'no_service_owner': 2,
        'suspicious_actions': 4,
      },
    },
  },
  {
    id: 'directory_recon',
    name: 'Directory Reconnaissance',
    category: 'Reconnaissance',
    baseSeverity: 'medium',
    trigger: 'Excessive LDAP/directory queries (e.g., 500+ user lookups in 10 minutes), enumeration of groups, or privilege scanning',
    whyItMatters: 'Threat actors perform reconnaissance to map the environment, identify high-value targets, and find accounts with admin privileges. This typically precedes targeted attacks.',
    triageWorkflow: [
      {
        step: 1,
        title: 'Quantify reconnaissance activity',
        description: 'Measure scope of enumeration',
        actions: ['Count total queries in time window', 'Identify types of objects queried', 'Calculate rate of queries'],
      },
      {
        step: 2,
        title: 'Review query patterns',
        description: 'Identify what was being searched',
        actions: ['Check if user, group, or privilege queries', 'Review query filters used', 'Identify if systematic enumeration'],
      },
      {
        step: 3,
        title: 'Check source account',
        description: 'Investigate who performed recon',
        actions: ['Review account type and permissions', 'Check recent authentication history', 'Identify compromise indicators'],
      },
      {
        step: 4,
        title: 'Review IP and device context',
        description: 'Check where queries originated',
        actions: ['Identify source IP and location', 'Check device and user agent', 'Compare to normal account behavior'],
      },
      {
        step: 5,
        title: 'Look for related suspicious activity',
        description: 'Check for other attack indicators',
        actions: ['Review recent privilege escalations', 'Check for lateral movement attempts', 'Identify targeted accounts'],
      },
      {
        step: 6,
        title: 'Verify legitimate use case',
        description: 'Check for authorized reasons',
        actions: ['Contact account owner', 'Check for HR processes (onboarding)', 'Review IT tool integrations'],
      },
      {
        step: 7,
        title: 'Escalate or close',
        description: 'Make triage decision',
        actions: ['Escalate if: account compromised, followed by attacks, no legitimate use', 'Monitor for follow-on activity', 'Document decision'],
      },
    ],
    riskFactors: ['high_volume', 'privilege_focused', 'compromised_account', 'followed_by_attacks', 'off_hours'],
    impactModifiers: {
      baseImpactScore: 5,
      escalationFactors: {
        'high_volume': 2,
        'privilege_focused': 3,
        'compromised_account': 4,
        'followed_by_attacks': 5,
        'off_hours': 1,
      },
    },
  },
  {
    id: 'password_spray',
    name: 'Password Spray / Brute Force',
    category: 'Credential Abuse',
    baseSeverity: 'high',
    trigger: 'Multiple failed login attempts across many user accounts from same source (password spray) or many attempts against single account (brute force)',
    whyItMatters: 'Password attacks are a primary method of initial access. Successful sprays lead to account compromise. High volume indicates automated attack tools.',
    triageWorkflow: [
      {
        step: 1,
        title: 'Identify attack pattern',
        description: 'Determine if spray or brute force',
        actions: ['Count failed attempts per user', 'Count total users targeted', 'Calculate attempt rate'],
      },
      {
        step: 2,
        title: 'Check for successful logins',
        description: 'Identify if any attempts succeeded',
        actions: ['Review for successful auths from same IP', 'Check MFA completion status', 'Identify compromised accounts'],
      },
      {
        step: 3,
        title: 'Review source IP and infrastructure',
        description: 'Investigate threat infrastructure',
        actions: ['Check IP reputation', 'Identify if datacenter, VPN, Tor', 'Review ASN and hosting provider'],
      },
      {
        step: 4,
        title: 'Check password patterns',
        description: 'Look for password intelligence',
        actions: ['Review if common passwords used', 'Check for seasonal patterns (Winter2024!)', 'Identify if targeted or opportunistic'],
      },
      {
        step: 5,
        title: 'Assess scope and impact',
        description: 'Determine attack breadth',
        actions: ['Count total accounts targeted', 'Identify if targeting specific departments', 'Check for high-value targets'],
      },
      {
        step: 6,
        title: 'Review defensive controls',
        description: 'Check if protections engaged',
        actions: ['Verify account lockouts triggered', 'Check if IP was blocked', 'Review MFA enforcement'],
      },
      {
        step: 7,
        title: 'Escalate or close',
        description: 'Make triage decision',
        actions: ['Escalate if: successful logins, high volume, ongoing', 'Block source IP', 'Force password reset for compromised accounts', 'Notify affected users'],
      },
    ],
    riskFactors: ['successful_logins', 'high_volume', 'targeted_spray', 'ongoing_attack', 'bad_ip_reputation'],
    impactModifiers: {
      baseImpactScore: 7,
      escalationFactors: {
        'successful_logins': 5,
        'high_volume': 2,
        'targeted_spray': 3,
        'ongoing_attack': 3,
        'bad_ip_reputation': 2,
      },
    },
  },
];

// Mapping from EventTypes to SOC Detection IDs
export const eventTypeToDetectionMap: Record<EventType, string> = {
  'authentication': 'impossible_travel',
};

// Helper to get SOC detection definition by ID
export const getSocDetectionById = (id: string): DetectionDefinition | undefined => {
  return socDetectionDefinitions.find(d => d.id === id);
};

// Sample data pools (Japanese names majority, with international mix)
const firstNames = [
  // Japanese names (majority)
  'Yuki', 'Hiroshi', 'Sakura', 'Takeshi', 'Kenji', 'Yuto', 'Haruto', 'Sota', 'Ren', 'Kaito',
  'Hina', 'Aoi', 'Mei', 'Mio', 'Rin', 'Yuna', 'Saki', 'Nana', 'Kana', 'Emi',
  'Daiki', 'Shota', 'Kenta', 'Riku', 'Yuma', 'Hayato', 'Ryota', 'Naoki', 'Ryusei', 'Haruki',
  'Akiko', 'Yoko', 'Noriko', 'Michiko', 'Tomoko', 'Kumiko', 'Keiko', 'Mariko', 'Ayumi', 'Megumi',
  // International names
  'Ethan', 'Sophie', 'Liam', 'Chloe', 'Wei', 'Chen', 'Min', 'Ji-Yeon',
];

const lastNames = [
  // Japanese surnames (majority)
  'Kuroda', 'Nishimura', 'Fujiwara', 'Mizushima', 'Harada', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato',
  'Yoshida', 'Yamada', 'Sasaki', 'Yamaguchi', 'Matsumoto', 'Inoue', 'Kimura', 'Hayashi', 'Shimizu', 'Yamazaki',
  'Mori', 'Abe', 'Ikeda', 'Hashimoto', 'Ishikawa', 'Ogawa', 'Maeda', 'Fujita', 'Okada', 'Goto',
  // International surnames
  'Lee', 'Kim', 'Park', 'Chen', 'Wang', 'Nguyen', 'Andersen',
];

const servicePlans = ['ahamo', 'eximo', 'irumo', 'Docomo Unlimited', 'Docomo Light', 'Business Premium', 'Family Share', 'd払い+', 'Docomo Hikari', 'Basic Plan'];

const countries = [
  // Japan weighted heavily (Docomo is Japanese telecom)
  { name: 'Japan', code: 'JP', cities: ['Tokyo', 'Osaka', 'Kyoto', 'Yokohama', 'Nagoya', 'Sapporo', 'Fukuoka', 'Kobe', 'Sendai', 'Hiroshima'], weight: 70 },
  // Other countries (for travel/anomaly detection scenarios)
  { name: 'United States', code: 'US', cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'San Francisco'], weight: 5 },
  { name: 'China', code: 'CN', cities: ['Beijing', 'Shanghai', 'Shenzhen', 'Guangzhou'], weight: 5 },
  { name: 'South Korea', code: 'KR', cities: ['Seoul', 'Busan', 'Incheon'], weight: 4 },
  { name: 'Taiwan', code: 'TW', cities: ['Taipei', 'Kaohsiung'], weight: 3 },
  { name: 'Thailand', code: 'TH', cities: ['Bangkok', 'Chiang Mai', 'Phuket'], weight: 3 },
  { name: 'Russia', code: 'RU', cities: ['Moscow', 'Saint Petersburg', 'Vladivostok'], weight: 2 },
  { name: 'Germany', code: 'DE', cities: ['Berlin', 'Munich', 'Frankfurt'], weight: 2 },
  { name: 'United Kingdom', code: 'GB', cities: ['London', 'Manchester'], weight: 2 },
  { name: 'Singapore', code: 'SG', cities: ['Singapore'], weight: 2 },
  { name: 'Australia', code: 'AU', cities: ['Sydney', 'Melbourne'], weight: 1 },
  { name: 'Netherlands', code: 'NL', cities: ['Amsterdam'], weight: 1 },
  { name: 'Ukraine', code: 'UA', cities: ['Kyiv', 'Kharkiv', 'Odessa'], weight: 1 },
  { name: 'Nigeria', code: 'NG', cities: ['Lagos', 'Abuja', 'Kano'], weight: 1 },
  { name: 'Canada', code: 'CA', cities: ['Ottawa', 'Toronto', 'Vancouver', 'Montreal'], weight: 1 },
];

const asnProviders = [
  { asn: 'AS7922', org: 'Comcast' },
  { asn: 'AS20001', org: 'Charter Communications' },
  { asn: 'AS7018', org: 'AT&T' },
  { asn: 'AS701', org: 'Verizon' },
  { asn: 'AS15169', org: 'Google Cloud' },
  { asn: 'AS16509', org: 'Amazon AWS' },
  { asn: 'AS14618', org: 'Amazon Data Services' },
  { asn: 'AS8075', org: 'Microsoft Azure' },
  { asn: 'AS13335', org: 'Cloudflare' },
  { asn: 'AS36692', org: 'OpenDNS' },
  { asn: 'AS9009', org: 'M247 (VPN Provider)' },
  { asn: 'AS60068', org: 'Datacamp (Datacenter)' },
  { asn: 'AS51167', org: 'Contabo (Datacenter)' },
  { asn: 'AS24940', org: 'Hetzner (Datacenter)' },
  { asn: 'AS14061', org: 'DigitalOcean' },
  { asn: 'AS855', org: 'Bell Canada' },
  { asn: 'AS577', org: 'Rogers Communications' },
  { asn: 'AS5645', org: 'Telus Communications' },
];

const browsers = ['Chrome 120', 'Chrome 119', 'Firefox 121', 'Safari 17', 'Edge 120', 'Opera 106'];
const devices = ['Windows 11', 'Windows 10', 'macOS Sonoma', 'macOS Ventura', 'iPhone 15', 'iPhone 14', 'Android 14', 'Linux'];

// Seeded random generator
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
    return array[this.nextInt(0, array.length - 1)];
  }
}

// Realistic public IP first-octets by country code (based on actual RIR allocations)
const countryFirstOctets: Record<string, number[]> = {
  JP: [1, 14, 27, 60, 126, 210],   // SoftBank, DoCoMo, KDDI, NTT
  US: [8, 23, 24, 67, 98],          // AT&T, Akamai, Comcast
  CN: [14, 27, 58, 61, 111, 123],   // China Telecom, Alibaba Cloud, China Mobile
  KR: [1, 14, 27, 59, 110],         // SK Telecom, KT, SK Broadband
  TW: [1, 27, 61, 210],             // Chunghwa Telecom, TWC
  TH: [1, 27, 58, 101, 171],        // True Move, TOT, CAT Telecom
  RU: [5, 31, 77, 87, 95],          // Rostelekom, Beeline, MTS
  DE: [5, 80, 85, 87, 93],          // Deutsche Telekom, Vodafone DE, Telefonica DE
  GB: [5, 31, 86, 90, 212],         // BT, Sky, Virgin
  SG: [27, 101, 116, 203],          // Singtel, StarHub
  AU: [1, 27, 58, 101, 203],        // Telstra, TPG, Aussie Broadband
  NL: [5, 31, 77, 94],              // XS4ALL, KPN, Ziggo
  UA: [5, 31, 77, 95],              // Kyivstar, Lifecell, Vodafone UA
  NG: [41, 102, 105, 154],          // MTN Nigeria, Airtel
  CA: [24, 70, 142, 174],           // Rogers, Bell, Shaw
};

// Generate IP address — country-aware for realistic mock data
function generateIP(rng: SeededRandom, countryCode?: string, isPrivate: boolean = false): string {
  if (isPrivate) {
    return `10.${rng.nextInt(0, 255)}.${rng.nextInt(0, 255)}.${rng.nextInt(1, 254)}`;
  }
  const octets = countryCode ? (countryFirstOctets[countryCode] ?? [8, 23, 45, 77, 85, 101]) : [8, 23, 45, 77, 85, 101];
  const first = rng.pick(octets);
  return `${first}.${rng.nextInt(0, 255)}.${rng.nextInt(0, 255)}.${rng.nextInt(1, 254)}`;
}

// Generate timestamp within last N days
function generateTimestamp(rng: SeededRandom, maxDaysAgo: number = 7): { timestamp: string; timeAgo: string } {
  const now = new Date();
  const hoursAgo = rng.next() * rng.next() * maxDaysAgo * 24; // Skewed toward recent
  const date = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
  
  let timeAgo: string;
  if (hoursAgo < 1) {
    const mins = Math.max(1, Math.floor(hoursAgo * 60));
    timeAgo = `${mins}m ago`;
  } else if (hoursAgo < 24) {
    timeAgo = `${Math.floor(hoursAgo)}h ago`;
  } else {
    timeAgo = `${Math.floor(hoursAgo / 24)}d ago`;
  }
  
  return { timestamp: date.toISOString(), timeAgo };
}

// Get weighted detection
function getWeightedDetection(rng: SeededRandom): typeof allDetections[0] {
  const totalWeight = allDetections.reduce((sum, d) => sum + d.weight, 0);
  let random = rng.next() * totalWeight;
  for (const detection of allDetections) {
    random -= detection.weight;
    if (random <= 0) return detection;
  }
  return allDetections[0];
}

// Calculate risk severity from detections (balanced distribution)
function calculateSeverity(detections: TriggeredDetection[]): { severity: RiskSeverity; riskScore: number } {
  const severityScores = { 'high': 20, 'medium-high': 12, 'medium': 8, 'low-medium': 4, 'low': 2 };
  
  let score = 0;
  let highCount = 0;
  let mediumHighCount = 0;
  
  for (const d of detections) {
    score += severityScores[d.severity];
    if (d.severity === 'high') highCount++;
    if (d.severity === 'medium-high') mediumHighCount++;
  }
  
  // Smaller bonus for multiple detections
  score += (detections.length - 1) * 3;
  
  // Cap at 100
  score = Math.min(100, score);
  
  let severity: RiskSeverity;
  // Relaxed thresholds to ensure Low severity events exist
  if (highCount >= 2 && detections.length >= 3) {
    severity = 'Critical';
  } else if (highCount >= 2 || (highCount >= 1 && mediumHighCount >= 2)) {
    severity = 'High';
  } else if (highCount >= 1 || mediumHighCount >= 2 || score >= 40) {
    severity = 'Medium';
  } else if (mediumHighCount >= 1 || score >= 20) {
    severity = 'Medium';
  } else {
    // Low: single low/medium detections, no high/medium-high
    severity = 'Low';
  }
  
  return { severity, riskScore: score };
}

// Generate events
export function generateEvents(count: number = 5000, seed: number = 42): RankedEvent[] {
  const rng = new SeededRandom(seed);
  const events: RankedEvent[] = [];
  
  const emailDomains = ['gmail.com', 'yahoo.co.jp', 'outlook.com', 'icloud.com', 'hotmail.com', 'yahoo.com', 'proton.me'];

  // Pre-generate a pool of accounts (fewer than events - accounts can have multiple events)
  const accountPool: AssociatedAccount[] = [];
  const usedUsernames = new Set<string>();
  
  for (let i = 0; i < Math.min(count / 3, 1500); i++) {
    let username: string;
    let attempts = 0;
    do {
      const firstName = rng.pick(firstNames);
      const lastName = rng.pick(lastNames);
      username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${attempts > 0 ? rng.nextInt(1, 99) : ''}`;
      attempts++;
    } while (usedUsernames.has(username) && attempts < 50);
    usedUsernames.add(username);
    
    accountPool.push({
      id: `ACC-${String(i + 1).padStart(5, '0')}`,
      username,
      email: `${username}@${rng.pick(emailDomains)}`,
      servicePlan: rng.pick(servicePlans),
    });
  }
  
  // Generate events
  for (let i = 0; i < count; i++) {
    const eventType: EventType = 'authentication';
    
    // Pick account
    const account = rng.pick(accountPool);
    
    // Generate context (weighted country selection - Japan heavily favored)
    const totalCountryWeight = countries.reduce((sum, c) => sum + c.weight, 0);
    let countryRandom = rng.next() * totalCountryWeight;
    let country = countries[0];
    for (const c of countries) {
      countryRandom -= c.weight;
      if (countryRandom <= 0) {
        country = c;
        break;
      }
    }
    const asnProvider = rng.pick(asnProviders);
    const isDataCenter = asnProvider.org.includes('AWS') || asnProvider.org.includes('Azure') || asnProvider.org.includes('Google') || asnProvider.org.includes('Datacenter') || asnProvider.org.includes('DigitalOcean');
    const isVpn = asnProvider.org.includes('VPN') || rng.next() < 0.1;
    const isTor = rng.next() < 0.03;
    
    const authOutcome: 'Success' | 'Failure' = rng.next() < 0.85 ? 'Success' : 'Failure';

    const context: EventContext = {
      ipAddress: generateIP(rng, country.code),
      asn: asnProvider.asn,
      asnOrg: asnProvider.org,
      country: country.name,
      countryCode: country.code,
      city: rng.pick(country.cities),
      device: rng.pick(devices),
      browser: rng.pick(browsers),
      userAgent: `Mozilla/5.0 (${rng.pick(devices)}) AppleWebKit/537.36 Chrome/${rng.nextInt(118, 121)}.0.0.0`,
      isVpn,
      isTor,
      isDataCenter,
      isProxy: isVpn || isTor,
      authOutcome,
    };

    // Generate timestamp (needed for metadata)
    const { timestamp, timeAgo } = generateTimestamp(rng, 30);

    // Generate detections (1-5 per event)
    const detections: TriggeredDetection[] = [];
    const usedDetections = new Set<string>();
    
    // Force 15% of events to have only low-severity detections
    const forceLowSeverity = rng.next() < 0.15;
    const lowSeverityDetections = allDetections.filter(d => 
      d.severity === 'low' || d.severity === 'low-medium' || d.severity === 'medium'
    );
    
    const numDetections = forceLowSeverity ? rng.nextInt(1, 2) : rng.nextInt(1, 5);
    
    // Bias detections based on context
    for (let j = 0; j < numDetections; j++) {
      let detection;
      let detAttempts = 0;
      
      // For forced low severity events, only pick from low severity detections
      if (forceLowSeverity) {
        do {
          detection = rng.pick(lowSeverityDetections);
          detAttempts++;
        } while (usedDetections.has(detection.id) && detAttempts < 15);
      } else if (j === 0) {
        // Context-aware detection selection
        if (isTor && rng.next() < 0.9) {
          detection = allDetections.find(d => d.id === 'tor_ip_address')!;
        } else if (isDataCenter && rng.next() < 0.7) {
          detection = allDetections.find(d => d.id === 'data_center_ip_address')!;
        } else if (isVpn && rng.next() < 0.8) {
          detection = allDetections.find(d => d.id === 'vpn_ip_address')!;
        } else {
          detection = getWeightedDetection(rng);
        }
      } else {
        do {
          detection = getWeightedDetection(rng);
          detAttempts++;
        } while (usedDetections.has(detection.id) && detAttempts < 15);
      }
      
      if (!usedDetections.has(detection.id)) {
        usedDetections.add(detection.id);

        // Build detection object with optional location context
        const triggeredDetection: TriggeredDetection = {
          id: detection.id,
          name: detection.name,
          severity: detection.severity,
        };

        // Generate metadata based on signal type
        const currentTime = new Date(timestamp);
        const previousTime = new Date(currentTime.getTime() - rng.nextInt(1, 24) * 60 * 60 * 1000);

        switch (detection.id) {
          case 'fast_travel': {
            // Pick a different country for previous location
            let prevCountry;
            do {
              const totalWeight = countries.reduce((sum, c) => sum + c.weight, 0);
              let r = rng.next() * totalWeight;
              for (const c of countries) {
                r -= c.weight;
                if (r <= 0) {
                  prevCountry = c;
                  break;
                }
              }
            } while (prevCountry?.code === country.code);

            if (prevCountry) {
              const prevCity = rng.pick(prevCountry.cities);
              const currCity = context.city || rng.pick(country.cities);

              // Calculate approximate distance
              const distanceEstimates: Record<string, Record<string, number>> = {
                'JP': { 'US': 10800, 'CN': 2100, 'KR': 1200, 'TW': 2100, 'TH': 4600, 'RU': 7500, 'DE': 9300, 'GB': 9500, 'SG': 5300, 'AU': 7800 },
                'US': { 'JP': 10800, 'CN': 11500, 'KR': 10500, 'RU': 8500, 'DE': 7500, 'GB': 6800, 'AU': 15000 },
              };

              const distKm = distanceEstimates[country.code]?.[prevCountry.code]
                || distanceEstimates[prevCountry.code]?.[country.code]
                || rng.nextInt(2000, 12000);

              const minPlaneHours = distKm / 900;
              const travelHours = Math.round((rng.next() * 0.3 + 0.1) * minPlaneHours * 10) / 10;

              const rawDistanceMiles = Math.round(distKm * 0.621371);
              const adjustedDistanceMiles = Math.round(rawDistanceMiles * (0.95 + rng.next() * 0.1));
              const speedMph = Math.round(adjustedDistanceMiles / travelHours);

              // Geocoordinates (approximations for cities)
              const cityCoords: Record<string, { lat: number; lng: number }> = {
                'Tokyo': { lat: 35.6762, lng: 139.6503 },
                'New York': { lat: 40.7128, lng: -74.0060 },
                'London': { lat: 51.5074, lng: -0.1278 },
                'Beijing': { lat: 39.9042, lng: 116.4074 },
                'Moscow': { lat: 55.7558, lng: 37.6173 },
                'Seoul': { lat: 37.5665, lng: 126.9780 },
              };

              const prevCoords = cityCoords[prevCity] || { lat: rng.nextInt(-90, 90), lng: rng.nextInt(-180, 180) };
              const currCoords = cityCoords[currCity] || { lat: rng.nextInt(-90, 90), lng: rng.nextInt(-180, 180) };

              triggeredDetection.metadata = {
                signalId: 'fast_travel',
                data: {
                  start_location: {
                    latitude: prevCoords.lat,
                    longitude: prevCoords.lng,
                    accuracy_radius_km: rng.nextInt(5, 50),
                  },
                  end_location: {
                    latitude: currCoords.lat,
                    longitude: currCoords.lng,
                    accuracy_radius_km: rng.nextInt(5, 50),
                  },
                  raw_distance_miles: rawDistanceMiles,
                  adjusted_distance_miles: adjustedDistanceMiles,
                  time_hours: travelHours,
                  speed_mph: speedMph,
                  previous_timestamp: previousTime.toISOString(),
                  current_timestamp: currentTime.toISOString(),
                },
              };

              // Legacy fields for backwards compatibility
              triggeredDetection.previousLocation = {
                country: prevCountry.name,
                city: prevCity,
                countryCode: prevCountry.code,
              };
              triggeredDetection.distanceKm = distKm;
              triggeredDetection.travelTimeHours = travelHours;
            }
            break;
          }

          case 'brute_force': {
            const failureTime = new Date(currentTime.getTime() - rng.nextInt(5, 30) * 60 * 1000);
            triggeredDetection.metadata = {
              signalId: 'brute_force',
              data: {
                lag_10_failure_timestamp: failureTime.toISOString(),
              },
            };
            break;
          }

          case 'anonymization_change': {
            const previousIsAnonymized = rng.next() > 0.5;
            const currentIsAnonymized = !previousIsAnonymized;
            const isProxy = rng.next() > 0.5;
            const isTor = !isProxy && rng.next() > 0.5;
            const isVpn = !isProxy && !isTor;

            triggeredDetection.metadata = {
              signalId: 'anonymization_change',
              data: {
                previous_is_anonymized: previousIsAnonymized,
                current_is_anonymized: currentIsAnonymized,
                previous_timestamp: previousTime.toISOString(),
                current_timestamp: currentTime.toISOString(),
                anonymization_is_proxy: isProxy,
                anonymization_is_tor: isTor,
                anonymization_is_vpn: isVpn,
              },
            };
            break;
          }

          case 'country_change': {
            let prevCountry;
            do {
              prevCountry = rng.pick(countries);
            } while (prevCountry.code === country.code);

            triggeredDetection.metadata = {
              signalId: 'country_change',
              data: {
                previous_country: prevCountry.name,
                current_country: country.name,
                previous_timestamp: previousTime.toISOString(),
                current_timestamp: currentTime.toISOString(),
              },
            };

            // Legacy field
            triggeredDetection.previousLocation = {
              country: prevCountry.name,
              city: rng.pick(prevCountry.cities),
              countryCode: prevCountry.code,
            };
            break;
          }

          case 'multiple_ips': {
            const ipCount = rng.nextInt(5, 25);
            const ipList = Array.from({ length: ipCount }, () => generateIP(rng));
            const windowStart = new Date(currentTime.getTime() - 24 * 60 * 60 * 1000);

            triggeredDetection.metadata = {
              signalId: 'multiple_ips',
              data: {
                distinct_ips_last_24h: ipCount,
                ip_list: ipList,
                window_start: windowStart.toISOString(),
                window_end: currentTime.toISOString(),
              },
            };
            break;
          }

          case 'new_ip_address': {
            triggeredDetection.metadata = {
              signalId: 'new_ip_address',
              data: {
                new_ip_address: context.ipAddress,
                first_usage_timestamp: currentTime.toISOString(),
              },
            };
            break;
          }

          case 'new_user_agent': {
            triggeredDetection.metadata = {
              signalId: 'new_user_agent',
              data: {
                new_user_agent: context.userAgent || 'Unknown',
                first_usage_timestamp: currentTime.toISOString(),
              },
            };
            break;
          }

          case 'new_asn': {
            triggeredDetection.metadata = {
              signalId: 'new_asn',
              data: {
                new_asn_id: context.asn,
                new_asn_name: context.asnOrg,
                ip_address: context.ipAddress,
                first_usage_timestamp: currentTime.toISOString(),
              },
            };
            break;
          }

          case 'data_center_ip_address': {
            triggeredDetection.metadata = {
              signalId: 'data_center_ip_address',
              data: {
                proxy_matches: `${context.ipAddress} (${context.asn} - ${context.asnOrg})`,
              },
            };
            break;
          }

          case 'tor_ip_address': {
            triggeredDetection.metadata = {
              signalId: 'tor_ip_address',
              data: {
                blocklist_matches: `${context.ipAddress} (Tor Exit Node: tor-exit-${rng.nextInt(1, 999)})`,
              },
            };
            break;
          }

          case 'vpn_ip_address': {
            const vpnProviders = ['NordVPN', 'ExpressVPN', 'ProtonVPN', 'Surfshark', 'Private Internet Access', 'CyberGhost'];
            triggeredDetection.metadata = {
              signalId: 'vpn_ip_address',
              data: {
                proxy_matches: `${context.ipAddress} (VPN Provider: ${rng.pick(vpnProviders)})`,
              },
            };
            break;
          }

          case 'firehol_ip_address': {
            const threatCategories = ['Malware C2', 'Botnet', 'Scanner', 'Brute Force', 'Spam Source', 'Phishing'];
            const blocklistName = 'FireHOL Level ' + rng.nextInt(1, 4);
            const threatCategory = rng.pick(threatCategories);
            triggeredDetection.metadata = {
              signalId: 'firehol_ip_address',
              data: {
                blocklist_matches: `${context.ipAddress} (${blocklistName}, Category: ${threatCategory})`,
              },
            };
            break;
          }

          case 'bogons_ip_address': {
            const ipRange = `${context.ipAddress.split('.').slice(0, 2).join('.')}.0.0/16`;
            triggeredDetection.metadata = {
              signalId: 'bogons_ip_address',
              data: {
                blocklist_matches: `${context.ipAddress} (Bogon Range: ${ipRange})`,
              },
            };
            break;
          }

          case 'many_ip_changes': {
            const changeTimestamp = new Date(currentTime.getTime() - rng.nextInt(30, 60) * 60 * 1000);
            triggeredDetection.metadata = {
              signalId: 'many_ip_changes',
              data: {
                lag_15_ip_change_timestamp: changeTimestamp.toISOString(),
              },
            };
            break;
          }

          case 'many_user_agent_changes': {
            const changeTimestamp = new Date(currentTime.getTime() - rng.nextInt(30, 60) * 60 * 1000);
            triggeredDetection.metadata = {
              signalId: 'many_user_agent_changes',
              data: {
                lag_15_ua_change_timestamp: changeTimestamp.toISOString(),
              },
            };
            break;
          }

          case 'missing_user_agent': {
            triggeredDetection.metadata = {
              signalId: 'missing_user_agent',
              data: {
                has_user_agent: false,
              },
            };
            break;
          }

          case 'uncommon_user_agent': {
            triggeredDetection.metadata = {
              signalId: 'uncommon_user_agent',
              data: {
                user_agent: context.userAgent || 'Unknown',
                first_usage_timestamp: currentTime.toISOString(),
              },
            };
            break;
          }

          case 'short_timeframe': {
            const timeHours = rng.next() * 0.5 + 0.1; // 0.1 to 0.6 hours (6-36 minutes)
            triggeredDetection.metadata = {
              signalId: 'short_timeframe',
              data: {
                time_hours: Math.round(timeHours * 100) / 100,
                previous_timestamp: previousTime.toISOString(),
                current_timestamp: currentTime.toISOString(),
              },
            };
            break;
          }
        }

        detections.push(triggeredDetection);
      }
    }
    
    // Calculate severity
    const { severity, riskScore } = calculateSeverity(detections);

    events.push({
      id: `EVT-${String(i + 1).padStart(6, '0')}`,
      rank: 0,
      eventType,
      eventTypeLabel: eventTypeLabels[eventType],
      timestamp,
      timeAgo,
      severity,
      riskScore,
      detections,
      detectionCount: detections.length,
      account,
      context,
    });
  }

  // Post-process: Override event 6 location to Ottawa, Canada
  const event6 = events.find(e => e.id === 'EVT-000006');
  if (event6) {
    event6.context = {
      ...event6.context,
      country: 'Canada',
      countryCode: 'CA',
      city: 'Ottawa',
      asn: 'AS855',
      asnOrg: 'Bell Canada',
    };

    // Update any detections with location metadata
    event6.detections.forEach(detection => {
      if (detection.metadata?.signalId === 'country_change') {
        detection.metadata.data.current_country = 'Canada';
      }
      if (detection.metadata?.signalId === 'fast_travel') {
        detection.metadata.data.end_location = {
          latitude: 45.4215,
          longitude: -75.6972,
          accuracy_radius_km: detection.metadata.data.end_location.accuracy_radius_km,
        };
      }
      if (detection.previousLocation) {
        // Don't update previous location, only if this is the current location
      }
    });
  }

  // Sort by risk score (descending) to assign ranks
  events.sort((a, b) => b.riskScore - a.riskScore);
  events.forEach((event, index) => {
    event.rank = index + 1;
  });
  
  return events;
}

// Generate stats from events
export function generateEventStats(events: RankedEvent[]): EventDashboardStats {
  return {
    totalEvents: events.length,
    criticalCount: events.filter(e => e.severity === 'Critical').length,
    highCount: events.filter(e => e.severity === 'High').length,
    mediumCount: events.filter(e => e.severity === 'Medium').length,
    lowCount: events.filter(e => e.severity === 'Low').length,
  };
}

// Pre-generate data
export const generatedEvents = generateEvents(5000);
export const eventStats = generateEventStats(generatedEvents);

// Export detection catalog for reference views (named to avoid collision with detectionDefinitions.ts)
export const detectionCatalog = allDetections;

// Helper to get detection by ID
export const getDetectionById = (id: string) => allDetections.find(d => d.id === id);

// Time window options
export const timeWindows = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
];

/**
 * Generate historical login events for a specific account over a given period.
 * Used by the Country Investigation modal to provide 30-day account history.
 * Results are deterministic (seeded by account index) but timestamps are relative
 * to now, so the data stays fresh across page loads.
 */
export function generateAccountHistory(accountId: string, days: number = 30): RankedEvent[] {
  const accountEvent = generatedEvents.find(e => e.account.id === accountId);
  if (!accountEvent) return [];
  const account = accountEvent.account;

  // Use a seed space distinct from the main generateEvents seed (seed 42)
  const accountIndex = parseInt(accountId.replace('ACC-', ''), 10) || 1;
  const rng = new SeededRandom(accountIndex * 9973 + 31337);

  const count = rng.nextInt(20, 45);
  const now = new Date();

  // Generate spread-out ms-ago values across the full `days` window
  const msAgoList: number[] = [];
  for (let i = 0; i < count; i++) {
    msAgoList.push(rng.next() * days * 24 * 60 * 60 * 1000);
  }
  msAgoList.sort((a, b) => a - b); // ascending (oldest first — reversed at the end)

  return msAgoList.map((msAgo, i) => {
    const timestamp = new Date(now.getTime() - msAgo).toISOString();

    // Country (same weighted distribution as the main generator)
    const totalCW = countries.reduce((s, c) => s + c.weight, 0);
    let cr = rng.next() * totalCW;
    let country = countries[0];
    for (const c of countries) { cr -= c.weight; if (cr <= 0) { country = c; break; } }

    const asnProvider = rng.pick(asnProviders);
    const isDataCenter = ['AWS', 'Azure', 'Google', 'Datacenter', 'DigitalOcean'].some(s => asnProvider.org.includes(s));
    const isVpn = asnProvider.org.includes('VPN') || rng.next() < 0.1;
    const isTor = rng.next() < 0.03;
    const authOutcome: 'Success' | 'Failure' = rng.next() < 0.85 ? 'Success' : 'Failure';

    const context: EventContext = {
      ipAddress: generateIP(rng, country.code),
      asn: asnProvider.asn,
      asnOrg: asnProvider.org,
      country: country.name,
      countryCode: country.code,
      city: rng.pick(country.cities),
      device: rng.pick(devices),
      browser: rng.pick(browsers),
      userAgent: `Mozilla/5.0 (${rng.pick(devices)}) AppleWebKit/537.36 Chrome/${rng.nextInt(118, 121)}.0.0.0`,
      isVpn,
      isTor,
      isDataCenter,
      isProxy: isVpn || isTor,
      authOutcome,
    };

    // Minimal detections — only what's needed for the Network column chips
    const detections: TriggeredDetection[] = [];
    if (isTor) detections.push({ id: 'tor_ip_address', name: 'Tor IP Address', severity: 'high' });
    else if (isVpn) detections.push({ id: 'vpn_ip_address', name: 'VPN IP Address', severity: 'low-medium' });
    else if (isDataCenter) detections.push({ id: 'data_center_ip_address', name: 'Data Center IP', severity: 'medium-high' });

    return {
      id: `HIST-${accountId}-${String(i).padStart(3, '0')}`,
      rank: 0,
      eventType: 'authentication' as const,
      eventTypeLabel: 'Authentication',
      timestamp,
      timeAgo: '',
      severity: 'Low' as const,
      riskScore: 0,
      detections,
      detectionCount: detections.length,
      account,
      context,
    };
  }).reverse(); // newest first
}

