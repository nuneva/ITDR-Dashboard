import { Fragment, useState } from 'react';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { RankedEvent } from '../data/eventsData';
import { BootstrapIcon } from '../theme';

type SortColumn = 'timestamp' | 'eventType' | 'user' | 'country' | 'riskSignals';

interface AlertEventsTableProps {
  events: RankedEvent[];
}

interface DetailFieldProps {
  label: string;
  value: string | undefined | null;
}

function DetailField({ label, value }: DetailFieldProps) {
  if (!value) return null;
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600, display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontSize: '0.8rem', mt: 0.25 }}>
        {value}
      </Typography>
    </Box>
  );
}

export function AlertEventsTable({ events }: AlertEventsTableProps) {
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [sortColumn, setSortColumn] = useState<SortColumn>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleRowClick = (eventId: string) => {
    setExpandedEventId(prev => prev === eventId ? null : eventId);
  };

  const sorted = [...events].sort((a, b) => {
    const severityScore = (e: RankedEvent) => {
      const scores: Record<string, number> = { high: 3, 'medium-high': 2, medium: 1 };
      return e.detections.length > 0 ? Math.max(...e.detections.map(d => scores[d.severity] ?? 0)) : 0;
    };
    let cmp = 0;
    switch (sortColumn) {
      case 'timestamp': cmp = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(); break;
      case 'eventType': cmp = (a.context.authOutcome ?? '').localeCompare(b.context.authOutcome ?? ''); break;
      case 'user': cmp = a.account.username.localeCompare(b.account.username); break;
      case 'country': cmp = a.context.country.localeCompare(b.context.country); break;
      case 'riskSignals':
        cmp = a.detections.length - b.detections.length;
        if (cmp === 0) cmp = severityScore(a) - severityScore(b);
        break;
    }
    return sortDirection === 'asc' ? cmp : -cmp;
  });

  const columns: { key: SortColumn; label: string; width: number }[] = [
    { key: 'timestamp',   label: 'Date & Time',  width: 160 },
    { key: 'eventType',   label: 'Event Type',   width: 220 },
    { key: 'user',        label: 'User',         width: 200 },
    { key: 'country',     label: 'Country',      width: 170 },
    { key: 'riskSignals', label: 'Risk Signals', width: 280 },
  ];

  const COL_COUNT = columns.length + 1; // +1 for expand chevron column

  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: 'grey.50' }}>
            {columns.map(col => (
              <TableCell key={col.key} sx={{ width: col.width, fontWeight: 600, py: 1 }}>
                <TableSortLabel
                  active={sortColumn === col.key}
                  direction={sortColumn === col.key ? sortDirection : 'asc'}
                  onClick={() => handleSort(col.key)}
                  sx={{ '&.Mui-active': { color: 'text.primary' } }}
                >
                  <Typography variant="overline" sx={{ fontSize: '0.68rem' }}>{col.label}</Typography>
                </TableSortLabel>
              </TableCell>
            ))}
            {/* Chevron column */}
            <TableCell sx={{ width: 36, py: 1 }} />
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.map(event => {
            const isExpanded = expandedEventId === event.id;

            // Build network flags string
            const flags = [
              event.context.isVpn && 'VPN',
              event.context.isTor && 'Tor',
              event.context.isDataCenter && 'Hosting',
              event.context.isProxy && 'Proxy',
            ].filter(Boolean).join(' · ') || null;

            return (
              <Fragment key={event.id}>
                <TableRow
                  hover
                  selected={isExpanded}
                  onClick={() => handleRowClick(event.id)}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                    '&.Mui-selected': { bgcolor: 'primary.50' },
                    '&.Mui-selected:hover': { bgcolor: 'primary.100' },
                  }}
                >
                  {/* Date & Time */}
                  <TableCell>
                    <Stack spacing={0.25}>
                      <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 600 }}>
                        {new Date(event.timestamp).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', fontSize: '0.72rem' }}>
                        {new Date(event.timestamp).toLocaleTimeString('en-US', {
                          hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true,
                        })}
                      </Typography>
                    </Stack>
                  </TableCell>

                  {/* Event Type */}
                  <TableCell>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.875rem',
                          color: event.context.authOutcome === 'Success' ? 'success.dark' : 'error.main',
                        }}
                      >
                        {event.context.authOutcome === 'Success'
                          ? 'User Authentication - Success'
                          : 'User Authentication - Failure'}
                      </Typography>
                    </Stack>
                  </TableCell>

                  {/* User */}
                  <TableCell>
                    <Stack spacing={0.25}>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                        {event.account.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                        {event.account.email}
                      </Typography>
                    </Stack>
                  </TableCell>

                  {/* Country */}
                  <TableCell>
                    <Stack spacing={0.25}>
                      <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                        {event.context.country}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', fontSize: '0.72rem' }}>
                        {event.context.ipAddress}
                      </Typography>
                    </Stack>
                  </TableCell>

                  {/* Risk Signals */}
                  <TableCell>
                    {event.detections.length > 0 ? (
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                        {event.detections.slice(0, 3).map(d => (
                          <Chip
                            key={d.id}
                            label={d.name}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.68rem',
                              width: 'fit-content',
                              bgcolor:
                                d.severity === 'high' ? 'error.50' :
                                d.severity === 'medium-high' ? 'warning.50' :
                                d.severity === 'medium' ? 'warning.50' : 'grey.100',
                              color:
                                d.severity === 'high' ? 'error.dark' :
                                d.severity === 'medium-high' ? 'warning.dark' :
                                d.severity === 'medium' ? 'warning.dark' : 'text.secondary',
                              '& .MuiChip-label': { px: 0.75 },
                            }}
                          />
                        ))}
                        {event.detections.length > 3 && (
                          <Chip
                            label={`+${event.detections.length - 3} more`}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.68rem',
                              bgcolor: 'grey.200',
                              color: 'text.secondary',
                              fontWeight: 500,
                              '& .MuiChip-label': { px: 0.75 },
                            }}
                          />
                        )}
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.secondary">—</Typography>
                    )}
                  </TableCell>

                  {/* Expand chevron */}
                  <TableCell sx={{ width: 36, color: 'text.secondary' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                      <BootstrapIcon name="chevron-down" size={14} />
                    </Box>
                  </TableCell>
                </TableRow>

                {/* Expanded details row */}
                <TableRow>
                  <TableCell colSpan={COL_COUNT} sx={{ p: 0, borderBottom: isExpanded ? undefined : 'none' }}>
                    <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                      <Box sx={{ px: 3, py: 2, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider' }}>
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                            gap: 2,
                          }}
                        >
                          <DetailField label="Auth Type" value={event.context.authType} />
                          <DetailField label="Device / OS" value={event.context.device} />
                          <DetailField label="Browser" value={event.context.browser} />
                          <DetailField label="City" value={event.context.city} />
                          <DetailField label="ISP" value={event.context.asnOrg} />
                          <DetailField label="Service Plan" value={event.account.servicePlan} />
                          {flags && (
                            <Box>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600, display: 'block' }}>
                                Flags
                              </Typography>
                              <Typography variant="body2" sx={{ fontSize: '0.8rem', mt: 0.25, color: 'text.primary' }}>
                                {flags}
                              </Typography>
                            </Box>
                          )}
                          <Box sx={{ gridColumn: '1 / -1' }}>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600, display: 'block' }}>
                              Event ID
                            </Typography>
                            <Typography variant="body2" sx={{ fontSize: '0.78rem', fontFamily: 'monospace', mt: 0.25 }}>
                              {event.id}
                            </Typography>
                          </Box>
                          {event.context.userAgent && (
                            <Box sx={{ gridColumn: '1 / -1' }}>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600, display: 'block' }}>
                                User Agent
                              </Typography>
                              <Typography variant="body2" sx={{ fontSize: '0.75rem', fontFamily: 'monospace', mt: 0.25, color: 'text.secondary', wordBreak: 'break-all' }}>
                                {event.context.userAgent}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default AlertEventsTable;
