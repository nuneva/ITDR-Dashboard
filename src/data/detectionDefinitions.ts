/**
 * ITDR Detection Definitions - Reference Data
 * 
 * This is the master list of all detection types with their
 * plain-English meanings, risk signals, and severity levels.
 */

import { DetectionDefinition, DetectionType } from './types';

export const detectionDefinitions: Record<DetectionType, DetectionDefinition> = {
  anonymization_change: {
    id: 'anonymization_change',
    name: 'Anonymization Change',
    description: 'User started or stopped hiding their network identity mid-activity',
    riskSignals: 'Evasion, session takeover',
    strength: 'Medium-High when combined',
    strengthNumeric: 4,
  },
  bogons_ip_address: {
    id: 'bogons_ip_address',
    name: 'Bogons IP Address',
    description: 'IP address should not exist on the public internet',
    riskSignals: 'Spoofing, malformed or malicious infra',
    strength: 'High confidence, rare',
    strengthNumeric: 5,
  },
  brute_force: {
    id: 'brute_force',
    name: 'Brute Force',
    description: 'Many login attempts in short time',
    riskSignals: 'Account takeover attempt',
    strength: 'High',
    strengthNumeric: 5,
  },
  country_change: {
    id: 'country_change',
    name: 'Country Change',
    description: 'Login from a new country',
    riskSignals: 'Credential reuse, hijacking',
    strength: 'Medium',
    strengthNumeric: 3,
  },
  data_center_ip_address: {
    id: 'data_center_ip_address',
    name: 'Data Center IP Address',
    description: 'Login from cloud hosting provider',
    riskSignals: 'Automated or threat-controlled infra',
    strength: 'Medium-High',
    strengthNumeric: 4,
  },
  fast_travel: {
    id: 'fast_travel',
    name: 'Fast Travel',
    description: 'User appears to travel impossibly fast',
    riskSignals: 'Stolen credentials',
    strength: 'High',
    strengthNumeric: 5,
  },
  firehol_ip_address: {
    id: 'firehol_ip_address',
    name: 'FireHOL IP Address',
    description: 'IP appears on known threat blocklist',
    riskSignals: 'Known malicious infrastructure',
    strength: 'High',
    strengthNumeric: 5,
  },
  many_ip_changes: {
    id: 'many_ip_changes',
    name: 'Many IP Changes',
    description: 'Frequent IP address changes in short time',
    riskSignals: 'Proxy rotation, VPN switching, evasion',
    strength: 'Medium-High',
    strengthNumeric: 4,
  },
  many_user_agent_changes: {
    id: 'many_user_agent_changes',
    name: 'Many User Agent Changes',
    description: 'Frequent browser/device changes in short time',
    riskSignals: 'Automation, device spoofing, session hijacking',
    strength: 'Medium-High',
    strengthNumeric: 4,
  },
  missing_user_agent: {
    id: 'missing_user_agent',
    name: 'Missing User Agent',
    description: 'Browser/device info not sent',
    riskSignals: 'Automation, scripting',
    strength: 'Medium-High',
    strengthNumeric: 4,
  },
  multiple_ips: {
    id: 'multiple_ips',
    name: 'Multiple IPs',
    description: 'Many IPs used by same account in short time',
    riskSignals: 'Proxy rotation, botnets, sharing',
    strength: 'Medium',
    strengthNumeric: 3,
  },
  new_asn: {
    id: 'new_asn',
    name: 'New ASN',
    description: 'Login from a new network provider',
    riskSignals: 'Network-level change',
    strength: 'Medium-High',
    strengthNumeric: 4,
  },
  new_ip_address: {
    id: 'new_ip_address',
    name: 'New IP Address',
    description: 'Login from previously unseen IP',
    riskSignals: 'Weak alone, common',
    strength: 'Low',
    strengthNumeric: 1,
  },
  new_user_agent: {
    id: 'new_user_agent',
    name: 'New User Agent',
    description: 'Login from new browser/device',
    riskSignals: 'Credential misuse',
    strength: 'Medium',
    strengthNumeric: 3,
  },
  tor_ip_address: {
    id: 'tor_ip_address',
    name: 'Tor IP Address',
    description: 'Traffic originates from Tor network',
    riskSignals: 'Strong anonymization, abuse',
    strength: 'High',
    strengthNumeric: 5,
  },
  uncommon_user_agent: {
    id: 'uncommon_user_agent',
    name: 'Uncommon User Agent',
    description: 'Rare browser/device fingerprint',
    riskSignals: 'Automation frameworks',
    strength: 'Medium',
    strengthNumeric: 3,
  },
  vpn_ip_address: {
    id: 'vpn_ip_address',
    name: 'VPN IP Address',
    description: 'Login via VPN service',
    riskSignals: 'Privacy or evasion',
    strength: 'Low-Medium',
    strengthNumeric: 2,
  },
};

// Helper to get all definitions as array
export const getDetectionDefinitionsList = (): DetectionDefinition[] => {
  return Object.values(detectionDefinitions);
};

// Helper to get definition by type
export const getDetectionDefinition = (type: DetectionType): DetectionDefinition => {
  return detectionDefinitions[type];
};

// Helper to get high severity detections
export const getHighSeverityDetections = (): DetectionDefinition[] => {
  return getDetectionDefinitionsList().filter(d => d.strengthNumeric >= 4);
};

// Helper to get detections by strength level
export const getDetectionsByStrength = (minStrength: number): DetectionDefinition[] => {
  return getDetectionDefinitionsList().filter(d => d.strengthNumeric >= minStrength);
};

// Strength level to color mapping (for UI)
export const strengthToColor: Record<number, string> = {
  1: 'success',   // Low - green
  2: 'info',      // Low-Medium - blue
  3: 'warning',   // Medium - yellow
  4: 'warning',   // Medium-High - yellow/orange
  5: 'error',     // High - red
};

// Strength level to label mapping
export const strengthNumericToLabel: Record<number, string> = {
  1: 'Low',
  2: 'Low-Medium',
  3: 'Medium',
  4: 'Medium-High',
  5: 'High',
};

