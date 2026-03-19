/**
 * ITDR Data Module - Central Export
 */

// Types
export * from './types';

// Detection definitions (reference data)
export {
  detectionDefinitions,
  getDetectionDefinitionsList,
  getDetectionDefinition,
  getHighSeverityDetections,
  getDetectionsByStrength,
  strengthToColor,
  strengthNumericToLabel,
} from './detectionDefinitions';

// Mock data
export {
  mockIdentities,
  mockDetectionEvents,
  mockThreatSummary,
  mockTimeSeriesData,
  mockDetectionDistribution,
  mockSeverityDistribution,
} from './mockData';

// Account data for dashboard
export {
  mockAccounts,
  mockDashboardStats,
} from './mockAccounts';
export type { Account, DashboardStats, Priority, AccountStatus, DetectionSummaryItem } from './mockAccounts';

// Generated accounts (5000 realistic accounts)
export {
  generateAccounts,
  generateStats,
  generatedAccounts,
  generatedStats,
} from './generateAccounts';

