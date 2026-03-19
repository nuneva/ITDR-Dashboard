import React from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableRow, Paper } from '@mui/material';
import { SignalMetadata } from '../data/eventsData';

interface SignalDetailsProps {
  signalName: string;
  metadata: SignalMetadata;
}

const SIGNAL_DESCRIPTIONS: Record<string, string> = {
  'anonymization_change': 'Detects when an account switches from a non-anonymized IP to an anonymized IP (proxy/Tor/VPN).',
  'bogon_ip_address': 'Detects when an account logs in from a Bogon IP Address (reserved, unallocated, or invalid IP ranges).',
  'brute_force': 'Detects when an account has 10 failed login attempts within 30 minutes.',
  'country_change': 'Detects when an account logs in from a different country than the previous login.',
  'data_center_ip_address': 'Detects when an account logs in from a data center IP address.',
  'fast_travel': 'Detects when an account logs in from two locations that are geographically distant within a short time period.',
  'firehol_ip_address': 'Detects when an account logs in from an IP address on the FireHOL threat intelligence list.',
  'many_ip_changes': 'Detects when an account logs in from 5+ different IP addresses within a 2-hour window.',
  'many_user_agent_changes': 'Detects when an account switches between 5+ different user agents within a 2-hour window.',
  'missing_user_agent': 'Detects when a login event has a missing or empty user agent string.',
  'multiple_ips': 'Detects when an account logs in from multiple IP addresses simultaneously (within a 2-minute window).',
  'new_asn': 'Detects when an account logs in from a new Autonomous System Number (ISP/network provider) for the first time.',
  'new_ip_address': 'Detects when an account logs in from a new IP address for the first time.',
  'new_user_agent': 'Detects when an account logs in with a new user agent string for the first time.',
  'tor_ip_address': 'Detects when an account logs in from a Tor exit node IP address.',
  'uncommon_user_agent': 'Detects when an account logs in with an unusual or uncommon user agent string.',
  'vpn_ip_address': 'Detects when an account logs in from a VPN IP address.',
  'short_timeframe': 'Detects when sequential logins occur within an impossibly short time window, indicating credential compromise.',
};

const formatFieldName = (fieldName: string): string => {
  return fieldName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const formatValue = (value: any): string => {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  if (typeof value === 'object' && value !== null) {
    return JSON.stringify(value, null, 2);
  }
  if (typeof value === 'number') {
    return value.toLocaleString();
  }
  return String(value);
};

export const SignalDetails: React.FC<SignalDetailsProps> = ({ signalName, metadata }) => {
  const description = SIGNAL_DESCRIPTIONS[metadata.signalId] || 'No description available.';
  const attachedData = metadata.data;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
          Name
        </Typography>
        <Typography variant="body1" color="text.primary">
          {signalName}
        </Typography>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
          Description
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {description}
        </Typography>
      </Box>

      <Box>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
          Attached Data
        </Typography>
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableBody>
              {Object.entries(attachedData).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell
                    sx={{
                      fontWeight: 500,
                      width: '40%',
                      backgroundColor: 'grey.50'
                    }}
                  >
                    {formatFieldName(key)}
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {formatValue(value)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};
