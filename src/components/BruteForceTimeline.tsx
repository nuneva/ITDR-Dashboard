import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Stack,
  Chip,
  Divider,
} from '@mui/material';
import { BootstrapIcon } from '../theme';
import { Alert } from '../data/alertsData';

interface BruteForceTimelineProps {
  alert: Alert;
}

interface TimelineEvent {
  timestamp: string;
  country: string;
  countryCode: string;
  city: string;
  ipAddress: string;
  account: string;
  successful: boolean;
  eventId: string;
}

export const BruteForceTimeline: React.FC<BruteForceTimelineProps> = ({ alert }) => {

  // Extract timeline events from alert events, sorted chronologically
  const timelineEvents: TimelineEvent[] = alert.events
    .map(event => ({
      timestamp: event.timestamp,
      country: event.context.country,
      countryCode: event.context.countryCode,
      city: event.context.city || 'Unknown',
      ipAddress: event.context.ipAddress,
      account: event.account.email,
      successful: event.context.authOutcome !== 'Failure',
      eventId: event.id,
    }))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  // Identify attack pattern indicators
  const lastEvent = timelineEvents[timelineEvents.length - 1];

  // Check if the last event is successful (breach indicator)
  const isBreachSuccessful = lastEvent?.successful;

  // Calculate time differences between consecutive events
  const calculateTimeDiff = (timestamp1: string, timestamp2: string): string => {
    const diff = new Date(timestamp2).getTime() - new Date(timestamp1).getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
    } else if (minutes > 0) {
      const remainingSeconds = seconds % 60;
      return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
    }
    return `${seconds}s`;
  };

  // Format timestamp for display
  const formatTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (timestamp: string): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Box sx={{ p: 2, bgcolor: 'grey.50' }}>
      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem', mb: 2 }}>
        Chronological sequence of authentication attempts showing brute force attack pattern
      </Typography>

      <Box sx={{ position: 'relative', pl: 4 }}>
        {/* Vertical timeline line */}
        <Box
          sx={{
            position: 'absolute',
            left: 15,
            top: 0,
            bottom: 0,
            width: 2,
            bgcolor: 'error.main',
            opacity: 0.3,
          }}
        />

        {timelineEvents.map((event, index) => {
          const isLastEvent = index === timelineEvents.length - 1;
          const isBreachIndicator = isLastEvent && isBreachSuccessful;
          const isIPChange = index > 0 && event.ipAddress !== timelineEvents[index - 1].ipAddress;
          const timeDiff = index > 0
            ? calculateTimeDiff(timelineEvents[index - 1].timestamp, event.timestamp)
            : null;
          const rankedEvent = alert.events.find(e => e.id === event.eventId);

          return (
            <Box key={event.eventId} sx={{ mb: index < timelineEvents.length - 1 ? 2 : 0 }}>
              {/* Timeline dot */}
              <Box
                sx={{
                  position: 'absolute',
                  left: 7,
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  bgcolor: event.successful ? 'error.main' : 'warning.main',
                  border: 2.5,
                  borderColor: 'background.paper',
                  zIndex: 1,
                  boxShadow: isBreachIndicator ? '0 0 0 4px rgba(211, 47, 47, 0.2)' : 'none',
                }}
              />

              {/* Time difference indicator */}
              {timeDiff && (
                <Box sx={{ mb: 0.5, ml: 1 }}>
                  <Chip
                    icon={<BootstrapIcon name="arrow-down" size={11} />}
                    label={`${timeDiff} later`}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.65rem',
                      bgcolor: 'grey.200',
                      color: 'text.secondary',
                      fontWeight: 600,
                      '& .MuiChip-icon': {
                        color: 'text.secondary',
                      }
                    }}
                  />
                </Box>
              )}

              {/* Event card */}
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  bgcolor: isBreachIndicator ? 'error.50' : 'white',
                  border: 1.5,
                  borderColor: 'grey.200',
                  borderRadius: 1.5,
                  ml: 1,
                  boxShadow: isBreachIndicator ? '0 2px 8px rgba(211, 47, 47, 0.15)' : 'none',
                }}
              >
                <Stack spacing={1}>
                  {/* Header: Time and Status */}
                  <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between">
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <BootstrapIcon
                        name={event.successful ? 'check-circle-fill' : 'x-circle-fill'}
                        size={14}
                        color={event.successful ? '#0B6B38' : '#d32f2f'}
                      />
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                        {formatTime(event.timestamp)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                        {formatDate(event.timestamp)}
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem', fontFamily: 'monospace' }}>
                        {event.eventId}
                      </Typography>
                      <Stack direction="row" spacing={0.5} alignItems="center"
                        sx={{ px: 0.75, py: '3px', borderRadius: 0.75, bgcolor: event.successful ? 'success.50' : '#FFEBEE' }}>
                        <BootstrapIcon name={event.successful ? 'check-circle-fill' : 'x-circle-fill'} size={11} color={event.successful ? '#0B6B38' : '#B71C1C'} />
                        <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: event.successful ? 'success.dark' : '#B71C1C', lineHeight: 1 }}>
                          {event.successful ? 'Success' : 'Failure'}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Stack>

                  <Divider sx={{ my: 0.5 }} />

                  {/* Location Information */}
                  <Stack spacing={0.75}>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <BootstrapIcon name="geo-alt-fill" size={13} color="#666" />
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                        {event.city}, {event.country}
                      </Typography>
                      {isIPChange && (
                        <Chip
                          icon={<BootstrapIcon name="exclamation-triangle-fill" size={9} />}
                          label="IP Changed"
                          size="small"
                          color="warning"
                          sx={{ height: 16, fontSize: '0.6rem', fontWeight: 600 }}
                        />
                      )}
                    </Stack>

                    <Stack direction="row" spacing={2} sx={{ pl: 2 }} justifyContent="space-between" alignItems="flex-start">
                      {/* Left side: IP Address and Account */}
                      <Stack direction="row" spacing={2}>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                            IP Address
                          </Typography>
                          <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>
                            {event.ipAddress}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                            Account
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '0.7rem' }}>
                            {event.account}
                          </Typography>
                        </Box>
                      </Stack>

                      {/* Right side: Risk Signals — primary first, then supporting */}
                      {(() => {
                        const primaryId = alert.detections.find(d => d.role === 'primary')?.id;
                        const alertSignalIds = new Set(alert.detections.map(d => d.id));
                        const eventSignals = (rankedEvent?.detections ?? [])
                          .filter(d => alertSignalIds.has(d.id))
                          .sort((a, b) => (a.id === primaryId ? -1 : b.id === primaryId ? 1 : 0));
                        if (eventSignals.length === 0) return null;
                        return (
                          <Stack direction="column" spacing={0.5} alignItems="flex-end">
                            <Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 600, color: 'text.secondary' }}>
                              Triggered Signals
                            </Typography>
                            <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5, justifyContent: 'flex-end' }}>
                              {eventSignals.map((detection, detIdx) => {
                                const isPrimary = detection.id === primaryId;
                                return (
                                  <Chip
                                    key={detIdx}
                                    label={isPrimary ? `Primary: ${detection.name}` : detection.name}
                                    size="small"
                                    sx={{
                                      height: 24,
                                      fontSize: '0.75rem',
                                      fontWeight: isPrimary ? 600 : 500,
                                      cursor: 'default',
                                      bgcolor:
                                        detection.severity === 'high' ? 'error.50' :
                                        detection.severity === 'medium-high' ? 'warning.50' :
                                        detection.severity === 'medium' ? 'warning.50' :
                                        'grey.100',
                                      color:
                                        detection.severity === 'high' ? 'error.dark' :
                                        detection.severity === 'medium-high' ? 'warning.dark' :
                                        detection.severity === 'medium' ? 'warning.dark' :
                                        'text.secondary',
                                    }}
                                  />
                                );
                              })}
                            </Stack>
                          </Stack>
                        );
                      })()}
                    </Stack>

                    {/* Breach Indicator */}
                    {isBreachIndicator && (
                      <Box sx={{ mt: 1, p: 1, bgcolor: 'error.100', borderRadius: 1, border: 1, borderColor: 'error.300' }}>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <BootstrapIcon name="shield-exclamation" size={12} color="#d32f2f" />
                          <Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 600, color: 'error.dark' }}>
                            Successful Breach Detected
                          </Typography>
                        </Stack>
                        <Typography variant="caption" sx={{ fontSize: '0.6rem', color: 'error.dark', lineHeight: 1.3, display: 'block', mt: 0.25 }}>
                          Multiple rapid authentication attempts culminating in successful access indicates successful brute force attack
                        </Typography>
                      </Box>
                    )}
                  </Stack>

                </Stack>
              </Paper>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
