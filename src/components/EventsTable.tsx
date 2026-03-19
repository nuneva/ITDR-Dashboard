import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { EventDrawer } from './EventDrawer';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import TableSortLabel from '@mui/material/TableSortLabel';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { BootstrapIcon } from '../theme';
import { RankedEvent } from '../data/eventsData';
import { generatedAlerts } from '../data/alertsData';

type DateRangeOption = '12h' | '24h' | '7d' | '30d' | '60d' | 'custom';
type OutcomeFilter = 'all' | 'success' | 'failure';
type SortColumn = 'timestamp' | 'eventType' | 'user' | 'country' | 'riskSignals' | 'associatedAlert';

interface EventsTableProps {
  events: RankedEvent[];
}

function getAssociatedAlertIds(event: RankedEvent): string[] {
  return generatedAlerts
    .filter(alert =>
      alert.events.some(e => e.id === event.id) ||
      alert.accounts.some(a => a.id === event.account.id)
    )
    .map(alert => alert.id);
}


function getRangeCutoff(option: DateRangeOption): number | null {
  const h = (n: number) => n * 60 * 60 * 1000;
  switch (option) {
    case '12h': return Date.now() - h(12);
    case '24h': return Date.now() - h(24);
    case '7d':  return Date.now() - h(24 * 7);
    case '30d': return Date.now() - h(24 * 30);
    case '60d': return Date.now() - h(24 * 60);
    default:    return null;
  }
}

function EventsTable({ events }: EventsTableProps) {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeOption>('30d');
  const [customStart, setCustomStart] = useState<Dayjs | null>(dayjs().subtract(7, 'day'));
  const [customEnd, setCustomEnd] = useState<Dayjs | null>(dayjs());
  const [outcome, setOutcome] = useState<OutcomeFilter>('all');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [countrySearch, setCountrySearch] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<RankedEvent | null>(null);
  const [sortColumn, setSortColumn] = useState<SortColumn>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
    setPage(0);
  };

  const allCountries = useMemo(
    () => [...new Set(events.map(e => e.context.country))].sort(),
    [events]
  );

  const visibleCountries = useMemo(
    () => countrySearch.trim()
      ? allCountries.filter(c => c.toLowerCase().includes(countrySearch.toLowerCase()))
      : allCountries,
    [allCountries, countrySearch]
  );

  const allUsers = useMemo(
    () => [...new Set(events.map(e => e.account.username))].sort(),
    [events]
  );

  const visibleUsers = useMemo(
    () => userSearch.trim()
      ? allUsers.filter(u => u.toLowerCase().includes(userSearch.toLowerCase()))
      : allUsers,
    [allUsers, userSearch]
  );

  const filteredEvents = useMemo(() => {
    let result = events;

    // Date range
    if (dateRange !== 'custom') {
      const cutoff = getRangeCutoff(dateRange);
      if (cutoff !== null) {
        result = result.filter(e => new Date(e.timestamp).getTime() >= cutoff);
      }
    } else {
      if (customStart) result = result.filter(e => new Date(e.timestamp).getTime() >= customStart.valueOf());
      if (customEnd)   result = result.filter(e => new Date(e.timestamp).getTime() <= customEnd.valueOf());
    }

    // Country
    if (selectedCountries.length > 0) {
      result = result.filter(e => selectedCountries.includes(e.context.country));
    }

    // User
    if (selectedUsers.length > 0) {
      result = result.filter(e => selectedUsers.includes(e.account.username));
    }

    // Outcome
    if (outcome !== 'all') {
      const target = outcome === 'success' ? 'Success' : 'Failure';
      result = result.filter(e => e.context.authOutcome === target);
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(e =>
        e.id.toLowerCase().includes(q) ||
        e.account.username.toLowerCase().includes(q) ||
        e.account.email.toLowerCase().includes(q) ||
        e.context.country.toLowerCase().includes(q) ||
        e.context.ipAddress.includes(q)
      );
    }

    return result;
  }, [events, dateRange, customStart, customEnd, selectedCountries, selectedUsers, outcome, searchQuery]);

  // Precompute alert count per account for fast sort
  const alertCountByAccountId = useMemo(() => {
    const map = new Map<string, number>();
    generatedAlerts.forEach(alert => {
      alert.accounts.forEach(a => {
        map.set(a.id, (map.get(a.id) ?? 0) + 1);
      });
    });
    return map;
  }, []);

  const sortedFilteredEvents = useMemo(() => {
    const severityScore = (e: RankedEvent) => {
      const scores: Record<string, number> = { high: 3, 'medium-high': 2, medium: 1 };
      return e.detections.length > 0 ? Math.max(...e.detections.map(d => scores[d.severity] ?? 0)) : 0;
    };
    const sorted = [...filteredEvents].sort((a, b) => {
      let cmp = 0;
      switch (sortColumn) {
        case 'timestamp':
          cmp = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(); break;
        case 'eventType':
          cmp = (a.context.authOutcome ?? '').localeCompare(b.context.authOutcome ?? ''); break;
        case 'user':
          cmp = a.account.username.localeCompare(b.account.username); break;
        case 'country':
          cmp = a.context.country.localeCompare(b.context.country); break;
        case 'riskSignals':
          cmp = a.detections.length - b.detections.length;
          if (cmp === 0) cmp = severityScore(a) - severityScore(b);
          break;
        case 'associatedAlert':
          cmp = (alertCountByAccountId.get(a.account.id) ?? 0) - (alertCountByAccountId.get(b.account.id) ?? 0); break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [filteredEvents, sortColumn, sortDirection, alertCountByAccountId]);

  const paginatedEvents = sortedFilteredEvents.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);

  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  return (
    <Paper elevation={0} sx={{ borderRadius: 2, overflow: 'hidden' }}>

      {/* Header + Filters */}
      <Box sx={{ px: 2.5, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Events</Typography>
            <TextField
              size="small"
              placeholder="Search events…"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setPage(0); }}
              sx={{ width: 260 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <BootstrapIcon name="search" style={{ fontSize: '0.85rem', opacity: 0.45 }} />
                  </InputAdornment>
                ),
              }}
            />
            {/* Filter label */}
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500, pl: 0.5 }}>
              Filter
            </Typography>
            {/* Outcome */}
            <ToggleButtonGroup
              size="small"
              value={outcome}
              exclusive
              onChange={(_, val) => { if (val !== null) { setOutcome(val); setPage(0); } }}
              sx={{
                '& .MuiToggleButton-root': {
                  px: 1.5,
                  py: 0.5,
                  fontSize: '0.8rem',
                  textTransform: 'none',
                  borderColor: 'divider',
                },
                '& .MuiToggleButton-root.Mui-selected[value="success"]': {
                  bgcolor: 'success.50',
                  color: 'success.dark',
                  borderColor: 'success.light',
                },
                '& .MuiToggleButton-root.Mui-selected[value="failure"]': {
                  bgcolor: 'error.50',
                  color: 'error.dark',
                  borderColor: 'error.light',
                },
              }}
            >
              <ToggleButton value="all">All</ToggleButton>
              <ToggleButton value="success">Success</ToggleButton>
              <ToggleButton value="failure">Failure</ToggleButton>
            </ToggleButtonGroup>
            {/* Country */}
            <Select
              size="small"
              multiple
              displayEmpty
              value={selectedCountries}
              onChange={e => { setSelectedCountries(e.target.value as string[]); setPage(0); }}
              onClose={() => setCountrySearch('')}
              renderValue={(selected) => {
                if (selected.length === 0) return 'All Countries';
                if (selected.length === 1) return selected[0];
                return `${selected.length} countries`;
              }}
              sx={{ minWidth: 155 }}
              MenuProps={{ autoFocus: false }}
            >
              <ListSubheader sx={{ px: 1, pt: 1, pb: 0.5, lineHeight: 'unset' }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Search countries…"
                  value={countrySearch}
                  onChange={e => setCountrySearch(e.target.value)}
                  onKeyDown={e => e.stopPropagation()}
                  autoFocus
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <BootstrapIcon name="search" style={{ fontSize: '0.8rem', opacity: 0.45 }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </ListSubheader>
              {visibleCountries.map(country => (
                <MenuItem key={country} value={country} dense>
                  <Checkbox checked={selectedCountries.includes(country)} size="small" sx={{ py: 0.25 }} />
                  <ListItemText primary={country} primaryTypographyProps={{ fontSize: '0.875rem' }} />
                </MenuItem>
              ))}
              {visibleCountries.length === 0 && (
                <MenuItem disabled dense>
                  <ListItemText primary="No countries found" primaryTypographyProps={{ fontSize: '0.875rem', color: 'text.disabled' }} />
                </MenuItem>
              )}
            </Select>
            {/* User */}
            <Select
              size="small"
              multiple
              displayEmpty
              value={selectedUsers}
              onChange={e => { setSelectedUsers(e.target.value as string[]); setPage(0); }}
              onClose={() => setUserSearch('')}
              renderValue={(selected) => {
                if (selected.length === 0) return 'All Users';
                if (selected.length === 1) return selected[0];
                return `${selected.length} users`;
              }}
              sx={{ minWidth: 155 }}
              MenuProps={{ autoFocus: false }}
            >
              <ListSubheader sx={{ px: 1, pt: 1, pb: 0.5, lineHeight: 'unset' }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Search users…"
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  onKeyDown={e => e.stopPropagation()}
                  autoFocus
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <BootstrapIcon name="search" style={{ fontSize: '0.8rem', opacity: 0.45 }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </ListSubheader>
              {visibleUsers.map(user => (
                <MenuItem key={user} value={user} dense>
                  <Checkbox checked={selectedUsers.includes(user)} size="small" sx={{ py: 0.25 }} />
                  <ListItemText primary={user} primaryTypographyProps={{ fontSize: '0.875rem' }} />
                </MenuItem>
              ))}
              {visibleUsers.length === 0 && (
                <MenuItem disabled dense>
                  <ListItemText primary="No users found" primaryTypographyProps={{ fontSize: '0.875rem', color: 'text.disabled' }} />
                </MenuItem>
              )}
            </Select>
            {/* Date Range */}
            <Select
              size="small"
              value={dateRange}
              onChange={e => { setDateRange(e.target.value as DateRangeOption); setPage(0); }}
              sx={{ minWidth: 165 }}
            >
              <MenuItem value="12h">Last 12 hours</MenuItem>
              <MenuItem value="24h">Last 24 hours</MenuItem>
              <MenuItem value="7d">Last 7 days</MenuItem>
              <MenuItem value="30d">Last 30 days</MenuItem>
              <MenuItem value="60d">Last 60 days</MenuItem>
              <MenuItem value="custom">Custom range…</MenuItem>
            </Select>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Showing {sortedFilteredEvents.length.toLocaleString()} of {events.length.toLocaleString()} events
          </Typography>
        </Stack>

        {/* Custom date range pickers */}
        {dateRange === 'custom' && (
          <Box mt={1.5}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <DateTimePicker
                  label="From"
                  value={customStart}
                  onChange={v => { setCustomStart(v); setPage(0); }}
                  ampm={false}
                  format="YYYY-MM-DD HH:mm"
                  slotProps={{ textField: { size: 'small', sx: { width: 210 } } }}
                />
                <Typography variant="body2" color="text.secondary">to</Typography>
                <DateTimePicker
                  label="To"
                  value={customEnd}
                  onChange={v => { setCustomEnd(v); setPage(0); }}
                  ampm={false}
                  format="YYYY-MM-DD HH:mm"
                  slotProps={{ textField: { size: 'small', sx: { width: 210 } } }}
                />
              </Stack>
            </LocalizationProvider>
          </Box>
        )}
      </Box>

      {/* Table */}
      <TableContainer sx={{ borderRadius: 0 }}>
        <Table sx={{ minWidth: 1500 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              {([
                { key: 'timestamp',      label: 'Date & Time',       width: 160 },
                { key: 'eventType',      label: 'Event Type',        width: 220 },
                { key: 'user',           label: 'User',              width: 200 },
                { key: 'country',        label: 'Country',           width: 170 },
                { key: 'riskSignals',    label: 'Risk Signals',      width: 200 },
                { key: 'associatedAlert',label: 'Associated Alert',  width: 220 },
              ] as { key: SortColumn; label: string; width: number }[]).map(col => (
                <TableCell key={col.key} sx={{ width: col.width, fontWeight: 600 }}>
                  <TableSortLabel
                    active={sortColumn === col.key}
                    direction={sortColumn === col.key ? sortDirection : 'asc'}
                    onClick={() => handleSort(col.key)}
                    sx={{
                      '& .MuiTableSortLabel-root': { color: 'text.secondary' },
                      '&.Mui-active': { color: 'text.primary' },
                    }}
                  >
                    <Typography variant="overline">{col.label}</Typography>
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedEvents.map((event) => {
              const associatedAlertIds = getAssociatedAlertIds(event);

              return (
                <TableRow
                  key={event.id}
                  hover
                  selected={selectedEvent?.id === event.id}
                  onClick={() => setSelectedEvent(event)}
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
                        {event.detections.slice(0, 3).map((d) => (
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

                  {/* Associated Alert */}
                  <TableCell>
                    {associatedAlertIds.length > 0 ? (
                      <Stack spacing={0.5}>
                        <Typography
                          variant="caption"
                          onClick={(e) => { e.stopPropagation(); navigate(`/alert/${associatedAlertIds[0]}`); }}
                          sx={{
                            fontFamily: 'monospace',
                            fontSize: '0.7rem',
                            color: 'primary.main',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                            '&:hover': { color: 'primary.dark' },
                          }}
                        >
                          {associatedAlertIds[0]}
                        </Typography>
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.disabled">—</Typography>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[25, 50, 100]}
        component="div"
        count={sortedFilteredEvents.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />

      {/* Event detail drawer */}
      <EventDrawer
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </Paper>
  );
}

export default EventsTable;
