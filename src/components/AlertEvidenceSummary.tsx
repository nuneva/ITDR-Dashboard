import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import { BootstrapIcon } from '../theme';
import { Alert } from '../data/alertsData';
import { CountryInvestigationModal } from './CountryInvestigationModal';
import { AccountAlertContext } from './AccountAlertContext';

interface AlertEvidenceSummaryProps {
  alert: Alert;
}

// ── Per-event aggregation helpers ─────────────────────────────────────────────

function deriveIps(evs: Alert['events']) {
  const map = new Map<string, { ip: string; country: string; city: string; eventCount: number }>();
  evs.forEach(ev => {
    const ip = ev.context.ipAddress;
    const ex = map.get(ip);
    if (ex) ex.eventCount++;
    else map.set(ip, { ip, country: ev.context.country, city: ev.context.city || '', eventCount: 1 });
  });
  return [...map.values()].sort((a, b) => b.eventCount - a.eventCount);
}

function deriveLocations(evs: Alert['events']) {
  const map = new Map<string, { label: string; eventCount: number }>();
  evs.forEach(ev => {
    const key = `${ev.context.city || ''}|${ev.context.country}`;
    const label = [ev.context.city, ev.context.country].filter(Boolean).join(', ');
    const ex = map.get(key);
    if (ex) ex.eventCount++;
    else map.set(key, { label, eventCount: 1 });
  });
  return [...map.values()].sort((a, b) => b.eventCount - a.eventCount);
}

function deriveNetworkFlags(evs: Alert['events']) {
  return {
    hasVpn: evs.some(ev => ev.context.isVpn || ev.detections?.some(d => d.id === 'vpn_ip_address')),
    hasTor: evs.some(ev => ev.context.isTor || ev.detections?.some(d => d.id === 'tor_ip_address')),
    hasDc: evs.some(ev => ev.context.isDataCenter || ev.detections?.some(d => d.id === 'data_center_ip_address')),
    hasMalicious: evs.some(ev => ev.detections?.some(d => d.id === 'firehol_ip_address')),
  };
}

function deriveDevices(evs: Alert['events']) {
  const map = new Map<string, { label: string; eventCount: number }>();
  evs.forEach(ev => {
    const rawCtx = ev.context as unknown as Record<string, unknown>;
    const device = (rawCtx?.deviceType as string) || ev.context.device || 'Mobile';
    const browser = ev.context.browser || (rawCtx?.browser as string) || '—';
    const os = (rawCtx?.os as string) || '—';
    const key = `${device}|${os}|${browser}`;
    const ex = map.get(key);
    if (ex) ex.eventCount++;
    else map.set(key, { label: `${device} · ${os} · ${browser}`, eventCount: 1 });
  });
  return [...map.values()].sort((a, b) => b.eventCount - a.eventCount);
}

function deriveAuth(evs: Alert['events']) {
  let success = 0, failure = 0;
  evs.forEach(ev => {
    const outcome = ev.context.authOutcome || (ev.eventTypeLabel?.toLowerCase().includes('fail') ? 'Failure' : 'Success');
    if (outcome === 'Failure') failure++;
    else success++;
  });
  return { success, failure };
}

function deriveSignals(evs: Alert['events']) {
  const map = new Map<string, { name: string; severity: string; role?: string; eventCount: number }>();
  evs.forEach(ev => {
    (ev.detections ?? []).forEach(det => {
      const ex = map.get(det.id);
      if (ex) ex.eventCount++;
      else map.set(det.id, { name: det.name, severity: det.severity, role: det.role, eventCount: 1 });
    });
  });
  return [...map.values()].sort((a, b) => {
    if (a.role === 'primary' && b.role !== 'primary') return -1;
    if (b.role === 'primary' && a.role !== 'primary') return 1;
    return b.eventCount - a.eventCount;
  });
}

// ── Sub-components ────────────────────────────────────────────────────────────

const SECTION_LABEL_SX = {
  fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase' as const,
  letterSpacing: 0.7, color: 'text.secondary',
};

function NetworkSection({ ips, locations, flags, onCountryClick }: {
  ips: ReturnType<typeof deriveIps>;
  locations: ReturnType<typeof deriveLocations>;
  flags: ReturnType<typeof deriveNetworkFlags>;
  onCountryClick?: () => void;
}) {
  return (
    <Stack spacing={0.75}>
      {ips.slice(0, 5).map((entry, i) => (
        <Stack key={i} direction="row" spacing={1} alignItems="baseline">
          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 600, flexShrink: 0 }}>
            {entry.ip}
          </Typography>
          {ips.length > 1 && (
            <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.disabled' }}>×{entry.eventCount}</Typography>
          )}
        </Stack>
      ))}
      {ips.length > 5 && (
        <Typography variant="caption" sx={{ fontSize: '0.68rem', color: 'text.secondary', fontWeight: 600 }}>
          +{ips.length - 5} more IPs
        </Typography>
      )}
      <Divider sx={{ my: 0.5 }} />
      {/* Locations + Investigate button */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Stack spacing={0.5}>
          {locations.slice(0, 3).map((loc, i) => (
            <Stack key={i} direction="row" spacing={0.5} alignItems="center">
              <BootstrapIcon name="geo-alt" size={11} color="#9e9e9e" />
              <Typography variant="caption" sx={{ fontSize: '0.72rem' }}>{loc.label}</Typography>
              {locations.length > 1 && (
                <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.disabled' }}>×{loc.eventCount}</Typography>
              )}
            </Stack>
          ))}
          {locations.length > 3 && (
            <Typography variant="caption" sx={{ fontSize: '0.68rem', color: 'text.secondary', fontWeight: 600 }}>
              +{locations.length - 3} more locations
            </Typography>
          )}
        </Stack>
        {onCountryClick && (
          <Button
            size="small"
            variant="outlined"
            onClick={onCountryClick}
            sx={{ flexShrink: 0, fontSize: '0.65rem', py: 0.25, px: 1, minWidth: 0, height: 22, lineHeight: 1 }}
          >
            Investigate
          </Button>
        )}
      </Stack>
      {(flags.hasVpn || flags.hasTor || flags.hasDc || flags.hasMalicious) && (
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
          {flags.hasVpn && <Chip label="VPN" size="small" color="warning" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 600 }} />}
          {flags.hasTor && <Chip label="Tor" size="small" color="error" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 600 }} />}
          {flags.hasDc && <Chip label="Hosting" size="small" color="warning" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 600 }} />}
          {flags.hasMalicious && <Chip label="Threat Intel" size="small" color="error" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 600 }} />}
        </Stack>
      )}
    </Stack>
  );
}

function DeviceAuthSection({ devices, auth }: {
  devices: ReturnType<typeof deriveDevices>;
  auth: ReturnType<typeof deriveAuth>;
}) {
  return (
    <>
      <Stack spacing={0.5} sx={{ mb: 1.5 }}>
        {devices.slice(0, 3).map((dev, i) => (
          <Stack key={i} direction="row" spacing={1} alignItems="center">
            <BootstrapIcon name="display" size={11} color="#9e9e9e" />
            <Typography variant="caption" sx={{ fontSize: '0.72rem' }}>{dev.label}</Typography>
            {devices.length > 1 && (
              <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.disabled' }}>×{dev.eventCount}</Typography>
            )}
          </Stack>
        ))}
        {devices.length > 3 && (
          <Typography variant="caption" sx={{ fontSize: '0.68rem', color: 'text.secondary', fontWeight: 600 }}>
            +{devices.length - 3} more devices
          </Typography>
        )}
      </Stack>
      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
        <BootstrapIcon name="shield-check" size={12} color="#0B6B38" />
        <Typography sx={SECTION_LABEL_SX}>Auth Outcomes</Typography>
      </Stack>
      <Stack direction="row" spacing={1}>
        {auth.success > 0 && (
          <Stack direction="row" spacing={0.5} alignItems="center"
            sx={{ px: 0.75, py: '3px', borderRadius: 0.75, bgcolor: 'success.50' }}>
            <BootstrapIcon name="check-circle-fill" size={11} color="#0B6B38" />
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'success.dark', lineHeight: 1 }}>
              {auth.success} success
            </Typography>
          </Stack>
        )}
        {auth.failure > 0 && (
          <Stack direction="row" spacing={0.5} alignItems="center"
            sx={{ px: 0.75, py: '3px', borderRadius: 0.75, bgcolor: '#FFEBEE' }}>
            <BootstrapIcon name="x-circle-fill" size={11} color="#B71C1C" />
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#B71C1C', lineHeight: 1 }}>
              {auth.failure} failure{auth.failure !== 1 ? 's' : ''}
            </Typography>
          </Stack>
        )}
      </Stack>
    </>
  );
}

function SignalsSection({ signals }: { signals: ReturnType<typeof deriveSignals> }) {
  return (
    <Stack spacing={0.75}>
      {signals.map((signal, i) => (
        <Stack key={i} direction="row" spacing={0.75} alignItems="center">
          <Chip
            label={signal.name}
            size="small"
            sx={{
              height: 22,
              fontSize: '0.7rem',
              fontWeight: signal.role === 'primary' ? 700 : 500,
              maxWidth: 160,
              bgcolor:
                signal.severity === 'high' ? 'error.50' :
                signal.severity === 'medium-high' ? 'warning.50' :
                signal.severity === 'medium' ? 'warning.50' :
                'grey.100',
              color:
                signal.severity === 'high' ? 'error.dark' :
                signal.severity === 'medium-high' ? 'warning.dark' :
                signal.severity === 'medium' ? 'warning.dark' :
                'text.secondary',
            }}
          />
          {signal.eventCount > 1 && (
            <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.disabled', flexShrink: 0 }}>
              ×{signal.eventCount}
            </Typography>
          )}
        </Stack>
      ))}
    </Stack>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface CountryModalState {
  accountId: string;
  accountName: string;
  defaultStartDate: string;
  defaultEndDate: string;
}

function toIsoDate(ts: string): string {
  return new Date(ts).toISOString().slice(0, 10);
}

/** Returns a YYYY-MM-DDTHH:mm string in local time — the format required by datetime-local inputs. */
function toIsoDatetime(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function AlertEvidenceSummary({ alert }: AlertEvidenceSummaryProps) {
  const [detailExpanded, setDetailExpanded] = useState(true);
  const [countryModal, setCountryModal] = useState<CountryModalState | null>(null);
  const events = alert.events;

  // ── Global aggregates (for meta row) ──────────────────────────────────────
  const accountMap = new Map<string, { id: string; username: string; email: string; eventCount: number }>();
  events.forEach(ev => {
    const key = ev.account.email;
    const existing = accountMap.get(key);
    if (existing) existing.eventCount++;
    else accountMap.set(key, { id: ev.account.id, username: ev.account.username, email: ev.account.email, eventCount: 1 });
  });
  const accounts = [...accountMap.values()].sort((a, b) => b.eventCount - a.eventCount);

  const globalIps = deriveIps(events);
  const globalSignals = deriveSignals(events);
  const primarySignalCount = globalSignals.filter(s => s.role === 'primary').length;
  const supportingSignalCount = globalSignals.length - primarySignalCount;

  const severityDist: Record<string, number> = {};
  events.forEach(ev => { severityDist[ev.severity] = (severityDist[ev.severity] || 0) + 1; });
  const severityOrder = ['Critical', 'High', 'Medium', 'Low'];
  const severityDotColors: Record<string, string> = {
    Critical: '#c62828', High: '#e53935', Medium: '#f57c00', Low: '#78909c',
  };

  const times = events.map(e => new Date(e.timestamp).getTime());
  const firstTime = new Date(Math.min(...times));
  const lastTime = new Date(Math.max(...times));
  const durationMs = lastTime.getTime() - firstTime.getTime();
  const durationMins = Math.round(durationMs / 60000);
  const durationHours = Math.floor(durationMins / 60);
  const durationLabel = durationHours > 0 ? `${durationHours}h ${durationMins % 60}m` : `${durationMins}m`;

  // ── Aggregation context ────────────────────────────────────────────────────
  const { strategy, primaryReason, activityNarrative } = alert.aggregationContext;
  const avatarColors = ['#1976d2', '#7b1fa2', '#00796b', '#e65100'];

  // ── Per-account groups (for detail grid) ──────────────────────────────────
  const accountGroups = accounts.map((acc, i) => {
    const accEvents = events.filter(ev => ev.account.email === acc.email);
    const accTimes = accEvents.map(e => new Date(e.timestamp).getTime());
    const accStart = accTimes.length ? toIsoDate(new Date(Math.min(...accTimes)).toISOString()) : toIsoDate(firstTime.toISOString());
    const accEnd = accTimes.length ? toIsoDate(new Date(Math.max(...accTimes)).toISOString()) : toIsoDate(lastTime.toISOString());
    return {
      account: acc,
      avatarColor: avatarColors[i % avatarColors.length],
      events: accEvents,
      ips: deriveIps(accEvents),
      locations: deriveLocations(accEvents),
      flags: deriveNetworkFlags(accEvents),
      devices: deriveDevices(accEvents),
      auth: deriveAuth(accEvents),
      signals: deriveSignals(accEvents),
      dateRange: { start: accStart, end: accEnd },
    };
  });

  const isMultiAccount = accounts.length > 1;

  return (
    <>
    <Paper
      elevation={0}
      sx={{ bgcolor: 'background.paper', borderRadius: 2, border: '1px solid', borderColor: 'grey.200', overflow: 'hidden' }}
    >
      {/* ── Header: title + description + scorecards ──────────────────────── */}
      <Box sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: strategy !== 'single_event' ? 1 : 2.5 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <BootstrapIcon name="crosshair2" size={16} color="#555" />
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
              Impact Scope
            </Typography>
          </Stack>
          <IconButton
            size="small"
            onClick={() => setDetailExpanded(v => !v)}
            sx={{ color: 'text.secondary', '&:hover': { bgcolor: 'grey.100' } }}
          >
            <BootstrapIcon name={detailExpanded ? 'chevron-up' : 'chevron-down'} size={14} color="currentColor" />
          </IconButton>
        </Stack>
        {strategy !== 'single_event' && (
          <Typography variant="body2" sx={{ mb: 2.5, color: 'text.secondary', lineHeight: 1.6 }}>
            {primaryReason}{activityNarrative ? ` ${activityNarrative}` : ''}
          </Typography>
        )}

      {/* ── Scorecards ────────────────────────────────────────────────────── */}
      <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5 }}>

        {/* Events */}
        <Box sx={{ flex: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1.5, p: 1.5, bgcolor: 'white' }}>
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1 }}>
            <BootstrapIcon name="lightning" size={12} color="#9e9e9e" />
            <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>Events</Typography>
          </Stack>
          <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1, mb: 0.75 }}>{events.length}</Typography>
          <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap>
            {severityOrder.filter(sev => severityDist[sev] > 0).map(sev => (
              <Tooltip key={sev} title={`${severityDist[sev]} ${sev}`} arrow>
                <Stack direction="row" spacing={0.25} alignItems="center" sx={{ cursor: 'default' }}>
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: severityDotColors[sev] }} />
                  <Typography sx={{ fontSize: '0.68rem', color: severityDotColors[sev], fontWeight: 700, lineHeight: 1 }}>
                    {severityDist[sev]}
                  </Typography>
                </Stack>
              </Tooltip>
            ))}
          </Stack>
        </Box>

        {/* Accounts */}
        <Box sx={{ flex: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1.5, p: 1.5, bgcolor: 'white' }}>
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1 }}>
            <BootstrapIcon name="person" size={12} color="#9e9e9e" />
            <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>Accounts</Typography>
          </Stack>
          <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1, mb: 0.75 }}>{accounts.length}</Typography>
          <Stack direction="row" spacing={0.5} alignItems="center">
            {accounts.slice(0, 4).map((acc, i) => (
              <Tooltip key={i} title={`${acc.email} · ${acc.eventCount} event${acc.eventCount !== 1 ? 's' : ''}`} arrow>
                <Avatar sx={{ width: 20, height: 20, fontSize: '0.6rem', fontWeight: 700, bgcolor: avatarColors[i % avatarColors.length] }}>
                  {acc.username.charAt(0).toUpperCase()}
                </Avatar>
              </Tooltip>
            ))}
            {accounts.length > 4 && (
              <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary' }}>+{accounts.length - 4}</Typography>
            )}
          </Stack>
        </Box>

        {/* Unique IPs */}
        <Box sx={{ flex: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1.5, p: 1.5, bgcolor: 'white' }}>
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1 }}>
            <BootstrapIcon name="hdd-network" size={12} color="#9e9e9e" />
            <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>Unique IPs</Typography>
          </Stack>
          <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1, mb: 0.75 }}>{globalIps.length}</Typography>
          <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary', fontFamily: 'monospace' }}>
            {globalIps[0]?.ip ?? '—'}
            {globalIps.length > 1 && ` +${globalIps.length - 1}`}
          </Typography>
        </Box>

        {/* Signals */}
        <Box sx={{ flex: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1.5, p: 1.5, bgcolor: 'white' }}>
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1 }}>
            <BootstrapIcon name="lightning-fill" size={12} color="#f57c00" />
            <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>Signals</Typography>
          </Stack>
          <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1, mb: 0.75 }}>{globalSignals.length}</Typography>
          <Stack direction="row" spacing={0.75} alignItems="center">
            {primarySignalCount > 0 && (
              <Tooltip title={`${primarySignalCount} primary signal${primarySignalCount !== 1 ? 's' : ''}`} arrow>
                <Stack direction="row" spacing={0.25} alignItems="center" sx={{ cursor: 'default' }}>
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#c62828' }} />
                  <Typography sx={{ fontSize: '0.68rem', color: '#c62828', fontWeight: 700, lineHeight: 1 }}>{primarySignalCount} primary</Typography>
                </Stack>
              </Tooltip>
            )}
            {supportingSignalCount > 0 && (
              <Tooltip title={`${supportingSignalCount} supporting signal${supportingSignalCount !== 1 ? 's' : ''}`} arrow>
                <Stack direction="row" spacing={0.25} alignItems="center" sx={{ cursor: 'default' }}>
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#f57c00' }} />
                  <Typography sx={{ fontSize: '0.68rem', color: '#f57c00', fontWeight: 700, lineHeight: 1 }}>{supportingSignalCount} supporting</Typography>
                </Stack>
              </Tooltip>
            )}
          </Stack>
        </Box>

        {/* Duration */}
        <Box sx={{ flex: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1.5, p: 1.5, bgcolor: 'white' }}>
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1 }}>
            <BootstrapIcon name="clock" size={12} color="#9e9e9e" />
            <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>Duration</Typography>
          </Stack>
          <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1, mb: 0.75 }}>
            {durationMs > 0 ? durationLabel : '—'}
          </Typography>
          <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary' }}>
            {firstTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            {' — '}
            {lastTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </Typography>
        </Box>

      </Box>

      </Box>{/* end header Box */}

      {/* ── Detail section (account / network / device / signals) ─────────── */}
      {detailExpanded && (
      <Box>
        {/* Separator strip */}
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between"
          sx={{ px: 3, py: 1, borderTop: '2px solid', borderColor: 'grey.200', bgcolor: 'grey.50' }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <BootstrapIcon name="person-lines-fill" size={11} color="#9e9e9e" />
            <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.disabled' }}>
              Account &amp; Event Details
            </Typography>
          </Stack>
          <AccountAlertContext alert={alert} />
        </Stack>
        <Box sx={{ p: 3, bgcolor: 'grey.50' }}>

      {/* ── Detail grid: single account ───────────────────────────────────── */}
      {!isMultiAccount && (() => {
        const g = accountGroups[0];
        return (
          <Grid container spacing={3}>

            {/* Account */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                <BootstrapIcon name="person-fill" size={12} color="#1976d2" />
                <Typography sx={SECTION_LABEL_SX}>Account</Typography>
              </Stack>
              <Stack
                direction="row" spacing={1} alignItems="center"
                onClick={() => window.open(`/account/${g.account.id}?alertId=${alert.id}`, '_blank')}
                sx={{
                  cursor: 'pointer', borderRadius: 1, p: 0.5, mx: -0.5,
                  transition: 'background-color 0.15s',
                  '&:hover': { bgcolor: 'action.hover' },
                  '&:hover .account-name': { textDecoration: 'underline', color: 'primary.main' },
                }}
              >
                <Avatar sx={{ width: 26, height: 26, fontSize: '0.72rem', bgcolor: g.avatarColor, flexShrink: 0 }}>
                  {g.account.username.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography className="account-name" variant="caption" sx={{ fontWeight: 600, fontSize: '0.78rem', display: 'block', lineHeight: 1.3, color: 'text.primary' }}>
                    {g.account.username}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem', display: 'block' }}>
                    {g.account.email}
                  </Typography>
                </Box>
                <BootstrapIcon name="box-arrow-up-right" size={10} color="#9e9e9e" />
              </Stack>
            </Grid>

            {/* Network */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                <BootstrapIcon name="hdd-network" size={12} color="#e65100" />
                <Typography sx={SECTION_LABEL_SX}>Network</Typography>
              </Stack>
              <NetworkSection
                ips={g.ips}
                locations={g.locations}
                flags={g.flags}
                onCountryClick={() => setCountryModal({
                  accountId: g.account.id,
                  accountName: g.account.username,
                  defaultStartDate: toIsoDatetime(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)),
                  defaultEndDate: toIsoDatetime(new Date()),
                })}
              />
            </Grid>

            {/* Device + Auth */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                <BootstrapIcon name="laptop" size={12} color="#0277bd" />
                <Typography sx={SECTION_LABEL_SX}>Device</Typography>
              </Stack>
              <DeviceAuthSection devices={g.devices} auth={g.auth} />
            </Grid>

            {/* Signals */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                <BootstrapIcon name="lightning-fill" size={12} color="#f57c00" />
                <Typography sx={SECTION_LABEL_SX}>Triggered Signals ({g.signals.length})</Typography>
              </Stack>
              <SignalsSection signals={g.signals} />
            </Grid>

          </Grid>
        );
      })()}

      {/* ── Detail grid: multiple accounts ───────────────────────────────── */}
      {isMultiAccount && (
        <Stack spacing={1.5}>
          {accountGroups.map((g) => (
            <Box
              key={g.account.id}
              sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}
            >
              {/* Account header */}
              <Stack
                direction="row" spacing={1.5} alignItems="center"
                sx={{ px: 2, py: 1.25, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider' }}
              >
                <Avatar
                  sx={{ width: 28, height: 28, fontSize: '0.75rem', fontWeight: 700, bgcolor: g.avatarColor, flexShrink: 0, cursor: 'pointer' }}
                  onClick={() => window.open(`/account/${g.account.id}?alertId=${alert.id}`, '_blank')}
                >
                  {g.account.username.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 700, fontSize: '0.82rem', color: 'text.primary', cursor: 'pointer',
                        '&:hover': { textDecoration: 'underline', color: 'primary.main' } }}
                      onClick={() => window.open(`/account/${g.account.id}?alertId=${alert.id}`, '_blank')}
                    >
                      {g.account.username}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>
                      {g.account.email}
                    </Typography>
                  </Stack>
                </Box>
                {/* Event count + auth outcomes */}
                <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0 }}>
                  <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 500 }}>
                    {g.events.length} event{g.events.length !== 1 ? 's' : ''}
                  </Typography>
                  {g.auth.success > 0 && (
                    <Stack direction="row" spacing={0.4} alignItems="center"
                      sx={{ px: 0.6, py: '2px', borderRadius: 0.75, bgcolor: 'success.50' }}>
                      <BootstrapIcon name="check-circle-fill" size={10} color="#0B6B38" />
                      <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: 'success.dark', lineHeight: 1 }}>
                        {g.auth.success}
                      </Typography>
                    </Stack>
                  )}
                  {g.auth.failure > 0 && (
                    <Stack direction="row" spacing={0.4} alignItems="center"
                      sx={{ px: 0.6, py: '2px', borderRadius: 0.75, bgcolor: '#FFEBEE' }}>
                      <BootstrapIcon name="x-circle-fill" size={10} color="#B71C1C" />
                      <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: '#B71C1C', lineHeight: 1 }}>
                        {g.auth.failure}
                      </Typography>
                    </Stack>
                  )}
                </Stack>
              </Stack>

              {/* Per-account metadata */}
              <Box sx={{ px: 2, py: 1.5 }}>
                <Grid container spacing={2}>

                  {/* Network */}
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                      <BootstrapIcon name="hdd-network" size={11} color="#e65100" />
                      <Typography sx={SECTION_LABEL_SX}>Network</Typography>
                    </Stack>
                    <NetworkSection
                      ips={g.ips}
                      locations={g.locations}
                      flags={g.flags}
                      onCountryClick={() => setCountryModal({
                        accountId: g.account.id,
                        accountName: g.account.username,
                        defaultStartDate: toIsoDatetime(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)),
                        defaultEndDate: toIsoDatetime(new Date()),
                      })}
                    />
                  </Grid>

                  {/* Device */}
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                      <BootstrapIcon name="laptop" size={11} color="#0277bd" />
                      <Typography sx={SECTION_LABEL_SX}>Device</Typography>
                    </Stack>
                    <DeviceAuthSection devices={g.devices} auth={g.auth} />
                  </Grid>

                  {/* Signals */}
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                      <BootstrapIcon name="lightning-fill" size={11} color="#f57c00" />
                      <Typography sx={SECTION_LABEL_SX}>Triggered Signals ({g.signals.length})</Typography>
                    </Stack>
                    <SignalsSection signals={g.signals} />
                  </Grid>

                </Grid>
              </Box>
            </Box>
          ))}
        </Stack>
      )}

      </Box>{/* end inner detail content */}
      </Box>
      )}{/* end detailExpanded */}

    </Paper>

    {/* ── Country Investigation Modal ───────────────────────────────────── */}
    {countryModal && (
      <CountryInvestigationModal
        open={Boolean(countryModal)}
        onClose={() => setCountryModal(null)}
        accountId={countryModal.accountId}
        accountName={countryModal.accountName}
        defaultStartDate={countryModal.defaultStartDate}
        defaultEndDate={countryModal.defaultEndDate}
      />
    )}
  </>
  );
}
