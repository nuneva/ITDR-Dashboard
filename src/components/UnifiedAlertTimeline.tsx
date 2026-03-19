import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Box,
  Chip,
  Paper,
  Tooltip,
  Avatar,
  Divider,
} from '@mui/material';
import { BootstrapIcon } from '../theme';
import { Alert } from '../data/alertsData';

interface UnifiedAlertTimelineProps {
  alert: Alert;
}

export const UnifiedAlertTimeline: React.FC<UnifiedAlertTimelineProps> = ({ alert }) => {
  const { aggregationContext, events, accounts } = alert;
  const [selectedEventId, setSelectedEventId] = useState<string | null>(events[0]?.id || null);

  // Sort events chronologically
  const sortedEvents = [...events].sort((a, b) =>
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  // Extract common factors
  const uniqueIPs = [...new Set(events.map(e => e.context.ipAddress))];
  const uniqueAccounts = [...new Set(events.map(e => e.account.id))];
  const uniqueLocations = [...new Set(events.map(e => `${e.context.city}, ${e.context.country}`))];

  // Calculate time span
  const firstEventTime = new Date(sortedEvents[0].timestamp);
  const lastEventTime = new Date(sortedEvents[sortedEvents.length - 1].timestamp);
  const totalDurationMs = lastEventTime.getTime() - firstEventTime.getTime();
  const totalMins = Math.floor(totalDurationMs / (1000 * 60));
  const totalHours = Math.floor(totalMins / 60);

  const getTotalDuration = () => {
    if (totalHours > 0) {
      const remainingMins = totalMins % 60;
      return remainingMins > 0 ? `${totalHours}h ${remainingMins}m` : `${totalHours}h`;
    }
    if (totalMins > 0) return `${totalMins}m`;
    return '< 1m';
  };

  // Severity colors
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return '#d32f2f';
      case 'High': return '#f57c00';
      case 'Medium': return '#ffa726';
      case 'Low': return '#78909c';
      default: return '#9e9e9e';
    }
  };

  const getDetectionSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return '#d32f2f';
      case 'medium-high': return '#e64a19';
      case 'medium': return '#f57c00';
      case 'low-medium': return '#ffa726';
      case 'low': return '#78909c';
      default: return '#9e9e9e';
    }
  };

  const getConfidenceColor = (conf: number) => {
    if (conf >= 85) return 'success.main';
    if (conf >= 70) return '#ff9800';
    return '#f44336';
  };

  const selectedEvent = sortedEvents.find(e => e.id === selectedEventId);

  return (
    <Card sx={{ mb: 3, borderLeft: 4, borderColor: 'primary.main' }}>
      <CardContent>
        <Stack spacing={3}>
          {/* Header with Aggregation Strategy */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <BootstrapIcon name="diagram-3" size={24} color="#1976d2" />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Alert Timeline & Context
                </Typography>
              </Box>
              <Chip
                label={aggregationContext.strategy === 'ip_based' ? 'IP-Based Aggregation' :
                       aggregationContext.strategy === 'account_based' ? 'Account-Based Aggregation' :
                       'Single Event'}
                color={aggregationContext.strategy === 'ip_based' ? 'primary' :
                       aggregationContext.strategy === 'account_based' ? 'secondary' : 'default'}
                size="small"
                sx={{ fontWeight: 600 }}
              />
            </Box>
            <Typography variant="body2" color="text.secondary">
              {sortedEvents.length} event{sortedEvents.length > 1 ? 's' : ''} detected over {getTotalDuration()}
            </Typography>
          </Box>

          {/* Why These Events Were Grouped */}
          <Paper elevation={0} sx={{ p: 2, bgcolor: 'primary.50', border: 1, borderColor: 'primary.200' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.dark', mb: 1 }}>
              Why These Events Were Grouped Together
            </Typography>
            <Typography variant="body2" sx={{ lineHeight: 1.6, color: 'text.primary' }}>
              {aggregationContext.primaryReason}
            </Typography>
          </Paper>

          {/* Common Factors Grid */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600, color: 'text.secondary' }}>
              Common Factors Across Events
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
              {/* IP Addresses */}
              <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: aggregationContext.correlationFactors.sameIP ? 'success.main' : 'grey.300' }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <BootstrapIcon
                    name={aggregationContext.correlationFactors.sameIP ? 'check-circle-fill' : 'exclamation-triangle'}
                    size={16}
                    color={aggregationContext.correlationFactors.sameIP ? '#0B6B38' : '#ed6c02'}
                  />
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    {uniqueIPs.length} IP Address{uniqueIPs.length > 1 ? 'es' : ''}
                  </Typography>
                </Stack>
                {uniqueIPs.slice(0, 2).map((ip, idx) => (
                  <Typography key={idx} variant="caption" sx={{ display: 'block', fontFamily: 'monospace', color: 'text.secondary' }}>
                    {ip}
                  </Typography>
                ))}
                {uniqueIPs.length > 2 && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                    +{uniqueIPs.length - 2} more
                  </Typography>
                )}
              </Paper>

              {/* Accounts */}
              <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: aggregationContext.correlationFactors.sameAccount ? 'success.main' : 'grey.300' }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <BootstrapIcon
                    name={aggregationContext.correlationFactors.sameAccount ? 'check-circle-fill' : 'exclamation-triangle'}
                    size={16}
                    color={aggregationContext.correlationFactors.sameAccount ? '#0B6B38' : '#ed6c02'}
                  />
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    {uniqueAccounts.length} Account{uniqueAccounts.length > 1 ? 's' : ''}
                  </Typography>
                </Stack>
                {accounts.slice(0, 2).map((account, idx) => (
                  <Typography key={idx} variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                    {account.username}
                  </Typography>
                ))}
                {accounts.length > 2 && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                    +{accounts.length - 2} more
                  </Typography>
                )}
              </Paper>

              {/* Locations */}
              <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'grey.300' }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <BootstrapIcon name="geo-alt" size={16} color="#666" />
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    {uniqueLocations.length} Location{uniqueLocations.length > 1 ? 's' : ''}
                  </Typography>
                </Stack>
                {uniqueLocations.slice(0, 2).map((loc, idx) => (
                  <Typography key={idx} variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                    {loc}
                  </Typography>
                ))}
                {uniqueLocations.length > 2 && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                    +{uniqueLocations.length - 2} more
                  </Typography>
                )}
              </Paper>

              {/* Time Window & Confidence */}
              <Paper elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'grey.300' }}>
                <Stack spacing={1}>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                      Time Window
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {aggregationContext.correlationFactors.timeWindowMinutes} minutes
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                      Confidence
                    </Typography>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Box sx={{ flex: 1, height: 6, bgcolor: 'grey.200', borderRadius: 1 }}>
                        <Box sx={{ width: `${aggregationContext.confidence}%`, height: '100%', bgcolor: getConfidenceColor(aggregationContext.confidence), borderRadius: 1 }} />
                      </Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: getConfidenceColor(aggregationContext.confidence) }}>
                        {aggregationContext.confidence}%
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>
              </Paper>
            </Box>
          </Box>

          <Divider />

          {/* Activity Narrative */}
          <Paper elevation={0} sx={{ p: 2, bgcolor: 'warning.50', border: 1, borderColor: 'warning.200' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <BootstrapIcon name="exclamation-triangle-fill" size={18} color="#ed6c02" />
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'warning.dark' }}>
                Activity Narrative
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
              {aggregationContext.activityNarrative}
            </Typography>
          </Paper>

          <Divider />

          {/* Event Timeline */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              Event Timeline ({sortedEvents.length} events)
            </Typography>

            {/* Timeline visualization */}
            <Box sx={{ position: 'relative', pl: 4 }}>
              {/* Vertical line */}
              <Box sx={{ position: 'absolute', left: 15, top: 0, bottom: 0, width: 2, bgcolor: 'grey.300' }} />

              <Stack spacing={0}>
                {sortedEvents.map((event, index) => {
                  const isSelected = event.id === selectedEventId;
                  const eventTime = new Date(event.timestamp);

                  // Time gap from previous event
                  let timeGap = '';
                  if (index > 0) {
                    const prevTime = new Date(sortedEvents[index - 1].timestamp).getTime();
                    const currTime = eventTime.getTime();
                    const diffMs = currTime - prevTime;
                    const diffMins = Math.floor(diffMs / (1000 * 60));
                    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

                    if (diffHours > 0) {
                      const remainingMins = diffMins % 60;
                      timeGap = remainingMins > 0 ? `${diffHours}h ${remainingMins}m` : `${diffHours}h`;
                    } else if (diffMins > 0) {
                      timeGap = `${diffMins}m`;
                    } else {
                      timeGap = '< 1m';
                    }
                  }

                  return (
                    <Box key={event.id}>
                      {/* Time gap indicator */}
                      {timeGap && (
                        <Box sx={{ position: 'relative', py: 1.5, display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ position: 'absolute', left: -44, width: 8, height: 8, borderRadius: '50%', bgcolor: 'grey.400', border: 2, borderColor: 'background.paper' }} />
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', fontSize: '0.7rem' }}>
                            +{timeGap}
                          </Typography>
                        </Box>
                      )}

                      {/* Event */}
                      <Box sx={{ position: 'relative', pb: index === sortedEvents.length - 1 ? 0 : 3 }}>
                        {/* Timeline dot */}
                        <Box sx={{ position: 'absolute', left: -48, top: 8, width: 16, height: 16, borderRadius: '50%', bgcolor: getSeverityColor(event.severity), border: 3, borderColor: 'background.paper', zIndex: 1 }} />

                        {/* Event card */}
                        <Paper
                          elevation={isSelected ? 3 : 0}
                          onClick={() => setSelectedEventId(event.id)}
                          sx={{
                            border: 2,
                            borderColor: isSelected ? 'primary.main' : getSeverityColor(event.severity),
                            borderRadius: 2,
                            p: 2,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            bgcolor: isSelected ? 'primary.50' : 'background.paper',
                            '&:hover': {
                              boxShadow: 2,
                              transform: 'translateX(4px)',
                            },
                          }}
                        >
                          <Stack spacing={1.5}>
                            {/* Event header */}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                              <Box sx={{ flex: 1 }}>
                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                                  <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'primary.main', fontWeight: 600 }}>
                                    {event.id}
                                  </Typography>
                                  <Chip
                                    label={event.severity}
                                    size="small"
                                    sx={{
                                      height: 20,
                                      fontSize: '0.7rem',
                                      fontWeight: 600,
                                      bgcolor: `${getSeverityColor(event.severity)}15`,
                                      color: getSeverityColor(event.severity),
                                    }}
                                  />
                                </Stack>
                                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                                  {event.eventTypeLabel}
                                </Typography>
                              </Box>
                              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', textAlign: 'right' }}>
                                {eventTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                <br />
                                <Typography component="span" variant="caption" sx={{ fontSize: '0.65rem' }}>
                                  {eventTime.toLocaleDateString()}
                                </Typography>
                              </Typography>
                            </Box>

                            {/* Event context */}
                            <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', gap: 1 }}>
                              <Tooltip title="Account">
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <BootstrapIcon name="person" size={12} color="#666" />
                                  <Typography variant="caption" color="text.secondary">
                                    {event.account.username}
                                  </Typography>
                                </Stack>
                              </Tooltip>
                              <Tooltip title="Location">
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <BootstrapIcon name="geo-alt" size={12} color="#666" />
                                  <Typography variant="caption" color="text.secondary">
                                    {event.context.city}, {event.context.country}
                                  </Typography>
                                </Stack>
                              </Tooltip>
                              <Tooltip title="IP Address">
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                  <BootstrapIcon name="hdd-network" size={12} color="#666" />
                                  <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                    {event.context.ipAddress}
                                  </Typography>
                                </Stack>
                              </Tooltip>
                            </Stack>

                            {/* Detections fired - compact view */}
                            {event.detections.length > 0 && (
                              <Box>
                                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                  {event.detections.map((detection, detIdx) => (
                                    <Tooltip key={detIdx} title={`${detection.name} (${detection.severity})`} placement="top">
                                      <Chip
                                        size="small"
                                        label={detection.name}
                                        sx={{
                                          height: 20,
                                          fontSize: '0.65rem',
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
                                    </Tooltip>
                                  ))}
                                </Stack>
                              </Box>
                            )}
                          </Stack>
                        </Paper>
                      </Box>
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          </Box>

          {/* Selected Event Details */}
          {selectedEvent && (
            <>
              <Divider />
              <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', border: 1, borderColor: 'grey.300' }}>
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                  Selected Event Details
                </Typography>

                <Stack spacing={2}>
                  {/* Event info */}
                  <Box>
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                      <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, fontSize: '0.9rem' }}>
                        {selectedEvent.account.username.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {selectedEvent.account.username}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          {selectedEvent.account.email}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>

                  {/* Detection details */}
                  {selectedEvent.detections.length > 0 && (
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
                        Detections Fired ({selectedEvent.detections.length})
                      </Typography>
                      <Stack spacing={1}>
                        {selectedEvent.detections.map((detection, idx) => (
                          <Paper key={idx} elevation={0} sx={{ p: 1.5, border: 1, borderColor: 'grey.200' }}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: getDetectionSeverityColor(detection.severity) }} />
                              <Typography variant="body2" sx={{ flex: 1, fontWeight: 500 }}>
                                {detection.name}
                              </Typography>
                              <Chip label={detection.severity} size="small" sx={{ height: 18, fontSize: '0.65rem' }} />
                            </Stack>
                          </Paper>
                        ))}
                      </Stack>
                    </Box>
                  )}

                  {/* Network context */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        IP Address
                      </Typography>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 500 }}>
                        {selectedEvent.context.ipAddress}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        ASN / Org
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {selectedEvent.context.asn} / {selectedEvent.context.asnOrg}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Location
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {selectedEvent.context.city}, {selectedEvent.context.country}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Risk Score
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: getSeverityColor(selectedEvent.severity) }}>
                        {selectedEvent.riskScore}/100
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Paper>
            </>
          )}

          {/* Summary footer */}
          <Box sx={{ pt: 2, borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              First event: {firstEventTime.toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Last event: {lastEventTime.toLocaleString()}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};
