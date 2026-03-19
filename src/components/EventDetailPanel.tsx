import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import { BootstrapIcon } from '../theme';
import { RankedEvent } from '../data/eventsData';

export interface EventDetailPanelProps {
  event: RankedEvent;
  riskLevel: string;
  displayTimestamp?: Date;
  isFlashing?: boolean;
  detectionName?: string;
  sequencePosition?: number;
  sequenceTotal?: number;
  timeDeltaMs?: number | null;
  distanceKm?: number | null;
  previousLocation?: { country: string; city: string; countryCode: string } | null;
  travelTimeHours?: number | null;
  stacked?: boolean;
}

export function formatTimeDelta(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  if (days > 0) {
    const remainingHours = totalHours % 24;
    return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
  }
  if (totalHours > 0) {
    const remainingMinutes = totalMinutes % 60;
    return remainingMinutes > 0 ? `${totalHours}h ${remainingMinutes}m` : `${totalHours}h`;
  }
  if (totalMinutes > 0) return `${totalMinutes}m`;
  return `${totalSeconds}s`;
}

export function EventDetailPanel({
  event,
  isFlashing,
  sequencePosition,
  sequenceTotal,
  timeDeltaMs,
  distanceKm,
  previousLocation,
  travelTimeHours,
  stacked,
}: EventDetailPanelProps) {
  const ctx = event.context as unknown as Record<string, unknown> | undefined;

  // ── Mock / real data ────────────────────────────────────────────────
  const user = { name: event.account?.username || 'Unknown', email: event.account?.email || '—' };
  const device = { type: (ctx?.deviceType as string) || 'Mobile', os: (ctx?.os as string) || '—' };
  const rawOutcome = ctx?.authOutcome as string || event.context?.authOutcome || '';
  const authOutcome = rawOutcome || (event.eventTypeLabel?.toLowerCase().includes('fail') ? 'Failure' : '—');
  const auth = { type: (ctx?.authType as string) || event.context?.authType || '—', outcome: authOutcome };
  const network = {
    ip: event.context?.ipAddress || '—',
    isp: (ctx?.isp as string) || event.context?.isp || '—',
    asn: event.context?.asn || '—',
    vpn: event.detections?.some(d => d.id === 'vpn_ip_address') ?? false,
    tor: event.detections?.some(d => d.id === 'tor_ip_address') ?? false,
    hosting: event.detections?.some(d => d.id === 'data_center_ip_address') ?? false,
  };

  // ── Signal → change definition ──────────────────────────────────────
  const signalChangeDef: Record<string, { icon: string; label: string; detail?: string }> = {
    fast_travel: {
      icon: 'geo-alt-fill',
      label: 'Impossible travel',
      detail: (() => {
        const parts: string[] = [];
        if (previousLocation && event.context?.city && event.context?.country) {
          parts.push(`${previousLocation.city}, ${previousLocation.country} → ${event.context.city}, ${event.context.country}`);
        }
        if (distanceKm) parts.push(`${distanceKm.toLocaleString()} km`);
        if (travelTimeHours) parts.push(`${travelTimeHours.toFixed(1)}h window`);
        return parts.join(' · ') || undefined;
      })(),
    },
    country_change: {
      icon: 'globe',
      label: 'Country changed',
      detail: previousLocation && event.context?.country
        ? `${previousLocation.country} → ${event.context.country}`
        : undefined,
    },
    new_ip_address: {
      icon: 'hdd-network',
      label: 'New IP address',
      detail: event.context?.ipAddress,
    },
    new_asn: {
      icon: 'building',
      label: 'New network / ASN',
      detail: event.context?.asn,
    },
    new_user_agent: {
      icon: 'display',
      label: 'New user agent',
    },
    vpn_ip_address: {
      icon: 'shield-lock',
      label: 'VPN detected',
    },
    tor_ip_address: {
      icon: 'shield-exclamation',
      label: 'Tor exit node',
    },
    data_center_ip_address: {
      icon: 'server',
      label: 'Hosting provider IP',
    },
    firehol_ip_address: {
      icon: 'exclamation-octagon',
      label: 'Threat intelligence match',
    },
    brute_force: {
      icon: 'shield-x',
      label: `Attempt ${sequencePosition ?? '?'}${(sequencePosition ?? 0) > 1 ? ' — threshold crossed' : ''}`,
    },
    many_ip_changes: {
      icon: 'shuffle',
      label: 'Multiple IP addresses observed',
    },
    many_user_agent_changes: {
      icon: 'shuffle',
      label: 'Multiple user agents observed',
    },
    stale_account: {
      icon: 'person-x',
      label: 'Dormant account — first seen in a long time',
    },
    missing_user_agent: {
      icon: 'slash-circle',
      label: 'No user agent in request',
    },
    uncommon_user_agent: {
      icon: 'question-circle',
      label: 'Uncommon user agent string',
    },
    bogons_ip_address: {
      icon: 'exclamation-triangle',
      label: 'Bogon / unallocated IP',
    },
    anonymization_change: {
      icon: 'eye-slash',
      label: 'Anonymization method changed',
    },
  };

  // Map signals to the context row they annotate
  const signalToRow: Record<string, string> = {
    fast_travel: 'Location',
    country_change: 'Location',
    new_ip_address: 'IP',
    many_ip_changes: 'IP',
    vpn_ip_address: 'IP',
    tor_ip_address: 'IP',
    data_center_ip_address: 'IP',
    firehol_ip_address: 'IP',
    bogons_ip_address: 'IP',
    new_asn: 'Network',
    anonymization_change: 'Network',
    new_user_agent: 'Device',
    many_user_agent_changes: 'Device',
    missing_user_agent: 'Device',
    uncommon_user_agent: 'Device',
    brute_force: 'Auth',
    stale_account: 'Account',
  };
  const hasFastTravel = event.detections?.some(d => d.id === 'fast_travel') ?? false;
  const isFirstEvent = sequencePosition === 1;
  const signalsByRow = new Map<string, typeof event.detections>([]);
  (event.detections ?? [])
    .filter(d => !(d.id === 'country_change' && hasFastTravel))
    .forEach(signal => {
      const rowKey = signalToRow[signal.id];
      if (rowKey) {
        if (!signalsByRow.has(rowKey)) signalsByRow.set(rowKey, []);
        signalsByRow.get(rowKey)!.push(signal);
      }
    });

  // Signal groups for right panel
  const primarySignals = event.detections?.filter(d => d.role === 'primary') ?? [];
  const supportingSignals = event.detections?.filter(d => d.role === 'supporting') ?? [];
  const contextualSignals = event.detections?.filter(d => d.role === 'contextual') ?? [];
  // Fallback: if no roles are assigned, treat all detections as a flat list
  const hasRoleAssignments = primarySignals.length > 0 || supportingSignals.length > 0 || contextualSignals.length > 0;
  const unroledSignals = !hasRoleAssignments ? (event.detections ?? []) : [];
  const confidence = primarySignals.length > 0
    ? Math.min(100, Math.round(50 + supportingSignals.length * 12.5))
    : null;

  // Event context key-value rows
  const networkFlags = [
    network.vpn && 'VPN',
    network.tor && 'Tor',
    network.hosting && 'Hosting provider',
  ].filter(Boolean).join(' · ');

  const authBadge = auth.outcome === 'Success'
    ? { label: 'Success', color: 'success.dark', bg: 'success.50', icon: 'check-circle-fill' }
    : { label: 'Failure', color: '#B71C1C', bg: '#FFEBEE', icon: 'x-circle-fill' };

  const detailRows: { label: string; value: string; mono?: boolean; warn?: boolean; badge?: typeof authBadge; icon: string; schemaGap?: { type: 'missing' | 'derived' | 'pending'; field: string; derivedFrom?: string; note?: string } }[] = [
    { label: 'Auth', value: String(auth.type), badge: authBadge, icon: 'key-fill', schemaGap: { type: 'derived' as const, field: 'context.authType', derivedFrom: 'detail.auth_list[]' } },
    { label: 'Device', value: `${device.type} · ${device.os}`, icon: 'display', schemaGap: { type: 'missing' as const, field: 'context.device', note: 'Requires parsed_ua_intel (not yet defined)' } },
    { label: 'IP', value: network.ip, mono: true, icon: 'hdd-network' },
    { label: 'Location', value: `${event.context?.city || '—'}, ${event.context?.country || '—'}`, icon: 'geo-alt-fill' },
    { label: 'Network', value: `${network.asn} · ${network.isp}`, icon: 'building', schemaGap: { type: 'derived' as const, field: 'context.asn', derivedFrom: "matched_ip_intel[category='asn'].subcategory" } },
    ...(networkFlags ? [{ label: 'Flags', value: networkFlags, icon: 'flag', schemaGap: { type: 'derived' as const, field: 'context.isVpn / isTor / isDataCenter', derivedFrom: 'matched_ip_intel[]' } }] : []),
  ].filter(r => r.value && r.value !== '—, —');

  const labelSx = {
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.6,
    color: 'text.secondary',
    fontSize: '0.62rem',
    display: 'block',
    mb: 0.75,
  };

  return (
    <Box
      sx={{
        px: 3,
        pt: 2,
        pb: 2.5,
        bgcolor: isFlashing ? 'grey.100' : 'transparent',
        transition: 'background-color 0.4s ease-out',
        borderTop: '1px solid',
        borderColor: 'grey.100',
      }}
    >
      {/* Sequence context — single compact line */}
      {sequencePosition !== undefined && (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2, pb: 1.25, borderBottom: '1px solid', borderColor: 'grey.100' }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.7rem', fontWeight: 700 }}>
            Event {sequencePosition} of {sequenceTotal}
          </Typography>
          {isFirstEvent && (
            <Typography variant="caption" sx={{ color: 'info.main', fontSize: '0.7rem' }}>
              · First event in sequence
            </Typography>
          )}
          {!isFirstEvent && timeDeltaMs != null && timeDeltaMs > 0 && (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
              · +{formatTimeDelta(timeDeltaMs)} from previous
            </Typography>
          )}
          {distanceKm != null && distanceKm > 0 && (
            <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 600, fontSize: '0.7rem' }}>
              · {distanceKm.toLocaleString()} km from previous location
            </Typography>
          )}
          {sequencePosition === sequenceTotal && (
            <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.7rem' }}>
              · Final event
            </Typography>
          )}
        </Stack>
      )}

      <Grid container spacing={3}>
        {/* ── Left column: event context ── */}
        <Grid size={{ xs: 12, md: stacked ? 12 : 7 }}>
          <Typography sx={labelSx}>Event Details</Typography>
          <Paper variant="outlined" sx={{ borderRadius: 2, bgcolor: 'grey.50', px: 2, py: 1.5 }}>
            <Stack spacing={1.25}>

              {/* User row */}
              {(() => {
                const userSignals = (signalsByRow.get('Account') ?? []).filter(s => !!signalChangeDef[s.id]);
                return (
                  <Stack direction="row" alignItems="flex-start">
                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 90, flexShrink: 0, pt: '2px' }}>
                      <BootstrapIcon name="person-fill" size={12} color="#9e9e9e" />
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.73rem' }}>
                        Account
                      </Typography>
                    </Stack>
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar sx={{ width: 22, height: 22, fontSize: '0.65rem', bgcolor: 'primary.main' }}>
                          {user.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.73rem', display: 'block', lineHeight: 1.3 }}>
                              {user.name}
                            </Typography>
                          </Stack>
                          <Box component="a" href={`mailto:${user.email}`} sx={{ color: 'primary.main', fontSize: '0.68rem', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
                            {user.email}
                          </Box>
                        </Box>
                      </Stack>
                      {!stacked && userSignals.length > 0 && (
                        <Stack spacing={0.6} sx={{ mt: 0.75 }}>
                          {userSignals.map((signal, si) => {
                            const def = signalChangeDef[signal.id];
                            return (
                              <Stack key={si} direction="row" spacing={0.75} alignItems="flex-start">
                                <Box sx={{ pt: '1px', flexShrink: 0 }}>
                                  <BootstrapIcon name={def.icon} size={11} color="#ed6c02" />
                                </Box>
                                <Box>
                                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'warning.dark', fontSize: '0.7rem', lineHeight: 1.3 }}>
                                    {def.label}
                                  </Typography>
                                  {def.detail && (
                                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem', display: 'block', lineHeight: 1.3 }}>
                                      {def.detail}
                                    </Typography>
                                  )}
                                </Box>
                              </Stack>
                            );
                          })}
                        </Stack>
                      )}
                    </Box>
                  </Stack>
                );
              })()}

              {/* Remaining rows */}
              {detailRows.map((row, i) => {
                const rowSignals = (signalsByRow.get(row.label) ?? []).filter(s => !!signalChangeDef[s.id]);
                return (
                  <Stack key={i} direction="row" alignItems="flex-start">
                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 90, flexShrink: 0, pt: '1px' }}>
                      <BootstrapIcon name={row.icon} size={12} color={row.warn ? '#ed6c02' : '#9e9e9e'} />
                      <Typography variant="caption" sx={{ color: row.warn ? 'warning.dark' : 'text.secondary', fontWeight: 600, fontSize: '0.73rem' }}>
                        {row.label}
                      </Typography>
                    </Stack>
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography
                          variant="caption"
                          sx={{
                            color: row.warn ? 'warning.dark' : 'text.primary',
                            fontFamily: row.mono ? 'monospace' : 'inherit',
                            fontSize: '0.73rem',
                            fontWeight: row.warn ? 600 : 400,
                          }}
                        >
                          {row.value}
                        </Typography>
                        {row.badge && (
                          <Box sx={{
                            display: 'inline-flex', alignItems: 'center', gap: '3px',
                            px: 0.75, py: '2px', borderRadius: 0.75,
                            bgcolor: row.badge.bg,
                          }}>
                            <BootstrapIcon name={row.badge.icon} size={10} color={row.badge.color} />
                            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: row.badge.color, lineHeight: 1 }}>
                              {row.badge.label}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                      {!stacked && rowSignals.length > 0 && (
                        <Stack spacing={0.6} sx={{ mt: 0.75 }}>
                          {rowSignals.map((signal, si) => {
                            const def = signalChangeDef[signal.id];
                            return (
                              <Stack key={si} direction="row" spacing={0.75} alignItems="flex-start">
                                <Box sx={{ pt: '1px', flexShrink: 0 }}>
                                  <BootstrapIcon name={def.icon} size={11} color="#ed6c02" />
                                </Box>
                                <Box>
                                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'warning.dark', fontSize: '0.7rem', lineHeight: 1.3 }}>
                                    {def.label}
                                  </Typography>
                                  {def.detail && (
                                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem', display: 'block', lineHeight: 1.3 }}>
                                      {def.detail}
                                    </Typography>
                                  )}
                                </Box>
                              </Stack>
                            );
                          })}
                        </Stack>
                      )}
                    </Box>
                  </Stack>
                );
              })}

            </Stack>
          </Paper>
        </Grid>

        {/* ── Right column (or bottom row when stacked): detection signals ── */}
        <Grid size={{ xs: 12, md: stacked ? 12 : 5 }}>
          <Typography sx={labelSx}>Risk Signals</Typography>
          <Paper variant="outlined" sx={{ borderRadius: 2, bgcolor: 'grey.50', px: 2, py: 1.5 }}>
            {event.detections && event.detections.length > 0 ? (
              <Stack spacing={1.5}>

                {/* Flat list fallback when no roles are assigned */}
                {unroledSignals.length > 0 && (
                  <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                    {unroledSignals.map((d, i) => (
                      <Chip
                        key={i}
                        label={d.name}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.68rem',
                          fontWeight: 600,
                          width: 'fit-content',
                          bgcolor:
                            d.severity === 'high' ? 'error.50' :
                            d.severity === 'medium-high' ? 'warning.50' :
                            d.severity === 'medium' ? 'warning.50' :
                            'grey.100',
                          color:
                            d.severity === 'high' ? 'error.dark' :
                            d.severity === 'medium-high' ? 'warning.dark' :
                            d.severity === 'medium' ? 'warning.dark' :
                            'text.secondary',
                          '& .MuiChip-label': { px: 0.75 },
                        }}
                      />
                    ))}
                  </Stack>
                )}

                {primarySignals.length > 0 && (
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.73rem', display: 'block', mb: 0.5 }}>
                      Triggered by
                    </Typography>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      {primarySignals.map((d, i) => (
                        <Chip
                          key={i}
                          label={d.name}
                          size="small"
                          sx={{
                            height: 20, fontSize: '0.7rem', fontWeight: 600,
                            '& .MuiChip-label': { px: 0.75 },
                            bgcolor:
                              d.severity === 'high' ? 'error.50' :
                              d.severity === 'medium-high' ? 'warning.50' :
                              d.severity === 'medium' ? 'warning.50' : 'grey.100',
                            color:
                              d.severity === 'high' ? 'error.dark' :
                              d.severity === 'medium-high' ? 'warning.dark' :
                              d.severity === 'medium' ? 'warning.dark' : 'text.secondary',
                          }}
                        />
                      ))}
                    </Stack>
                  </Box>
                )}

                {supportingSignals.length > 0 && (
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.73rem', display: 'block', mb: 0.5 }}>
                      Supporting ({supportingSignals.length})
                    </Typography>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      {supportingSignals.map((d, i) => (
                        <Chip
                          key={i}
                          label={d.name}
                          size="small"
                          sx={{
                            height: 20, fontSize: '0.7rem', fontWeight: 500,
                            '& .MuiChip-label': { px: 0.75 },
                            bgcolor:
                              d.severity === 'high' ? 'error.50' :
                              d.severity === 'medium-high' ? 'warning.50' :
                              d.severity === 'medium' ? 'warning.50' : 'grey.100',
                            color:
                              d.severity === 'high' ? 'error.dark' :
                              d.severity === 'medium-high' ? 'warning.dark' :
                              d.severity === 'medium' ? 'warning.dark' : 'text.secondary',
                          }}
                        />
                      ))}
                    </Stack>
                  </Box>
                )}

                {contextualSignals.length > 0 && (
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.73rem', display: 'block', mb: 0.5 }}>
                      Context
                    </Typography>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      {contextualSignals.map((d, i) => (
                        <Chip
                          key={i}
                          label={d.name}
                          size="small"
                          sx={{
                            height: 20, fontSize: '0.7rem', fontWeight: 400,
                            '& .MuiChip-label': { px: 0.75 },
                            bgcolor:
                              d.severity === 'high' ? 'error.50' :
                              d.severity === 'medium-high' ? 'warning.50' :
                              d.severity === 'medium' ? 'warning.50' : 'grey.100',
                            color:
                              d.severity === 'high' ? 'error.dark' :
                              d.severity === 'medium-high' ? 'warning.dark' :
                              d.severity === 'medium' ? 'warning.dark' : 'text.secondary',
                          }}
                        />
                      ))}
                    </Stack>
                  </Box>
                )}

                {confidence !== null && (
                  <Box sx={{ pt: 0.5 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700, fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: 0.4, minWidth: 68 }}>
                        Confidence
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={confidence}
                        sx={{
                          flex: 1,
                          height: 5,
                          borderRadius: 3,
                          bgcolor: 'grey.300',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: confidence >= 75 ? 'error.main' : confidence >= 50 ? 'warning.main' : 'grey.400',
                            borderRadius: 3,
                          },
                        }}
                      />
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', minWidth: 28, textAlign: 'right', fontSize: '0.72rem' }}>
                        {confidence}%
                      </Typography>
                    </Stack>
                  </Box>
                )}

              </Stack>
            ) : (
              <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.75rem' }}>
                None
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
