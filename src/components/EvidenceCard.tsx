import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import { BootstrapIcon } from '../theme';
import { RankedEvent } from '../data/eventsData';

export interface EvidenceCardProps {
  event: RankedEvent;
}

const labelSx = {
  fontSize: '0.6rem',
  fontWeight: 700,
  textTransform: 'uppercase' as const,
  letterSpacing: 0.7,
  color: 'text.disabled',
  display: 'block',
  mb: 0.5,
};

const severityColors: Record<string, { bg: string; text: string }> = {
  Critical: { bg: '#FEE', text: '#C00' },
  High: { bg: '#FFECEC', text: '#B01C1C' },
  Medium: { bg: '#FFFBEB', text: '#806104' },
  Low: { bg: 'success.50', text: 'success.dark' },
};

export function EvidenceCard({ event }: EvidenceCardProps) {
  const ctx = event.context;
  const rawCtx = event.context as unknown as Record<string, unknown>;

  // Identity
  const identity = {
    name: event.account?.username || 'Unknown',
    email: event.account?.email || 'unknown@example.com',
    initials: (event.account?.username || 'U').charAt(0).toUpperCase(),
  };

  // Network flags — prefer context booleans, fall back to detection presence
  const isVpn = ctx.isVpn ?? event.detections?.some(d => d.id === 'vpn_ip_address') ?? false;
  const isTor = ctx.isTor ?? event.detections?.some(d => d.id === 'tor_ip_address') ?? false;
  const isDataCenter = ctx.isDataCenter ?? event.detections?.some(d => d.id === 'data_center_ip_address') ?? false;
  const isMalicious = event.detections?.some(d => d.id === 'firehol_ip_address') ?? false;

  // Provider / blocklist names from signal metadata
  const vpnMeta = event.detections?.find(d => d.id === 'vpn_ip_address')?.metadata;
  const vpnProvider = vpnMeta?.signalId === 'vpn_ip_address' ? vpnMeta.data.proxy_matches : null;
  const dcMeta = event.detections?.find(d => d.id === 'data_center_ip_address')?.metadata;
  const dcProvider = dcMeta?.signalId === 'data_center_ip_address' ? dcMeta.data.proxy_matches : null;
  const torMeta = event.detections?.find(d => d.id === 'tor_ip_address')?.metadata;
  const torBlocklist = torMeta?.signalId === 'tor_ip_address' ? torMeta.data.blocklist_matches : null;
  const fireholMeta = event.detections?.find(d => d.id === 'firehol_ip_address')?.metadata;
  const fireholBlocklist = fireholMeta?.signalId === 'firehol_ip_address' ? fireholMeta.data.blocklist_matches : null;

  // Device
  const deviceType = (rawCtx?.deviceType as string) || ctx.device || 'Mobile';
  const os = (rawCtx?.os as string) || '—';
  const browser = ctx.browser || (rawCtx?.browser as string) || '—';
  const userAgent = ctx.userAgent;

  // Auth (mirrors EventDetailPanel mock-extension pattern)
  const authType = ctx.authType || '—';
  const rawOutcome = ctx.authOutcome || '';
  const authOutcome = rawOutcome || (event.eventTypeLabel?.toLowerCase().includes('fail') ? 'Failure' : 'Success');
  const isSuccess = authOutcome !== 'Failure';

  // Signals
  const allSignals = event.detections ?? [];
  const primarySignals = allSignals.filter(d => d.role === 'primary');
  const otherSignals = allSignals.filter(d => d.role !== 'primary');

  // Key forensic metadata to surface
  const fastTravelDet = event.detections?.find(d => d.id === 'fast_travel');
  const fastTravelMeta = fastTravelDet?.metadata?.signalId === 'fast_travel' ? fastTravelDet.metadata.data : null;

  const multipleIpsDet = event.detections?.find(d => d.id === 'multiple_ips');
  const multipleIpsMeta = multipleIpsDet?.metadata?.signalId === 'multiple_ips' ? multipleIpsDet.metadata.data : null;

  const newAsnDet = event.detections?.find(d => d.id === 'new_asn');
  const newAsnMeta = newAsnDet?.metadata?.signalId === 'new_asn' ? newAsnDet.metadata.data : null;

  const sevColor = severityColors[event.severity] ?? severityColors.Medium;

  const timestamp = new Date(event.timestamp);
  const timeStr = timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = timestamp.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const hasForensicDetail = fastTravelMeta || multipleIpsMeta || (newAsnMeta && !fastTravelMeta);

  return (
    <Paper variant="outlined" sx={{ borderRadius: 1.5, overflow: 'hidden', bgcolor: 'white' }}>

      {/* Card header */}
      <Box sx={{ px: 2, py: 1.25, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center">
            <BootstrapIcon name="file-earmark-ruled-fill" size={13} color="#546e7a" />
            <Typography sx={{ fontWeight: 700, fontSize: '0.7rem', letterSpacing: 0.5, color: 'text.secondary', textTransform: 'uppercase' }}>
              Event Evidence
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: 'monospace', fontSize: '0.65rem' }}>
              {event.id}
            </Typography>
            <Box sx={{ px: 1, py: '3px', borderRadius: 0.75, bgcolor: sevColor.bg }}>
              <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: sevColor.text, lineHeight: 1 }}>
                {event.severity} · {event.riskScore}
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Box>

      <Box sx={{ p: 2 }}>

        {/* Identity + timestamp */}
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 2 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar sx={{ width: 32, height: 32, fontSize: '0.88rem', bgcolor: 'primary.main' }}>
              {identity.initials}
            </Avatar>
            <Box>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem', lineHeight: 1.3 }}>
                  {identity.name}
                </Typography>
              </Stack>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>
                {identity.email}
              </Typography>
            </Box>
          </Stack>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.8rem', display: 'block', lineHeight: 1.4 }}>
              {timeStr}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
              {dateStr}
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {/* Three columns: Network | Device | Auth */}
        <Grid container spacing={2} sx={{ mb: 2 }}>

          {/* Network */}
          <Grid size={{ xs: 12, sm: 4 }}>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
              <BootstrapIcon name="hdd-network" size={12} color="#e65100" />
              <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>Network</Typography>
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="caption" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 600 }}>
                {ctx.ipAddress}
              </Typography>
              {ctx.asnOrg && (
                <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                  {ctx.asn} · {ctx.asnOrg}
                </Typography>
              )}
              <Typography variant="caption" sx={{ fontSize: '0.72rem' }}>
                {[ctx.city, ctx.country].filter(Boolean).join(', ')}
              </Typography>
              {(isVpn || isTor || isDataCenter || isMalicious) && (
                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                  {isVpn && (
                    <Chip label={vpnProvider ? `VPN · ${vpnProvider}` : 'VPN'} size="small" color="warning" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 600 }} />
                  )}
                  {isTor && (
                    <Chip label={torBlocklist ? `Tor · ${torBlocklist}` : 'Tor'} size="small" color="error" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 600 }} />
                  )}
                  {isDataCenter && (
                    <Chip label={dcProvider ? `Hosting · ${dcProvider}` : 'Hosting'} size="small" color="warning" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 600 }} />
                  )}
                  {isMalicious && (
                    <Chip label={fireholBlocklist ? `Threat: ${fireholBlocklist}` : 'Threat Intel'} size="small" color="error" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 600 }} />
                  )}
                </Stack>
              )}
            </Stack>
          </Grid>

          {/* Device */}
          <Grid size={{ xs: 12, sm: 4 }}>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
              <BootstrapIcon name="laptop" size={12} color="#0277bd" />
              <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>Device</Typography>
            </Stack>
            <Stack spacing={0.5}>
              <>
                <Typography variant="caption" sx={{ fontSize: '0.78rem', fontWeight: 600 }}>
                  {deviceType}
                </Typography>
                <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                  {os}
                </Typography>
                <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                  {browser}
                </Typography>
              </>
              {userAgent && (
                <Typography variant="caption" sx={{ fontSize: '0.62rem', color: 'text.disabled', fontFamily: 'monospace', wordBreak: 'break-all', lineHeight: 1.3 }}>
                  {userAgent.length > 55 ? `${userAgent.slice(0, 55)}…` : userAgent}
                </Typography>
              )}
            </Stack>
          </Grid>

          {/* Auth */}
          <Grid size={{ xs: 12, sm: 4 }}>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
              <BootstrapIcon name="shield-check" size={12} color="#0B6B38" />
              <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>Auth</Typography>
            </Stack>
            <Stack spacing={0.75}>
              <Typography variant="caption" sx={{ fontSize: '0.78rem', fontWeight: 600 }}>
                {authType}
              </Typography>
              <Box sx={{
                display: 'inline-flex', alignItems: 'center', gap: '4px',
                px: 0.75, py: '3px', borderRadius: 0.75,
                bgcolor: isSuccess ? 'success.50' : '#FFEBEE',
                alignSelf: 'flex-start',
              }}>
                <BootstrapIcon
                  name={isSuccess ? 'check-circle-fill' : 'x-circle-fill'}
                  size={11}
                  color={isSuccess ? '#0B6B38' : '#B71C1C'}
                />
                <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: isSuccess ? 'success.dark' : '#B71C1C', lineHeight: 1 }}>
                  {authOutcome}
                </Typography>
              </Box>
              {allSignals.length > 0 && (
                <Typography variant="caption" sx={{ fontSize: '0.68rem', color: 'text.disabled' }}>
                  {allSignals.length} signal{allSignals.length !== 1 ? 's' : ''} triggered
                </Typography>
              )}
            </Stack>
          </Grid>

        </Grid>

        {/* Triggered Signals */}
        {allSignals.length > 0 && (
          <>
            <Divider sx={{ mb: 1.5 }} />
            <Box sx={{ mb: hasForensicDetail ? 1.5 : 0 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
                <BootstrapIcon name="lightning-fill" size={12} color="#f57c00" />
                <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>Triggered Signals</Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                {primarySignals.map((signal, i) => (
                  <Chip
                    key={`p-${i}`}
                    label={signal.name}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '0.72rem',
                      fontWeight: 700,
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
                ))}
                {otherSignals.map((signal, i) => (
                  <Chip
                    key={`s-${i}`}
                    label={signal.name}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '0.72rem',
                      fontWeight: 500,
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
                ))}
              </Stack>
            </Box>
          </>
        )}

        {/* Forensic Detail: Impossible Travel */}
        {fastTravelMeta && (
          <Box sx={{ p: 1.5, bgcolor: 'error.50', borderRadius: 1.5, border: '1px solid', borderColor: 'error.200' }}>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1 }}>
              <BootstrapIcon name="exclamation-triangle-fill" size={12} color="#c62828" />
              <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'error.dark' }}>Impossible Travel Evidence</Typography>
            </Stack>
            <Grid container spacing={1.5}>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Typography sx={{ ...labelSx, mb: 0.25 }}>From</Typography>
                <Typography variant="caption" sx={{ fontSize: '0.72rem', display: 'block' }}>
                  {fastTravelMeta.start_location.latitude.toFixed(3)}°, {fastTravelMeta.start_location.longitude.toFixed(3)}°
                </Typography>
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Typography sx={{ ...labelSx, mb: 0.25 }}>To</Typography>
                <Typography variant="caption" sx={{ fontSize: '0.72rem', display: 'block' }}>
                  {fastTravelMeta.end_location.latitude.toFixed(3)}°, {fastTravelMeta.end_location.longitude.toFixed(3)}°
                </Typography>
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Typography sx={{ ...labelSx, mb: 0.25 }}>Distance</Typography>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: 'error.dark', display: 'block' }}>
                  {fastTravelMeta.adjusted_distance_miles.toLocaleString()} mi
                </Typography>
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <Typography sx={{ ...labelSx, mb: 0.25 }}>Required Speed</Typography>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: 'error.dark', display: 'block' }}>
                  {fastTravelMeta.speed_mph.toLocaleString()} mph
                </Typography>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Forensic Detail: Multiple IPs */}
        {multipleIpsMeta && (
          <Box sx={{ mt: fastTravelMeta ? 1 : 0, p: 1.5, bgcolor: 'warning.50', borderRadius: 1.5, border: '1px solid', borderColor: 'warning.200' }}>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1 }}>
              <BootstrapIcon name="arrow-repeat" size={12} color="#e65100" />
              <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'warning.dark' }}>IP Rotation — {multipleIpsMeta.distinct_ips_last_24h} addresses in 24h</Typography>
            </Stack>
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
              {multipleIpsMeta.ip_list.slice(0, 8).map((ip, i) => (
                <Typography key={i} variant="caption" sx={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'text.secondary', bgcolor: 'white', px: 0.75, py: '2px', borderRadius: 0.75, border: '1px solid', borderColor: 'warning.300' }}>
                  {ip}
                </Typography>
              ))}
              {multipleIpsMeta.ip_list.length > 8 && (
                <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'warning.dark', fontWeight: 600 }}>
                  +{multipleIpsMeta.ip_list.length - 8} more
                </Typography>
              )}
            </Stack>
          </Box>
        )}

        {/* Forensic Detail: New ASN (only when no fast travel context) */}
        {newAsnMeta && !fastTravelMeta && (
          <Box sx={{ mt: multipleIpsMeta ? 1 : 0, p: 1.5, bgcolor: 'grey.50', borderRadius: 1.5, border: '1px solid', borderColor: 'grey.300' }}>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1 }}>
              <BootstrapIcon name="wifi" size={12} color="#546e7a" />
              <Typography sx={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary' }}>New Network Detected</Typography>
            </Stack>
            <Stack direction="row" spacing={3}>
              <Box>
                <Typography sx={{ ...labelSx, mb: 0.25 }}>ASN</Typography>
                <Typography variant="caption" sx={{ fontSize: '0.72rem', fontFamily: 'monospace' }}>
                  {newAsnMeta.new_asn_id}
                </Typography>
              </Box>
              <Box>
                <Typography sx={{ ...labelSx, mb: 0.25 }}>Organization</Typography>
                <Typography variant="caption" sx={{ fontSize: '0.72rem' }}>
                  {newAsnMeta.new_asn_name}
                </Typography>
              </Box>
              <Box>
                <Typography sx={{ ...labelSx, mb: 0.25 }}>IP Address</Typography>
                <Typography variant="caption" sx={{ fontSize: '0.72rem', fontFamily: 'monospace' }}>
                  {newAsnMeta.ip_address}
                </Typography>
              </Box>
            </Stack>
          </Box>
        )}

      </Box>
    </Paper>
  );
}
