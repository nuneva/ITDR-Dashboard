/**
 * ITDR Mock Accounts Data - For Dashboard View
 */

export type Priority = 'High' | 'Medium' | 'Low';
export type AccountStatus = 'Unresolved' | 'Investigated' | 'Escalated';

export interface DetectionSummaryItem {
  name: string;
  count: number;
}

export interface Account {
  id: string;
  rank: number;
  accountId: string;
  username: string;
  priority: Priority;
  detectionSummary: DetectionSummaryItem[];
  count: number;
  lastActivity: string;
  status: AccountStatus;
}

export interface DashboardStats {
  totalAccounts: number;
  unresolved: number;
  investigated: number;
  escalated: number;
}

export const mockAccounts: Account[] = [
  {
    id: '1',
    rank: 2,
    accountId: 'USR-10001',
    username: 'marcus.rodriguez',
    priority: 'High',
    detectionSummary: [
      { name: 'New Device', count: 2 },
      { name: 'New ASN', count: 9 },
      { name: 'Fast Travel', count: 5 },
    ],
    count: 16,
    lastActivity: '4 hours ago',
    status: 'Unresolved',
  },
  {
    id: '2',
    rank: 3,
    accountId: 'USR-10002',
    username: 'emily.johnson',
    priority: 'High',
    detectionSummary: [
      { name: 'Brute Force', count: 6 },
      { name: 'VPN Usage', count: 7 },
    ],
    count: 13,
    lastActivity: '17 hours ago',
    status: 'Unresolved',
  },
  {
    id: '3',
    rank: 4,
    accountId: 'USR-10003',
    username: 'david.kim',
    priority: 'High',
    detectionSummary: [
      { name: 'Missing UA', count: 6 },
      { name: 'Data Center IP', count: 2 },
      { name: 'Brute Force', count: 10 },
    ],
    count: 31,
    lastActivity: '5 hours ago',
    status: 'Unresolved',
  },
  {
    id: '4',
    rank: 5,
    accountId: 'USR-10004',
    username: 'anna.kowalski',
    priority: 'High',
    detectionSummary: [
      { name: 'Tor Exit Node', count: 9 },
      { name: 'New Geolocation', count: 3 },
      { name: 'Shared IP', count: 8 },
    ],
    count: 20,
    lastActivity: '12 hours ago',
    status: 'Unresolved',
  },
  {
    id: '5',
    rank: 6,
    accountId: 'USR-10005',
    username: 'james.wilson',
    priority: 'Medium',
    detectionSummary: [
      { name: 'Anomalous Time', count: 8 },
      { name: 'New Device', count: 8 },
    ],
    count: 16,
    lastActivity: '1 hour ago',
    status: 'Unresolved',
  },
  {
    id: '6',
    rank: 7,
    accountId: 'USR-10006',
    username: 'lisa.zhang',
    priority: 'Medium',
    detectionSummary: [
      { name: 'Missing UA', count: 2 },
      { name: 'Tor Exit Node', count: 6 },
      { name: 'Shared IP', count: 8 },
    ],
    count: 18,
    lastActivity: '2 hours ago',
    status: 'Unresolved',
  },
  {
    id: '7',
    rank: 8,
    accountId: 'USR-10007',
    username: 'robert.chen',
    priority: 'Medium',
    detectionSummary: [
      { name: 'Tor Exit Node', count: 5 },
      { name: 'Missing UA', count: 10 },
    ],
    count: 24,
    lastActivity: '8 hours ago',
    status: 'Unresolved',
  },
  {
    id: '8',
    rank: 9,
    accountId: 'USR-10008',
    username: 'sarah.patel',
    priority: 'Medium',
    detectionSummary: [
      { name: 'VPN Usage', count: 12 },
      { name: 'New ASN', count: 4 },
    ],
    count: 16,
    lastActivity: '3 hours ago',
    status: 'Unresolved',
  },
  {
    id: '9',
    rank: 10,
    accountId: 'USR-10009',
    username: 'michael.brown',
    priority: 'Low',
    detectionSummary: [
      { name: 'New Device', count: 3 },
      { name: 'New IP', count: 5 },
    ],
    count: 8,
    lastActivity: '1 day ago',
    status: 'Investigated',
  },
  {
    id: '10',
    rank: 11,
    accountId: 'USR-10010',
    username: 'jennifer.lee',
    priority: 'Low',
    detectionSummary: [
      { name: 'New Geolocation', count: 2 },
    ],
    count: 2,
    lastActivity: '2 days ago',
    status: 'Investigated',
  },
];

export const mockDashboardStats: DashboardStats = {
  totalAccounts: 50,
  unresolved: 19,
  investigated: 25,
  escalated: 6,
};


