import { useState, useMemo, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { BootstrapIcon } from '../theme';
import { generateAccountHistory } from '../data/eventsData';
import type { RankedEvent } from '../data/eventsData';

export interface CountryInvestigationModalProps {
  open: boolean;
  onClose: () => void;
  accountId: string;
  accountName: string;
  /** ISO date string (YYYY-MM-DD) — start of the alert's event window */
  defaultStartDate: string;
  /** ISO date string (YYYY-MM-DD) — end of the alert's event window */
  defaultEndDate: string;
}

function flagEmoji(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2) return '🌐';
  return countryCode
    .toUpperCase()
    .split('')
    .map(c => String.fromCodePoint(c.charCodeAt(0) + 127397))
    .join('');
}

function formatTimestamp(ts: string): { date: string; time: string } {
  const d = new Date(ts);
  return {
    date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
  };
}

type RangePreset = '6h' | '12h' | '24h' | '7d' | '60d' | 'custom';

const PRESET_OPTIONS: { value: RangePreset; label: string }[] = [
  { value: '6h',    label: 'Last 6 hours'  },
  { value: '12h',   label: 'Last 12 hours' },
  { value: '24h',   label: 'Last 24 hours' },
  { value: '7d',    label: 'Last 7 days'   },
  { value: '60d',   label: 'Last 60 days'  },
  { value: 'custom', label: 'Custom Range' },
];

export function CountryInvestigationModal({
  open,
  onClose,
  accountId,
  accountName,
  defaultEndDate,
}: CountryInvestigationModalProps) {
  const [rangePreset, setRangePreset] = useState<RangePreset>('60d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const allEvents = useMemo<RankedEvent[]>(
    () => generateAccountHistory(accountId, 30),
    [accountId],
  );

  // Anchor presets to the latest event in the account history so mock data
  // with fixed past timestamps produces meaningful results.
  const refNow = useMemo(() => {
    if (allEvents.length > 0) {
      return Math.max(...allEvents.map(e => new Date(e.timestamp).getTime()));
    }
    return new Date(defaultEndDate).getTime();
  }, [allEvents, defaultEndDate]);

  // Compute start/end for a given preset relative to refNow
  const computePresetRange = (preset: Exclude<RangePreset, 'custom'>) => {
    const end = dayjs(refNow);
    const offsets: Record<string, [number, 'hour' | 'day']> = {
      '6h': [6, 'hour'], '12h': [12, 'hour'], '24h': [24, 'hour'],
      '7d': [7, 'day'],  '60d': [60, 'day'],
    };
    const [amount, unit] = offsets[preset];
    return {
      start: end.subtract(amount, unit).format('YYYY-MM-DDTHH:mm'),
      end:   end.format('YYYY-MM-DDTHH:mm'),
    };
  };

  useEffect(() => {
    if (open) {
      setRangePreset('60d');
      setSearchQuery('');
      const { start, end } = computePresetRange('60d');
      setStartDate(start);
      setEndDate(end);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, accountId]);

  const handlePresetChange = (preset: RangePreset) => {
    setRangePreset(preset);
    if (preset !== 'custom') {
      const { start, end } = computePresetRange(preset);
      setStartDate(start);
      setEndDate(end);
    }
  };

  const dateFiltered = useMemo(() => {
    const start = startDate ? new Date(startDate) : null;
    const end   = endDate   ? new Date(endDate)   : null;
    return allEvents.filter(ev => {
      const t = new Date(ev.timestamp);
      if (start && t < start) return false;
      if (end   && t > end)   return false;
      return true;
    });
  }, [allEvents, startDate, endDate]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return dateFiltered;
    return dateFiltered.filter(ev => {
      const ctx = ev.context;
      return (
        ctx.country?.toLowerCase().includes(q) ||
        ctx.city?.toLowerCase().includes(q) ||
        ctx.countryCode?.toLowerCase().includes(q) ||
        ctx.ipAddress?.toLowerCase().includes(q)
      );
    });
  }, [dateFiltered, searchQuery]);

  const uniqueCountries = useMemo(() => {
    const map = new Map<string, { name: string; code: string; count: number }>();
    filteredEvents.forEach(ev => {
      const key = ev.context.countryCode || ev.context.country;
      const ex = map.get(key);
      if (ex) ex.count++;
      else map.set(key, { name: ev.context.country, code: ev.context.countryCode || '', count: 1 });
    });
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [filteredEvents]);

  const HEADER_CELL_SX = {
    fontWeight: 700,
    fontSize: '0.72rem',
    color: 'text.secondary',
    bgcolor: 'grey.50',
    py: 1.25,
    whiteSpace: 'nowrap' as const,
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>

      {/* ── Title ─────────────────────────────────────────────────────────────── */}
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Country Investigation
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Historical country access patterns for{' '}
              <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>
                {accountName}
              </Box>
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose}>
            <BootstrapIcon name="x" size={16} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Divider />

      {/* ── Filters + Table (no padding — controlled internally) ─────────────── */}
      <DialogContent sx={{ p: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        {/* Filters */}
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <TextField
              size="small"
              placeholder="Search countries, cities, or IPs..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              sx={{ flex: 1, minWidth: 180 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <BootstrapIcon name="search" size={13} color="#9e9e9e" />
                  </InputAdornment>
                ),
                ...(searchQuery ? {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setSearchQuery('')} edge="end">
                        <BootstrapIcon name="x" size={12} />
                      </IconButton>
                    </InputAdornment>
                  ),
                } : {}),
              }}
            />
            {/* Range preset chips */}
            <Stack direction="row" spacing={0.5}>
              {PRESET_OPTIONS.map(opt => {
                const isActive = rangePreset === opt.value;
                return (
                  <Chip
                    key={opt.value}
                    label={opt.label}
                    size="small"
                    onClick={() => handlePresetChange(opt.value)}
                    sx={{
                      height: 28,
                      fontSize: '0.72rem',
                      fontWeight: isActive ? 600 : 400,
                      cursor: 'pointer',
                      bgcolor: isActive ? 'primary.main' : 'transparent',
                      color: isActive ? 'white' : 'text.secondary',
                      border: '1px solid',
                      borderColor: isActive ? 'primary.main' : 'divider',
                      '&:hover': {
                        bgcolor: isActive ? 'primary.dark' : 'action.hover',
                      },
                    }}
                  />
                );
              })}
            </Stack>
          </Stack>

          {/* Custom date range pickers — only shown when "Custom Range" is active */}
          {rangePreset === 'custom' && (
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 1.5 }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  label="From"
                  value={startDate ? dayjs(startDate) : null}
                  onChange={(v: Dayjs | null) => setStartDate(v ? v.format('YYYY-MM-DDTHH:mm') : '')}
                  format="YYYY-MM-DD HH:mm"
                  ampm={false}
                  slotProps={{ textField: { size: 'small', sx: { width: 210 } } }}
                />
                <Typography variant="body2" color="text.disabled">—</Typography>
                <DateTimePicker
                  label="To"
                  value={endDate ? dayjs(endDate) : null}
                  onChange={(v: Dayjs | null) => setEndDate(v ? v.format('YYYY-MM-DDTHH:mm') : '')}
                  format="YYYY-MM-DD HH:mm"
                  ampm={false}
                  slotProps={{ textField: { size: 'small', sx: { width: 210 } } }}
                />
              </LocalizationProvider>
            </Stack>
          )}

          {/* Country chips + result count */}
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.25, flexWrap: 'wrap', gap: 0.75 }}>
            <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
              {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
              {filteredEvents.length !== allEvents.length && (
                <Box component="span" color="text.disabled"> of {allEvents.length} total</Box>
              )}
              {uniqueCountries.length > 0 && ' across'}
            </Typography>
            {uniqueCountries.slice(0, 6).map(c => (
              <Chip
                key={c.code || c.name}
                label={`${flagEmoji(c.code)} ${c.name} (${c.count})`}
                size="small"
                onClick={() => setSearchQuery(searchQuery === c.name ? '' : c.name)}
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  bgcolor: searchQuery === c.name ? 'primary.50' : 'background.paper',
                  border: '1px solid',
                  borderColor: searchQuery === c.name ? 'primary.300' : 'divider',
                  '&:hover': { bgcolor: 'primary.50', borderColor: 'primary.300' },
                }}
              />
            ))}
            {uniqueCountries.length > 6 && (
              <Typography variant="caption" color="text.secondary">
                +{uniqueCountries.length - 6} more
              </Typography>
            )}
          </Stack>
        </Box>

        {/* Table */}
        <Box sx={{ overflow: 'auto', flex: 1, maxHeight: 420 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={HEADER_CELL_SX}>Date & Time</TableCell>
                <TableCell sx={HEADER_CELL_SX}>Country</TableCell>
                <TableCell sx={HEADER_CELL_SX}>City</TableCell>
                <TableCell sx={HEADER_CELL_SX}>IP Address</TableCell>
                <TableCell sx={HEADER_CELL_SX}>Network</TableCell>
                <TableCell sx={HEADER_CELL_SX}>Auth</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredEvents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Box sx={{ py: 5, textAlign: 'center' }}>
                      <BootstrapIcon name="geo-alt" size={28} color="#bdbdbd" />
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        No events found for this filter
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                filteredEvents.map((ev, i) => {
                  const ctx = ev.context;
                  const { date, time } = formatTimestamp(ev.timestamp);
                  const authOutcome = ctx.authOutcome || 'Success';
                  const hasVpn = ctx.isVpn || ev.detections?.some(d => d.id === 'vpn_ip_address');
                  const hasTor = ctx.isTor || ev.detections?.some(d => d.id === 'tor_ip_address');
                  const hasProxy = ctx.isProxy;
                  const hasDc = ctx.isDataCenter || ev.detections?.some(d => d.id === 'data_center_ip_address');

                  return (
                    <TableRow
                      key={ev.id}
                      sx={{ bgcolor: i % 2 === 0 ? 'background.paper' : 'grey.50', '&:hover': { bgcolor: 'action.hover' } }}
                    >
                      {/* Date & Time */}
                      <TableCell sx={{ py: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.78rem', lineHeight: 1.3 }}>
                          {date}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                          {time}
                        </Typography>
                      </TableCell>

                      {/* Country */}
                      <TableCell sx={{ py: 1 }}>
                        <Stack direction="row" spacing={0.75} alignItems="center">
                          <Typography sx={{ fontSize: '1.05rem', lineHeight: 1, userSelect: 'none' }}>
                            {flagEmoji(ctx.countryCode || '')}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {ctx.country}
                          </Typography>
                        </Stack>
                      </TableCell>

                      {/* City */}
                      <TableCell sx={{ py: 1 }}>
                        <Typography variant="body2" color={ctx.city ? 'text.primary' : 'text.disabled'}>
                          {ctx.city || '—'}
                        </Typography>
                      </TableCell>

                      {/* IP Address */}
                      <TableCell sx={{ py: 1 }}>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                          {ctx.ipAddress}
                        </Typography>
                      </TableCell>

                      {/* Network */}
                      <TableCell sx={{ py: 1 }}>
                        {(hasVpn || hasTor || hasProxy || hasDc) ? (
                          <Stack direction="row" spacing={0.4} flexWrap="wrap">
                            {hasTor && <Chip label="Tor" size="small" color="error" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700 }} />}
                            {hasVpn && <Chip label="VPN" size="small" color="warning" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700 }} />}
                            {hasProxy && <Chip label="Proxy" size="small" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700 }} />}
                            {hasDc && <Chip label="DC" size="small" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700 }} />}
                          </Stack>
                        ) : (
                          <Typography variant="caption" color="text.disabled">Direct</Typography>
                        )}
                      </TableCell>

                      {/* Auth */}
                      <TableCell sx={{ py: 1 }}>
                        <Stack
                          direction="row" spacing={0.4} alignItems="center"
                          sx={{
                            display: 'inline-flex', px: 0.75, py: '3px', borderRadius: 0.75,
                            bgcolor: authOutcome === 'Success' ? 'success.50' : '#FFEBEE',
                          }}
                        >
                          <BootstrapIcon
                            name={authOutcome === 'Success' ? 'check-circle-fill' : 'x-circle-fill'}
                            size={10}
                            color={authOutcome === 'Success' ? '#0B6B38' : '#B71C1C'}
                          />
                          <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: authOutcome === 'Success' ? 'success.dark' : '#B71C1C', lineHeight: 1 }}>
                            {authOutcome}
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Box>

      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>

    </Dialog>
  );
}
