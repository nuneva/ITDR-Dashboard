import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Box,
  Chip,
  Tooltip,
} from '@mui/material';
import { BootstrapIcon } from '../theme';
import { RankedEvent } from '../data/alertsData';

interface AlertEventsTimelineProps {
  events: RankedEvent[];
  alertTitle: string;
}

export const AlertEventsTimeline: React.FC<AlertEventsTimelineProps> = ({ events }) => {
  // Sort events chronologically
  const sortedEvents = [...events].sort((a, b) =>
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  // Calculate time gaps between events
  const getTimeGap = (index: number): string => {
    if (index === 0) return '';
    const prevTime = new Date(sortedEvents[index - 1].timestamp).getTime();
    const currTime = new Date(sortedEvents[index].timestamp).getTime();
    const diffMs = currTime - prevTime;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours > 0) {
      const remainingMins = diffMins % 60;
      return remainingMins > 0 ? `${diffHours}h ${remainingMins}m` : `${diffHours}h`;
    }
    if (diffMins > 0) return `${diffMins}m`;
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

  // Get detection severity color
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

  // Calculate total time span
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

  return (
    <Card sx={{ mb: 3, borderLeft: 4, borderColor: 'warning.main' }}>
      <CardContent>
        <Stack spacing={3}>
          {/* Header */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
              <BootstrapIcon name="clock-history" size={24} color="#ed6c02" />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Event Timeline
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {sortedEvents.length} event{sortedEvents.length > 1 ? 's' : ''} detected over {getTotalDuration()}
            </Typography>
          </Box>

          {/* Timeline */}
          <Box sx={{ position: 'relative', pl: 4 }}>
            {/* Vertical line */}
            <Box
              sx={{
                position: 'absolute',
                left: 15,
                top: 0,
                bottom: 0,
                width: 2,
                bgcolor: 'grey.300',
              }}
            />

            <Stack spacing={0}>
              {sortedEvents.map((event, index) => {
                const timeGap = getTimeGap(index);
                const eventTime = new Date(event.timestamp);

                return (
                  <Box key={event.id}>
                    {/* Time gap indicator */}
                    {timeGap && (
                      <Box
                        sx={{
                          position: 'relative',
                          py: 1.5,
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <Box
                          sx={{
                            position: 'absolute',
                            left: -44,
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: 'grey.400',
                            border: 2,
                            borderColor: 'background.paper',
                          }}
                        />
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.secondary',
                            fontStyle: 'italic',
                            fontSize: '0.7rem',
                          }}
                        >
                          +{timeGap}
                        </Typography>
                      </Box>
                    )}

                    {/* Event */}
                    <Box
                      sx={{
                        position: 'relative',
                        pb: index === sortedEvents.length - 1 ? 0 : 3,
                      }}
                    >
                      {/* Timeline dot */}
                      <Box
                        sx={{
                          position: 'absolute',
                          left: -48,
                          top: 8,
                          width: 16,
                          height: 16,
                          borderRadius: '50%',
                          bgcolor: getSeverityColor(event.severity),
                          border: 3,
                          borderColor: 'background.paper',
                          zIndex: 1,
                        }}
                      />

                      {/* Event card */}
                      <Box
                        sx={{
                          bgcolor: 'background.paper',
                          border: 2,
                          borderColor: getSeverityColor(event.severity),
                          borderRadius: 2,
                          p: 2,
                          transition: 'all 0.2s',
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
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontFamily: 'monospace',
                                    fontSize: '0.75rem',
                                    color: 'primary.main',
                                    fontWeight: 600,
                                  }}
                                >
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
                              </Box>
                              <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                                {event.eventTypeLabel}
                              </Typography>
                              <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', gap: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <BootstrapIcon name="person" size={12} color="#666" />
                                  <Typography variant="caption" color="text.secondary">
                                    {event.account.username}
                                  </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <BootstrapIcon name="geo-alt" size={12} color="#666" />
                                  <Typography variant="caption" color="text.secondary">
                                    {event.context.city}, {event.context.country}
                                  </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <BootstrapIcon name="hdd-network" size={12} color="#666" />
                                  <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                    {event.context.ipAddress}
                                  </Typography>
                                </Box>
                              </Stack>
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                              <Typography variant="caption" sx={{ fontWeight: 600, display: 'block' }}>
                                {eventTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                                {eventTime.toLocaleDateString()}
                              </Typography>
                            </Box>
                          </Box>

                          {/* Detections fired */}
                          {event.detections.length > 0 && (
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
                                <BootstrapIcon name="shield-exclamation" size={14} color="#666" />
                                <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.7rem', textTransform: 'uppercase' }}>
                                  Detections Fired ({event.detections.length})
                                </Typography>
                              </Box>
                              <Stack spacing={0.75}>
                                {event.detections.map((detection, detIdx) => (
                                  <Tooltip
                                    key={detIdx}
                                    title={`Detection ID: ${detection.id}`}
                                    placement="top"
                                  >
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        px: 1.5,
                                        py: 0.75,
                                        borderRadius: 1,
                                        bgcolor: 'grey.50',
                                        border: 1,
                                        borderColor: 'grey.200',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                          bgcolor: 'grey.100',
                                          borderColor: 'grey.300',
                                        },
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          width: 6,
                                          height: 6,
                                          borderRadius: '50%',
                                          bgcolor: getDetectionSeverityColor(detection.severity),
                                        }}
                                      />
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          flex: 1,
                                          fontSize: '0.75rem',
                                          fontWeight: 500,
                                        }}
                                      >
                                        {detection.name}
                                      </Typography>
                                      <Chip
                                        label={detection.severity}
                                        size="small"
                                        sx={{
                                          height: 18,
                                          fontSize: '0.65rem',
                                          fontWeight: 600,
                                          '& .MuiChip-label': { px: 1 },
                                          bgcolor: `${getDetectionSeverityColor(detection.severity)}10`,
                                          color: getDetectionSeverityColor(detection.severity),
                                        }}
                                      />
                                    </Box>
                                  </Tooltip>
                                ))}
                              </Stack>
                            </Box>
                          )}
                        </Stack>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          </Box>

          {/* Summary footer */}
          <Box
            sx={{
              pt: 2,
              borderTop: 1,
              borderColor: 'divider',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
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
