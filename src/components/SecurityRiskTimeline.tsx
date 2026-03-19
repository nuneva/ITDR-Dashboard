import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import LinearProgress from '@mui/material/LinearProgress';
import { BootstrapIcon } from '../theme';
import { RankedEvent } from '../data/eventsData';

interface SecurityRiskTimelineProps {
  events: RankedEvent[];
  selectedEventId?: string;
  alertSeverity?: string;
}

type TimeRange = '1hr' | '6hr' | '12hr' | '24hr' | '1week';

interface TimelineEvent {
  id: string;
  timestamp: Date;
  isAlertEvent: boolean;
  alertEvent?: RankedEvent;
  backgroundEventData?: BackgroundEventData;
  eventType: string;
  eventIcon?: string;
  riskLevel: 'none' | 'low' | 'medium' | 'high';
}

interface TimeSlot {
  index: number;
  startTime: Date;
  endTime: Date;
  label: string;
  events: TimelineEvent[];
  alertEvents: TimelineEvent[];
  backgroundEvents: TimelineEvent[];
  riskLevel: 'none' | 'low' | 'medium' | 'high' | 'mixed-low' | 'mixed-high';
}

// Risk level colors - matching reference design
const riskColors = {
  none: { bg: '#E0E0E0', border: '#BDBDBD' },      // grey - no risk
  low: { bg: '#FFB300', border: '#FF8F00' },       // amber/yellow
  medium: { bg: '#FF6D00', border: '#E65100' },    // deep orange
  high: { bg: '#D32F2F', border: '#B71C1C' },      // red
  'mixed-low': { bg: '#FFA726', border: '#FB8C00' },
  'mixed-high': { bg: '#EF5350', border: '#E53935' },
};

// Realistic event counts per time range
const eventCountsPerRange: Record<TimeRange, { background: number; slots: number }> = {
  '1hr': { background: 12, slots: 12 },      // 12 slots (5 min each)
  '6hr': { background: 45, slots: 12 },      // 12 slots (30 min each)
  '12hr': { background: 85, slots: 12 },     // 12 slots (1 hour each)
  '24hr': { background: 150, slots: 24 },    // 24 slots (1 hour each)
  '1week': { background: 800, slots: 14 },   // 14 slots (12 hours each)
};

// Background event types (normal activity) with weights for realistic distribution
const backgroundEventTypes = [
  { type: 'Login Success', weight: 25, icon: 'box-arrow-in-right' },
  { type: 'Session Refresh', weight: 20, icon: 'arrow-repeat' },
  { type: 'Token Refresh', weight: 15, icon: 'key' },
  { type: 'MFA Verification', weight: 10, icon: 'shield-check' },
  { type: 'Profile View', weight: 8, icon: 'person' },
  { type: 'Settings Access', weight: 6, icon: 'gear' },
  { type: 'Password Check', weight: 5, icon: 'lock' },
  { type: 'API Call', weight: 5, icon: 'code' },
  { type: 'Logout', weight: 4, icon: 'box-arrow-right' },
  { type: 'Keep Alive', weight: 2, icon: 'heart-pulse' },
];

// Helper to pick weighted random event type
function pickWeightedEventType() {
  const totalWeight = backgroundEventTypes.reduce((sum, e) => sum + e.weight, 0);
  let random = Math.random() * totalWeight;
  for (const eventType of backgroundEventTypes) {
    random -= eventType.weight;
    if (random <= 0) return eventType;
  }
  return backgroundEventTypes[0];
}

// Note: User data for background events is now extracted from the alert's account
// to ensure consistency - all events in the alert details view belong to the same user

// Realistic locations - weighted toward Japan
const bgLocations = [
  { city: 'Tokyo', country: 'Japan', countryCode: 'JP', weight: 35, timezone: 'JST' },
  { city: 'Osaka', country: 'Japan', countryCode: 'JP', weight: 15, timezone: 'JST' },
  { city: 'Yokohama', country: 'Japan', countryCode: 'JP', weight: 8, timezone: 'JST' },
  { city: 'Nagoya', country: 'Japan', countryCode: 'JP', weight: 7, timezone: 'JST' },
  { city: 'Sapporo', country: 'Japan', countryCode: 'JP', weight: 5, timezone: 'JST' },
  { city: 'Fukuoka', country: 'Japan', countryCode: 'JP', weight: 5, timezone: 'JST' },
  { city: 'Kobe', country: 'Japan', countryCode: 'JP', weight: 4, timezone: 'JST' },
  { city: 'Kyoto', country: 'Japan', countryCode: 'JP', weight: 4, timezone: 'JST' },
  { city: 'Kawasaki', country: 'Japan', countryCode: 'JP', weight: 3, timezone: 'JST' },
  { city: 'Sendai', country: 'Japan', countryCode: 'JP', weight: 3, timezone: 'JST' },
  { city: 'Singapore', country: 'Singapore', countryCode: 'SG', weight: 2, timezone: 'SGT' },
  { city: 'Seoul', country: 'South Korea', countryCode: 'KR', weight: 2, timezone: 'KST' },
  { city: 'Hong Kong', country: 'China', countryCode: 'HK', weight: 2, timezone: 'HKT' },
  { city: 'Los Angeles', country: 'United States', countryCode: 'US', weight: 2, timezone: 'PST' },
  { city: 'New York', country: 'United States', countryCode: 'US', weight: 2, timezone: 'EST' },
  { city: 'London', country: 'United Kingdom', countryCode: 'GB', weight: 1, timezone: 'GMT' },
];

function pickWeightedLocation() {
  const totalWeight = bgLocations.reduce((sum, l) => sum + l.weight, 0);
  let random = Math.random() * totalWeight;
  for (const loc of bgLocations) {
    random -= loc.weight;
    if (random <= 0) return loc;
  }
  return bgLocations[0];
}

// Realistic devices
const bgDevices = [
  { device: 'iPhone 15 Pro', os: 'iOS 17.2', browser: 'Safari 17.2', weight: 25 },
  { device: 'iPhone 14', os: 'iOS 17.1', browser: 'Safari 17.1', weight: 15 },
  { device: 'iPhone 13', os: 'iOS 16.7', browser: 'Safari 16.6', weight: 10 },
  { device: 'Samsung Galaxy S24', os: 'Android 14', browser: 'Chrome Mobile 120', weight: 12 },
  { device: 'Samsung Galaxy S23', os: 'Android 14', browser: 'Chrome Mobile 119', weight: 8 },
  { device: 'Google Pixel 8', os: 'Android 14', browser: 'Chrome Mobile 120', weight: 5 },
  { device: 'MacBook Pro', os: 'macOS Sonoma', browser: 'Chrome 120', weight: 8 },
  { device: 'MacBook Air', os: 'macOS Sonoma', browser: 'Safari 17.2', weight: 6 },
  { device: 'Windows PC', os: 'Windows 11', browser: 'Chrome 120', weight: 7 },
  { device: 'Windows PC', os: 'Windows 11', browser: 'Edge 120', weight: 4 },
];

function pickWeightedDevice() {
  const totalWeight = bgDevices.reduce((sum, d) => sum + d.weight, 0);
  let random = Math.random() * totalWeight;
  for (const dev of bgDevices) {
    random -= dev.weight;
    if (random <= 0) return dev;
  }
  return bgDevices[0];
}

// Generate realistic IP addresses
function generateRealisticIP(location: typeof bgLocations[0]): string {
  // Japanese IP ranges tend to start with certain prefixes
  if (location.countryCode === 'JP') {
    const jpPrefixes = ['126.', '133.', '153.', '157.', '163.', '182.', '202.', '210.', '219.', '220.'];
    const prefix = jpPrefixes[Math.floor(Math.random() * jpPrefixes.length)];
    return `${prefix}${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
  }
  // Generic IP for other locations
  return `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
}

// Japanese ISPs/ASNs
const japaneseASNs = [
  { asn: 'AS2516', org: 'NTT DOCOMO' },
  { asn: 'AS9605', org: 'NTT DOCOMO' },
  { asn: 'AS17676', org: 'SoftBank Corp' },
  { asn: 'AS2527', org: 'KDDI Corporation' },
  { asn: 'AS4713', org: 'NTT Communications' },
  { asn: 'AS9617', org: 'Rakuten Mobile' },
  { asn: 'AS2518', org: 'BIGLOBE Inc.' },
  { asn: 'AS7679', org: 'QTnet Inc.' },
];

// Background event full data structure
interface BackgroundEventData {
  id: string;
  eventType: { type: string; icon: string };
  timestamp: Date;
  user: {
    id: string;
    username: string;
    email: string;
    servicePlan: string;
  };
  location: {
    city: string;
    country: string;
    countryCode: string;
  };
  device: {
    device: string;
    os: string;
    browser: string;
  };
  network: {
    ipAddress: string;
    asn: string;
    asnOrg: string;
  };
  sessionDuration?: string;
  requestLatency?: string;
}

// Detection severity weights for risk calculation
const detectionWeights: Record<string, number> = {
  // High severity detections (weight 3)
  'impossible_travel': 3,
  'fast_travel': 3,
  'new_device_new_ip': 3,
  'multiple_failed_attempts': 3,
  'credential_stuffing_pattern': 3,
  'brute_force': 3,
  
  // Medium severity detections (weight 2)
  'vpn_tor_usage': 2,
  'location_change': 2,
  'new_device': 2,
  'unusual_time': 2,
  'session_anomaly': 2,
  'mfa_bypass_attempt': 2,
  
  // Low severity detections (weight 1)
  'new_ip': 1,
  'new_browser': 1,
  'missing_user_agent': 1,
  'passkey_sync': 1,
  'device_change': 1,
};

// Calculate risk level for an event based on its detections and alert severity
function calculateEventRiskLevel(
  detections: { id: string; name: string; severity: string }[],
  alertSeverity: string,
  eventIndex: number,
  totalEvents: number
): 'high' | 'medium' | 'low' {
  if (!detections || detections.length === 0) return 'low';
  
  // Calculate weighted score from detections
  let totalWeight = 0;
  let maxWeight = 0;
  
  detections.forEach(d => {
    const weight = detectionWeights[d.id] || 
      (d.severity?.includes('high') ? 3 : d.severity?.includes('medium') ? 2 : 1);
    totalWeight += weight;
    maxWeight = Math.max(maxWeight, weight);
  });
  
  // Calculate average weight
  const avgWeight = totalWeight / detections.length;
  
  // Base risk score (0-3 scale)
  const baseScore = maxWeight * 0.6 + avgWeight * 0.4;
  
  // For Medium risk alerts: enforce a distribution
  // - At most 1 high risk event (if any)
  // - Mostly medium risk events
  // - Some low risk events
  if (alertSeverity === 'Medium') {
    // Distribute events: first might be medium-high, rest are medium/low
    if (eventIndex === 0 && baseScore >= 2.5) {
      return 'medium'; // Cap the highest at medium for medium alerts
    } else if (baseScore >= 2.0) {
      return 'medium';
    } else if (baseScore >= 1.5) {
      return eventIndex < totalEvents / 2 ? 'medium' : 'low';
    }
    return 'low';
  }
  
  // For Low risk alerts: mostly low, maybe one medium
  if (alertSeverity === 'Low') {
    if (eventIndex === 0 && baseScore >= 2.0) {
      return 'medium'; // At most one medium
    }
    return baseScore >= 1.8 ? 'low' : 'low';
  }
  
  // For High/Critical risk alerts: allow full distribution
  if (baseScore >= 2.5) return 'high';
  if (baseScore >= 1.8) return 'medium';
  return 'low';
}

function SecurityRiskTimeline({ events, selectedEventId, alertSeverity = 'Medium' }: SecurityRiskTimelineProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('24hr');

  // Exact duration (ms) for each selectable time range
  const timeRangeMs: Record<TimeRange, number> = {
    '1hr':    1 * 60 * 60 * 1000,
    '6hr':    6 * 60 * 60 * 1000,
    '12hr':  12 * 60 * 60 * 1000,
    '24hr':  24 * 60 * 60 * 1000,
    '1week':  7 * 24 * 60 * 60 * 1000,
  };

  // Generate timeline - fixed-width slots spanning exactly the selected window
  const { timeSlots, defaultSelectedIndex } = useMemo(() => {
    const config = eventCountsPerRange[timeRange];
    const windowMs = timeRangeMs[timeRange];

    // Determine the true span of all alert events so none fall outside the window.
    const alertTimes = events.map(e => new Date(e.timestamp).getTime());
    const firstAlertMs = alertTimes.length > 0 ? Math.min(...alertTimes) : Date.now();
    const lastAlertMs  = alertTimes.length > 0 ? Math.max(...alertTimes) : Date.now();
    const alertSpanMs  = lastAlertMs - firstAlertMs;

    // Effective window: always large enough to contain all alert events with padding.
    // Selected range acts as a minimum — if events span more, the window grows.
    const paddingMs         = Math.max(windowMs * 0.1, alertSpanMs * 0.15);
    const effectiveWindowMs = Math.max(windowMs, alertSpanMs + paddingMs * 2);
    const windowStart = firstAlertMs - paddingMs;

    // ── Alert events (real timestamps, one slot each guaranteed) ─────────────
    const totalEventCount = events.length;
    const alertTimelineEvents: TimelineEvent[] = events.map((e, idx) => ({
      id: e.id,
      timestamp: new Date(e.timestamp),
      isAlertEvent: true,
      alertEvent: e,
      eventType: e.eventTypeLabel || 'Alert Event',
      riskLevel: calculateEventRiskLevel(
        e.detections || [],
        alertSeverity,
        idx,
        totalEventCount,
      ),
    }));

    // ── Background events (uniform across the effective window) ──────────────
    const alertAccount = events.length > 0 && events[0].account ? events[0].account : null;
    const alertUser: BackgroundEventData['user'] = alertAccount
      ? { id: alertAccount.id, username: alertAccount.username, email: alertAccount.email, servicePlan: alertAccount.servicePlan || 'Standard' }
      : { id: 'USR-00001', username: 'unknown.user', email: 'unknown.user@docomo.ne.jp', servicePlan: 'Standard' };

    const alertContext = events.length > 0 && events[0].context ? events[0].context : null;
    const primaryLocation = alertContext
      ? { city: alertContext.city || 'Tokyo', country: alertContext.country || 'Japan', countryCode: alertContext.countryCode || 'JP', weight: 80, timezone: 'JST' }
      : bgLocations[0];

    const backgroundEvents: TimelineEvent[] = Array.from({ length: config.background }, (_, i) => {
      const eventTimestamp = new Date(windowStart + Math.random() * effectiveWindowMs);
      const eventTypeInfo  = pickWeightedEventType();
      const device         = pickWeightedDevice();
      const location       = Math.random() < 0.85 ? primaryLocation : pickWeightedLocation();
      const asn            = location.countryCode === 'JP'
        ? japaneseASNs[Math.floor(Math.random() * japaneseASNs.length)]
        : { asn: `AS${Math.floor(Math.random() * 50000) + 1000}`, org: 'Global ISP' };

      const bgEventData: BackgroundEventData = {
        id: `bg-${i}`,
        eventType: eventTypeInfo,
        timestamp: eventTimestamp,
        user: alertUser,
        location: { city: location.city, country: location.country, countryCode: location.countryCode },
        device:   { device: device.device, os: device.os, browser: device.browser },
        network:  { ipAddress: generateRealisticIP(location), asn: asn.asn, asnOrg: asn.org },
        sessionDuration: eventTypeInfo.type === 'Logout' || eventTypeInfo.type === 'Session Refresh'
          ? `${Math.floor(Math.random() * 120) + 5} min` : undefined,
        requestLatency: ['API Call', 'Token Refresh', 'MFA Verification'].includes(eventTypeInfo.type)
          ? `${Math.floor(Math.random() * 200) + 50}ms` : undefined,
      };

      return {
        id: `bg-${i}`,
        timestamp: eventTimestamp,
        isAlertEvent: false,
        backgroundEventData: bgEventData,
        eventType: eventTypeInfo.type,
        eventIcon: eventTypeInfo.icon,
        riskLevel: 'none' as const,
      };
    });

    // ── One slot per event — every alert event gets its own distinct pill ─────
    // Sort all events chronologically, then map each to its own slot.
    const allEvents = [...alertTimelineEvents, ...backgroundEvents].sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
    );

    const slots: TimeSlot[] = allEvents.map((event, index) => {
      const d    = event.timestamp;
      const h    = d.getHours();
      const h12  = h === 0 ? 12 : h > 12 ? h - 12 : h;
      const ampm = h < 12 ? 'AM' : 'PM';
      const mm   = d.getMinutes().toString().padStart(2, '0');

      return {
        index,
        startTime: d,
        endTime:   d,
        label:     `${h12}:${mm}${ampm}`,
        events:           [event],
        alertEvents:      event.isAlertEvent ? [event] : [],
        backgroundEvents: event.isAlertEvent ? [] : [event],
        riskLevel:        event.riskLevel as TimeSlot['riskLevel'],
      };
    });

    // Default selection: prefer the slot containing the selected event, then
    // the first high-risk slot, then the first slot with any alert event.
    let selectedIdx = -1;
    if (selectedEventId) {
      selectedIdx = slots.findIndex(s => s.alertEvents.some(e => e.id === selectedEventId));
    }
    if (selectedIdx < 0) {
      const highRiskIdx   = slots.findIndex(s => s.riskLevel === 'high');
      const firstAlertIdx = slots.findIndex(s => s.alertEvents.length > 0);
      selectedIdx = highRiskIdx >= 0 ? highRiskIdx : firstAlertIdx >= 0 ? firstAlertIdx : 0;
    }

    return { timeSlots: slots, defaultSelectedIndex: selectedIdx };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, timeRange, selectedEventId, alertSeverity]);

  const [selectedSlot, setSelectedSlot] = useState<number | null>(defaultSelectedIndex);

  // Keep selection on the best slot whenever the time range changes.
  useEffect(() => {
    setSelectedSlot(defaultSelectedIndex);
  }, [defaultSelectedIndex]);

  const handleTimeRangeChange = (_: React.MouseEvent<HTMLElement>, newRange: TimeRange | null) => {
    if (newRange) setTimeRange(newRange);
  };

  const handleSlotClick = (index: number) => {
    setSelectedSlot(selectedSlot === index ? null : index);
  };

  // Keyboard navigation handlers
  const navigateToNextEvent = useCallback((direction: 'left' | 'right', alertsOnly: boolean) => {
    if (timeSlots.length === 0) return;
    
    const currentIndex = selectedSlot ?? -1;
    
    if (alertsOnly) {
      // Shift + Arrow: Navigate only between alert events
      const alertIndices = timeSlots
        .map((slot, idx) => slot.alertEvents.length > 0 ? idx : -1)
        .filter(idx => idx !== -1);
      
      if (alertIndices.length === 0) return;
      
      if (direction === 'right') {
        // Find next alert event
        const nextAlertIdx = alertIndices.find(idx => idx > currentIndex);
        if (nextAlertIdx !== undefined) {
          setSelectedSlot(nextAlertIdx);
        } else {
          // Wrap to first alert
          setSelectedSlot(alertIndices[0]);
        }
      } else {
        // Find previous alert event
        const prevAlertIdx = [...alertIndices].reverse().find(idx => idx < currentIndex);
        if (prevAlertIdx !== undefined) {
          setSelectedSlot(prevAlertIdx);
        } else {
          // Wrap to last alert
          setSelectedSlot(alertIndices[alertIndices.length - 1]);
        }
      }
    } else {
      // Arrow only: Navigate between all events
      if (direction === 'right') {
        const nextIndex = currentIndex + 1;
        if (nextIndex < timeSlots.length) {
          setSelectedSlot(nextIndex);
        } else {
          // Wrap to first
          setSelectedSlot(0);
        }
      } else {
        const prevIndex = currentIndex - 1;
        if (prevIndex >= 0) {
          setSelectedSlot(prevIndex);
        } else {
          // Wrap to last
          setSelectedSlot(timeSlots.length - 1);
        }
      }
    }
  }, [selectedSlot, timeSlots]);

  // Keyboard event listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateToNextEvent('left', e.shiftKey);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateToNextEvent('right', e.shiftKey);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigateToNextEvent]);

  // Flash effect state for event selection
  const [isFlashing, setIsFlashing] = useState(false);
  const prevSelectedSlot = useRef<number | null>(null);

  // Trigger flash when selected slot changes
  useEffect(() => {
    if (selectedSlot !== null && selectedSlot !== prevSelectedSlot.current) {
      setIsFlashing(true);
      const timer = setTimeout(() => setIsFlashing(false), 500);
      prevSelectedSlot.current = selectedSlot;
      return () => clearTimeout(timer);
    }
  }, [selectedSlot]);

  return (
    <Paper 
      elevation={0} 
      sx={{ 
        bgcolor: 'background.paper', 
        borderRadius: 2, 
        border: '1px solid', 
        borderColor: 'grey.200',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
          Security Risk Timeline
        </Typography>
        
        {/* Time range toggle */}
        <ToggleButtonGroup
          value={timeRange}
          exclusive
          onChange={handleTimeRangeChange}
          size="small"
          sx={{
            '& .MuiToggleButton-root': {
              textTransform: 'none',
              px: 2,
              py: 0.5,
              fontSize: '0.85rem',
              fontWeight: 500,
              color: 'text.secondary',
              borderColor: 'grey.300',
              bgcolor: 'background.paper',
              '&.Mui-selected': {
                bgcolor: 'grey.200',
                color: 'text.primary',
                fontWeight: 600,
                '&:hover': { bgcolor: 'grey.300' },
              },
              '&:hover': { bgcolor: 'grey.100' },
            },
          }}
        >
          <ToggleButton value="1hr">1hr</ToggleButton>
          <ToggleButton value="6hr">6hr</ToggleButton>
          <ToggleButton value="12hr">12hr</ToggleButton>
          <ToggleButton value="24hr">24hr</ToggleButton>
          <ToggleButton value="1week">1 week</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Timeline */}
      <Box sx={{ px: 3, pb: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', minWidth: 45 }}>
            Today
          </Typography>
          <Box sx={{ flex: 1, display: 'flex', gap: '2px' }}>
            {timeSlots.map((slot, index) => {
              const event = slot.events[0];
              const isAlertEvent = event?.isAlertEvent;
              return (
                <Tooltip
                  key={index}
                  title={
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        {isAlertEvent ? `Alert Event: ${event.eventType}` : event?.eventType || 'Event'}
                      </Typography>
                      <br />
                      <Typography variant="caption">{slot.label}</Typography>
                      {isAlertEvent && (
                        <>
                          <br />
                          <Typography variant="caption" sx={{ color:
                            slot.riskLevel === 'high' ? '#ff6b6b' :
                            slot.riskLevel === 'medium' ? '#ffa94d' :
                            slot.riskLevel === 'low' ? '#ffd43b' : '#adb5bd'
                          }}>
                            {slot.riskLevel.charAt(0).toUpperCase() + slot.riskLevel.slice(1)} Risk
                          </Typography>
                        </>
                      )}
                    </Box>
                  }
                  arrow
                >
                  <Box
                    onClick={() => handleSlotClick(index)}
                    sx={{
                      flex: 1,
                      height: 20,
                      bgcolor: riskColors[slot.riskLevel].bg,
                      borderRadius: 10,
                      cursor: 'pointer',
                      outline: selectedSlot === index ? '3px solid' : 'none',
                      outlineColor: 'primary.main',
                      outlineOffset: 1,
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        filter: 'brightness(1.1)',
                        transform: 'scaleY(1.2)',
                      },
                    }}
                  />
                </Tooltip>
              );
            })}
          </Box>
        </Stack>

        {/* Time labels */}
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mt: 0.5 }}>
          <Box sx={{ minWidth: 45 }} />
          <Box sx={{ flex: 1, display: 'flex', gap: '2px' }}>
            {timeSlots.map((slot, index) => (
              <Typography
                key={index}
                variant="caption"
                sx={{
                  flex: 1,
                  textAlign: 'center',
                  color: 'text.secondary',
                  fontSize: '0.65rem',
                  transform: 'rotate(-45deg)',
                  transformOrigin: 'center top',
                  mt: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                {slot.label}
              </Typography>
            ))}
          </Box>
        </Stack>
      </Box>

      {/* Legend */}
      <Box sx={{ px: 3, pb: 3, pt: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap>
          <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: riskColors.none.bg }} />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>No Risk</Typography>
            </Stack>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: riskColors.low.bg }} />
              <Typography variant="caption" sx={{ color: '#FF8F00', fontWeight: 500 }}>Low Risk</Typography>
            </Stack>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: riskColors.medium.bg }} />
              <Typography variant="caption" sx={{ color: '#E65100', fontWeight: 500 }}>Medium Risk</Typography>
            </Stack>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: riskColors.high.bg }} />
              <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 500 }}>High Risk</Typography>
            </Stack>
          </Stack>
          
          {/* Keyboard shortcuts hint */}
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.7rem' }}>
              <Box component="span" sx={{ bgcolor: 'grey.100', px: 0.75, py: 0.25, borderRadius: 0.5, fontFamily: 'monospace', mr: 0.5 }}>←</Box>
              <Box component="span" sx={{ bgcolor: 'grey.100', px: 0.75, py: 0.25, borderRadius: 0.5, fontFamily: 'monospace' }}>→</Box>
              {' '}Navigate
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.7rem' }}>
              <Box component="span" sx={{ bgcolor: 'grey.100', px: 0.75, py: 0.25, borderRadius: 0.5, fontFamily: 'monospace', mr: 0.5 }}>⇧</Box>
              +
              <Box component="span" sx={{ bgcolor: 'grey.100', px: 0.75, py: 0.25, borderRadius: 0.5, fontFamily: 'monospace', mx: 0.5 }}>←</Box>
              <Box component="span" sx={{ bgcolor: 'grey.100', px: 0.75, py: 0.25, borderRadius: 0.5, fontFamily: 'monospace' }}>→</Box>
              {' '}Alerts only
            </Typography>
          </Stack>
        </Stack>
      </Box>

      {/* Event Details Section - Alert Events */}
      {selectedSlot !== null && timeSlots[selectedSlot]?.alertEvents.length > 0 && (
        <EventDetails 
          event={timeSlots[selectedSlot].alertEvents[0].alertEvent!} 
          riskLevel={timeSlots[selectedSlot].riskLevel}
          displayTimestamp={timeSlots[selectedSlot].alertEvents[0].timestamp}
          isFlashing={isFlashing}
        />
      )}
      
      {/* Event Details Section - Background Events */}
      {selectedSlot !== null && timeSlots[selectedSlot]?.alertEvents.length === 0 && timeSlots[selectedSlot]?.backgroundEvents.length > 0 && (
        <BackgroundEventDetails 
          event={timeSlots[selectedSlot].backgroundEvents[0]} 
          isFlashing={isFlashing}
        />
      )}
    </Paper>
  );
}

// Event Details Component
interface EventDetailsProps {
  event: RankedEvent;
  riskLevel: string;
  displayTimestamp?: Date;
  isFlashing?: boolean;
}

function EventDetails({ event, riskLevel, displayTimestamp, isFlashing }: EventDetailsProps) {
  const getRiskColor = () => {
    switch (riskLevel) {
      case 'high': return { bg: 'error.main', text: 'white' };
      case 'medium': return { bg: 'warning.main', text: 'white' };
      case 'low': return { bg: '#FFB300', text: 'text.primary' };
      default: return { bg: 'grey.400', text: 'white' };
    }
  };

  const riskColorScheme = getRiskColor();
  // Use displayTimestamp if provided, otherwise fall back to event.timestamp
  const eventDate = displayTimestamp || new Date(event.timestamp);
  const formattedDate = eventDate.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  // Generate mock data for the event details
  // Use type assertion for optional context properties
  const ctx = event.context as unknown as Record<string, unknown> | undefined;
  
  const mockData = {
    user: {
      name: event.account?.username || 'Unknown User',
      email: event.account?.email || '—',
    },
    device: {
      type: (ctx?.deviceType as string) || 'Mobile',
      os: (ctx?.os as string) || '—',
    },
    auth: {
      type: event.context?.authType || '—',
      outcome: event.context?.authOutcome || '—',
    },
    network: {
      ip: event.context?.ipAddress || '—',
      country: event.context?.country || '—',
      isp: event.context?.isp || '—',
      asn: event.context?.asn || '—',
      reputationScore: (ctx?.ipReputationScore as number) || 50,
      vpnDetected: event.context?.isVpn || false,
      proxyDetected: event.context?.isProxy || false,
      torDetected: event.context?.isTor || false,
      hostingProvider: event.context?.isDataCenter || false,
      mobileNetwork: false,
      satellite: false,
    },
    geolocation: {
      location: `${event.context?.city || '—'}, ${event.context?.country || '—'}`,
      coordinates: (ctx?.coordinates as string) || '—',
      accuracy: '—',
      highRisk: false,
    },
    userAgent: {
      os: (ctx?.os as string) || '—',
      brand: (ctx?.browser as string) || event.context?.browser || '—',
      version: '—',
      timezone: '—',
    },
    additionalNetwork: {
      companyName: event.context?.asnOrg || '—',
      companyDomain: '—',
      companyType: '—',
      asNumber: event.context?.asn || '—',
      asOrganization: event.context?.asnOrg || '—',
      ipBlock: '—',
      asType: '—',
      mobileNetwork: false,
      networkIndicators: [],
    },
  };

  // Generate event description
  const eventDescription = `${event.eventTypeLabel || 'Authentication event'} detected for ${mockData.user.name} in ${mockData.geolocation.location}. ${event.detections?.map(d => d.name).join(', ') || 'Multiple signals detected'}.`;

  return (
    <Box sx={{ borderTop: '1px solid', borderColor: 'grey.200' }}>
      {/* Event Header - Two Containers Side by Side */}
      <Box sx={{ p: 3, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'grey.200' }}>
        <Stack direction="row" spacing={4} alignItems="flex-start">
          {/* Container 1: Event ID & Date */}
          <Paper 
            elevation={0} 
            sx={{ 
              p: 2.5, 
              border: '1px solid', 
              borderColor: 'grey.200', 
              borderRadius: 2,
              bgcolor: isFlashing ? 'grey.200' : 'background.paper',
              minWidth: 200,
              transition: 'background-color 0.5s ease-out',
            }}
          >
            <Typography variant="h5" sx={{ fontSize: '1.25rem', fontWeight: 700, color: 'text.primary' }}>
              {event.id}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.secondary', mt: 0.5 }}>
              {formattedDate}
            </Typography>
          </Paper>
          
          {/* Container 2: Event Type, Risk & Description */}
          <Paper 
            elevation={0} 
            sx={{ 
              p: 2.5, 
              border: '1px solid', 
              borderColor: 'grey.200', 
              borderRadius: 2,
              bgcolor: isFlashing ? 'grey.200' : 'background.paper',
              flex: 1,
              transition: 'background-color 0.5s ease-out',
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {event.eventTypeLabel || 'Security Event'}
              </Typography>
              <Chip 
                label={`${riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)} Risk`}
                size="small"
                sx={{ 
                  bgcolor: riskColorScheme.bg, 
                  color: riskColorScheme.text,
                  fontWeight: 700,
                  fontSize: '0.7rem',
                }}
              />
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
              {eventDescription}
            </Typography>
          </Paper>
        </Stack>
      </Box>

      {/* Detections Triggered - Compact Inline */}
      {event.detections && event.detections.length > 0 && (
        <Box sx={{ px: 3, py: 1.5, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'grey.200' }}>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <BootstrapIcon name="exclamation-diamond" size={14} color="#666" />
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                Detections ({event.detections.length}):
              </Typography>
            </Stack>
            {event.detections.map((detection, idx) => {
              const detectionWeight = detectionWeights[detection.id] || 1;
              const severityLabel = detectionWeight >= 3 ? 'High' : detectionWeight >= 2 ? 'Medium' : 'Low';
              
              // Get detection description
              const getDescription = () => {
                switch (detection.id) {
                  case 'impossible_travel': return 'Login from physically impossible location given travel time';
                  case 'fast_travel': return `Rapid location change. Previous: ${(ctx?.previousLocation as string) || 'Unknown'}`;
                  case 'new_device_new_ip': return 'First access from new device + new IP combination';
                  case 'brute_force': return 'Multiple failed auth attempts in short window';
                  case 'credential_stuffing_pattern': return 'Pattern consistent with credential stuffing';
                  case 'multiple_failed_attempts': return 'Repeated failed logins before success';
                  case 'vpn_tor_usage': return 'Access from VPN or Tor exit node';
                  case 'location_change': return `Location changed from ${(ctx?.previousLocation as string) || 'previous session'}`;
                  case 'new_device': return 'First-time auth from this device';
                  case 'unusual_time': return 'Auth outside typical usage hours';
                  case 'session_anomaly': return 'Unusual session behavior detected';
                  case 'mfa_bypass_attempt': return 'Potential MFA bypass attempt';
                  case 'new_ip': return `First login from IP ${(ctx?.ip as string) || 'Unknown'}`;
                  case 'new_browser': return 'First login from this browser';
                  case 'missing_user_agent': return 'Request without valid user agent';
                  case 'passkey_sync': return 'Passkey sync activity detected';
                  case 'device_change': return 'Device characteristics changed';
                  default: return detection.name;
                }
              };
              
              return (
                <Tooltip 
                  key={idx}
                  title={
                    <Box sx={{ p: 0.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
                        {detection.name}
                      </Typography>
                      <Typography variant="caption" sx={{ display: 'block', opacity: 0.9 }}>
                        Severity: {severityLabel}
                      </Typography>
                      <Typography variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.85 }}>
                        {getDescription()}
                      </Typography>
                    </Box>
                  }
                  arrow
                  placement="top"
                >
                  <Chip
                    size="small"
                    label={
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <BootstrapIcon 
                          name="shield-exclamation" 
                          size={10} 
                          color="#666" 
                        />
                        <span>{detection.name}</span>
                      </Stack>
                    }
                    sx={{
                      height: 24,
                      fontSize: '0.7rem',
                      fontWeight: 500,
                      bgcolor: 'grey.100',
                      color: 'text.primary',
                      border: '1px solid',
                      borderColor: 'grey.300',
                      cursor: 'pointer',
                      '&:hover': {
                        bgcolor: 'grey.200',
                        borderColor: 'grey.400',
                      },
                    }}
                  />
                </Tooltip>
              );
            })}
          </Stack>
        </Box>
      )}

      {/* User / Device / Authentication Row */}
      <Box sx={{ p: 3 }}>
        <Grid container spacing={2}>
          {/* User Card */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="person" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Account</Typography>
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.9rem' }}>
                  {mockData.user.name.charAt(0)}
                </Avatar>
                <Box>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{mockData.user.name}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="envelope" size={12} color="#999" />
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{mockData.user.email}</Typography>
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* Device Card */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="laptop" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Device</Typography>
              </Stack>
              <Stack spacing={1}>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Device Type</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.device.type}</Typography>
                  </Stack>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Operating System</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.device.os}</Typography>
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* Authentication Card */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="shield-check" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Authentication Factors</Typography>
              </Stack>
              <Stack spacing={1}>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Authentication Type</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={14} color="#D32F2F" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.auth.type}</Typography>
                  </Stack>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Authentication Outcome</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center"
                      sx={{
                        display: 'inline-flex',
                        px: 0.75, py: '3px', borderRadius: 0.75,
                        bgcolor: mockData.auth.outcome === 'Success' ? 'success.50' : '#FFEBEE',
                      }}>
                      <BootstrapIcon
                        name={mockData.auth.outcome === 'Success' ? 'check-circle-fill' : 'x-circle-fill'}
                        size={11}
                        color={mockData.auth.outcome === 'Success' ? '#0B6B38' : '#B71C1C'}
                      />
                      <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: mockData.auth.outcome === 'Success' ? 'success.dark' : '#B71C1C', lineHeight: 1 }}>
                        {mockData.auth.outcome}
                      </Typography>
                    </Stack>
                  </Box>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* Network Intelligence / Geolocation Row */}
      <Box sx={{ px: 3, pb: 3 }}>
        <Grid container spacing={2}>
          {/* Network Intelligence */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="wifi" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Network Intelligence</Typography>
              </Stack>
              
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Current IP Address</Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={14} color="#D32F2F" />
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'error.main' }}>{mockData.network.ip}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Country</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.network.country}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>ISP</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.network.isp}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>ASN</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.network.asn}</Typography>
                </Grid>
              </Grid>

              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>IP Reputation</Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>Reputation Score</Typography>
                  <Box sx={{ flex: 1 }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={mockData.network.reputationScore} 
                      sx={{ 
                        height: 6, 
                        borderRadius: 3,
                        bgcolor: 'grey.200',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: mockData.network.reputationScore > 70 ? 'success.main' : mockData.network.reputationScore > 40 ? 'warning.main' : 'error.main',
                        }
                      }}
                    />
                  </Box>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: mockData.network.reputationScore > 70 ? 'success.main' : mockData.network.reputationScore > 40 ? 'warning.main' : 'error.main' }}>
                    {mockData.network.reputationScore}/100
                  </Typography>
                </Stack>
              </Box>

              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>Detection Status</Typography>
                <Grid container spacing={1} sx={{ mt: 0.5 }}>
                  <Grid size={{ xs: 4 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <BootstrapIcon name={mockData.network.vpnDetected ? "x-circle" : "check-circle"} size={12} color={mockData.network.vpnDetected ? "#D32F2F" : "#0D8043"} />
                      <Typography variant="caption">VPN Detection</Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: mockData.network.vpnDetected ? 'error.main' : 'success.main', ml: 2.25 }}>
                      {mockData.network.vpnDetected ? 'Yes' : 'No'}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <BootstrapIcon name={mockData.network.torDetected ? "x-circle" : "check-circle"} size={12} color={mockData.network.torDetected ? "#D32F2F" : "#0D8043"} />
                      <Typography variant="caption">Tor Detection</Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: mockData.network.torDetected ? 'error.main' : 'success.main', ml: 2.25 }}>
                      {mockData.network.torDetected ? 'Yes' : 'No'}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <BootstrapIcon name={mockData.network.hostingProvider ? "x-circle" : "check-circle"} size={12} color={mockData.network.hostingProvider ? "#D32F2F" : "#0D8043"} />
                      <Typography variant="caption">Hosting Provider</Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: mockData.network.hostingProvider ? 'error.main' : 'success.main', ml: 2.25 }}>
                      {mockData.network.hostingProvider ? 'Yes' : 'No'}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <BootstrapIcon name={mockData.network.proxyDetected ? "x-circle" : "check-circle"} size={12} color={mockData.network.proxyDetected ? "#D32F2F" : "#0D8043"} />
                      <Typography variant="caption">Proxy</Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: mockData.network.proxyDetected ? 'error.main' : 'success.main', ml: 2.25 }}>
                      {mockData.network.proxyDetected ? 'Yes' : 'No'}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <BootstrapIcon name={mockData.network.mobileNetwork ? "check-circle" : "x-circle"} size={12} color={mockData.network.mobileNetwork ? "#0D8043" : "#D32F2F"} />
                      <Typography variant="caption">Mobile Network</Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: mockData.network.mobileNetwork ? 'success.main' : 'error.main', ml: 2.25 }}>
                      {mockData.network.mobileNetwork ? 'Yes' : 'No'}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <BootstrapIcon name={mockData.network.satellite ? "x-circle" : "check-circle"} size={12} color={mockData.network.satellite ? "#D32F2F" : "#0D8043"} />
                      <Typography variant="caption">Satellite</Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: mockData.network.satellite ? 'error.main' : 'success.main', ml: 2.25 }}>
                      {mockData.network.satellite ? 'Yes' : 'No'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>

          {/* Geolocation Intelligence */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="globe" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Geolocation Intelligence</Typography>
              </Stack>
              
              {/* Map Placeholder */}
              <Box sx={{ 
                height: 120, 
                bgcolor: 'grey.100', 
                borderRadius: 1, 
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid',
                borderColor: 'grey.300',
              }}>
                <Stack alignItems="center" spacing={0.5}>
                  <BootstrapIcon name="geo-alt" size={24} color="#999" />
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Map View</Typography>
                </Stack>
              </Box>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Current Location</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={14} color="#D32F2F" />
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'error.main' }}>{mockData.geolocation.location}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Coordinates</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={14} color="#D32F2F" />
                    <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>{mockData.geolocation.coordinates}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Location Accuracy</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.geolocation.accuracy}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>High Risk Location</Typography>
                  <Chip 
                    label={mockData.geolocation.highRisk ? 'Yes' : 'No'} 
                    size="small"
                    color={mockData.geolocation.highRisk ? 'error' : 'success'}
                    sx={{ fontSize: '0.7rem', height: 20 }}
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* User Agent / Additional Network Data Row */}
      <Box sx={{ px: 3, pb: 3 }}>
        <Grid container spacing={2}>
          {/* User Agent */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="display" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>User Agent</Typography>
              </Stack>
              
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Operating System</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.userAgent.os}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>User Agent Brand</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.userAgent.brand}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>User Agent Version</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{mockData.userAgent.version}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Timezone</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={14} color="#D32F2F" />
                    <Typography variant="body2" sx={{ fontWeight: 500, color: 'error.main' }}>{mockData.userAgent.timezone}</Typography>
                  </Stack>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Additional Network Data */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="hdd-network" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Additional Network Data</Typography>
              </Stack>
              
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Company Name</Typography>
                  <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <BootstrapIcon name="exclamation-triangle" size={12} color="#D32F2F" />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>{mockData.additionalNetwork.companyName}</Typography>
                    </Stack>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Company Domain</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={12} color="#D32F2F" />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{mockData.additionalNetwork.companyDomain}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Company Type</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={12} color="#D32F2F" />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{mockData.additionalNetwork.companyType}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>AS Number</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={12} color="#D32F2F" />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{mockData.additionalNetwork.asNumber}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>AS Organization</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={12} color="#D32F2F" />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{mockData.additionalNetwork.asOrganization}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>IP Block</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>{mockData.additionalNetwork.ipBlock}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>AS Type</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="exclamation-triangle" size={12} color="#D32F2F" />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{mockData.additionalNetwork.asType}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Mobile Network</Typography>
                  <Chip 
                    label={mockData.additionalNetwork.mobileNetwork ? 'Yes' : 'No'} 
                    size="small"
                    sx={{ fontSize: '0.65rem', height: 18 }}
                  />
                </Grid>
              </Grid>

              {mockData.network.vpnDetected && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>Network Type Indicators</Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                    <Chip label="VPN" size="small" color="warning" sx={{ fontSize: '0.65rem', height: 20 }} />
                  </Stack>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

// Background Event Details Component
interface BackgroundEventDetailsProps {
  event: TimelineEvent;
  isFlashing?: boolean;
}

function BackgroundEventDetails({ event, isFlashing }: BackgroundEventDetailsProps) {
  const bgData = event.backgroundEventData;
  
  if (!bgData) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          No details available for this event
        </Typography>
      </Box>
    );
  }

  const formattedDate = bgData.timestamp.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  // Get icon for the event type
  const getEventIcon = (iconName: string) => (
    <Box 
      sx={{ 
        width: 36, 
        height: 36, 
        borderRadius: 2, 
        bgcolor: 'success.50', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}
    >
      <BootstrapIcon name={iconName} size={18} color="#0B6B38" />
    </Box>
  );

  return (
    <Box sx={{ borderTop: '1px solid', borderColor: 'grey.200' }}>
      {/* Event Header */}
      <Box sx={{ p: 3, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'grey.200' }}>
        <Stack direction="row" spacing={4} alignItems="flex-start">
          {/* Container 1: Event ID & Date */}
          <Paper 
            elevation={0} 
            sx={{ 
              p: 2.5, 
              border: '1px solid', 
              borderColor: 'grey.200', 
              borderRadius: 2,
              bgcolor: isFlashing ? 'grey.200' : 'background.paper',
              minWidth: 200,
              transition: 'background-color 0.5s ease-out',
            }}
          >
            <Typography variant="h5" sx={{ fontSize: '1.25rem', fontWeight: 700, color: 'text.primary' }}>
              {bgData.id.toUpperCase()}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.secondary', mt: 0.5 }}>
              {formattedDate}
            </Typography>
          </Paper>
          
          {/* Container 2: Event Type & Status */}
          <Paper 
            elevation={0} 
            sx={{ 
              p: 2.5, 
              border: '1px solid', 
              borderColor: 'grey.200', 
              borderRadius: 2,
              bgcolor: isFlashing ? 'grey.200' : 'background.paper',
              flex: 1,
              transition: 'background-color 0.5s ease-out',
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              {getEventIcon(bgData.eventType.icon)}
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
                {bgData.eventType.type}
              </Typography>
              <Chip 
                label="Normal Activity"
                size="small"
                sx={{ 
                  bgcolor: 'success.50',
                  color: 'success.dark',
                  fontWeight: 600,
                  fontSize: '0.7rem',
                }}
              />
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
              {bgData.eventType.type} for {bgData.user.username} from {bgData.location.city}, {bgData.location.country}.
              {bgData.sessionDuration && ` Session duration: ${bgData.sessionDuration}.`}
              {bgData.requestLatency && ` Request latency: ${bgData.requestLatency}.`}
            </Typography>
          </Paper>
        </Stack>
      </Box>

      {/* Main Content */}
      <Box sx={{ p: 3 }}>
        <Grid container spacing={2}>
          {/* User Info */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="person" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Account</Typography>
              </Stack>
              
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Username</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{bgData.user.username}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Email</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{bgData.user.email}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Service Plan</Typography>
                  <Chip 
                    label={bgData.user.servicePlan} 
                    size="small" 
                    sx={{ 
                      bgcolor: bgData.user.servicePlan === 'Premium' ? 'warning.50' : bgData.user.servicePlan === 'Business' ? 'info.50' : 'grey.100',
                      color: bgData.user.servicePlan === 'Premium' ? 'warning.dark' : bgData.user.servicePlan === 'Business' ? 'info.dark' : 'text.secondary',
                      fontSize: '0.7rem', 
                      height: 20 
                    }} 
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>User ID</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>{bgData.user.id}</Typography>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Device Info */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="phone" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Device</Typography>
              </Stack>
              
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Device</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{bgData.device.device}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Operating System</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{bgData.device.os}</Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Browser</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="check-circle" size={14} color="#0D8043" />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{bgData.device.browser}</Typography>
                  </Stack>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Network & Location Info */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BootstrapIcon name="globe" size={18} color="#666" />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Network & Location</Typography>
              </Stack>
              
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>IP Address</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>{bgData.network.ipAddress}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Location</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box 
                      component="img" 
                      src={`https://flagcdn.com/16x12/${bgData.location.countryCode.toLowerCase()}.png`}
                      alt={bgData.location.country}
                      sx={{ width: 16, height: 12 }}
                    />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {bgData.location.city}, {bgData.location.country}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>ISP / ASN</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{bgData.network.asnOrg}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>{bgData.network.asn}</Typography>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>

        {/* Session Info (if available) */}
        {(bgData.sessionDuration || bgData.requestLatency) && (
          <Paper elevation={0} sx={{ p: 2, mt: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <BootstrapIcon name="clock-history" size={18} color="#666" />
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Session Metrics</Typography>
            </Stack>
            
            <Stack direction="row" spacing={4}>
              {bgData.sessionDuration && (
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Session Duration</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>{bgData.sessionDuration}</Typography>
                </Box>
              )}
              {bgData.requestLatency && (
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Request Latency</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>{bgData.requestLatency}</Typography>
                </Box>
              )}
            </Stack>
          </Paper>
        )}

      </Box>
    </Box>
  );
}

export default SecurityRiskTimeline;

