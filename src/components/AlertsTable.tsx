import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import { Alert, AlertStatus, availableUsers, currentUser } from '../data/alertsData';
import { timeWindows } from '../data/eventsData';
import { BootstrapIcon } from '../theme';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';

type AlertFilterTab = 'all' | 'assigned';

interface AlertsTableProps {
  alerts: Alert[];
  totalShowing: number;
  selectedStatuses: AlertStatus[];
  onStatusesChange: (statuses: AlertStatus[]) => void;
  selectedEventTypes: string[];
  onEventTypesChange: (types: string[]) => void;
  selectedDetections: string[];
  onDetectionsChange: (detections: string[]) => void;
  allDetectionNames: string[];
  alertFilterTab: AlertFilterTab;
  selectedTimeWindow: string;
  onTimeWindowChange: (value: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

// Severity colors
const severityColors = {
  Critical: { bg: '#FEE', text: '#C00' },
  High: { bg: '#FFECEC', text: '#B01C1C' },
  Medium: { bg: '#FFFBEB', text: '#806104' },
  Low: { bg: 'success.50', text: 'success.dark' },
};

// Triage Status with blue-purple-green palette (distinct from risk level's red-orange-yellow)
const alertStatusConfig: Record<AlertStatus, { icon: string; label: string; color: string }> = {
  'Open': { icon: 'lightning', label: 'Open', color: '#1976d2' },
  'In Progress': { icon: 'arrow-repeat', label: 'In Progress', color: '#7b1fa2' },
  'Pending': { icon: 'hourglass-split', label: 'Pending', color: '#5d4037' },
  'Escalated': { icon: 'arrow-up-circle', label: 'Escalated', color: '#c2185b' },
  'Resolved': { icon: 'check-circle', label: 'Resolved', color: 'success.dark' },
};

const allStatuses: AlertStatus[] = ['Open', 'In Progress', 'Pending', 'Escalated', 'Resolved'];

function AlertsTable({
  alerts,
  totalShowing,
  selectedStatuses,
  onStatusesChange,
  selectedDetections,
  onDetectionsChange,
  allDetectionNames,
  alertFilterTab,
  selectedTimeWindow,
  onTimeWindowChange,
  searchQuery,
  onSearchChange,
}: AlertsTableProps) {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [statusMenuAnchor, setStatusMenuAnchor] = useState<null | HTMLElement>(null);
  const [detectionMenuAnchor, setDetectionMenuAnchor] = useState<null | HTMLElement>(null);
  const [assigneeMenuAnchor, setAssigneeMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>(['unassigned', ...availableUsers.map(u => u.userId)]);
  const [detectionSearchQuery, setDetectionSearchQuery] = useState('');
  const [accountMenuAnchor, setAccountMenuAnchor] = useState<null | HTMLElement>(null);
  const [accountSearchQuery, setAccountSearchQuery] = useState('');
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [alertToAssign, setAlertToAssign] = useState<Alert | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [_refreshCounter, setRefreshCounter] = useState(0);
  const [selectedResolvedAs, setSelectedResolvedAs] = useState<Array<'Fixed' | 'False Positive'>>(['Fixed', 'False Positive']);
  const [sortColumn, setSortColumn] = useState<'rank' | 'id' | 'owner' | 'lastUpdated'>('rank');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (col: 'rank' | 'id' | 'owner' | 'lastUpdated') => {
    if (sortColumn === col) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(col);
      setSortDirection('asc');
    }
    setPage(0);
  };

  // Sync assignee filter when the All/Assigned to Me tab changes
  useEffect(() => {
    if (alertFilterTab === 'assigned') {
      setSelectedAssignees([currentUser.userId]);
    } else {
      setSelectedAssignees(['unassigned', ...availableUsers.map(u => u.userId)]);
    }
  }, [alertFilterTab]);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleStatusToggle = (status: AlertStatus) => {
    const newStatuses = selectedStatuses.includes(status)
      ? selectedStatuses.filter(s => s !== status)
      : [...selectedStatuses, status];
    onStatusesChange(newStatuses);
  };

  const handleResolvedAsToggle = (resolvedAs: 'Fixed' | 'False Positive') => {
    const newResolvedAs = selectedResolvedAs.includes(resolvedAs)
      ? selectedResolvedAs.filter(r => r !== resolvedAs)
      : [...selectedResolvedAs, resolvedAs];
    setSelectedResolvedAs(newResolvedAs);
    // Keep 'Resolved' in selectedStatuses iff at least one sub-type is selected
    const resolvedInStatuses = selectedStatuses.includes('Resolved');
    if (newResolvedAs.length > 0 && !resolvedInStatuses) {
      onStatusesChange([...selectedStatuses, 'Resolved']);
    } else if (newResolvedAs.length === 0 && resolvedInStatuses) {
      onStatusesChange(selectedStatuses.filter(s => s !== 'Resolved'));
    }
  };

  const handleDetectionToggle = (detectionId: string) => {
    const newDetections = selectedDetections.includes(detectionId)
      ? selectedDetections.filter(d => d !== detectionId)
      : [...selectedDetections, detectionId];
    onDetectionsChange(newDetections);
  };

  const handleAssigneeToggle = (userId: string) => {
    const newAssignees = selectedAssignees.includes(userId)
      ? selectedAssignees.filter(u => u !== userId)
      : [...selectedAssignees, userId];
    setSelectedAssignees(newAssignees);
  };

  // Filter detection names based on search query
  const filteredDetectionNames = detectionSearchQuery
    ? allDetectionNames.filter(name =>
        name.toLowerCase().includes(detectionSearchQuery.toLowerCase())
      )
    : allDetectionNames;

  // Filter resolved alerts by sub-type (Fixed / False Positive)
  const resolvedAsFilteredAlerts = useMemo(() => {
    if (selectedResolvedAs.length === 2) return alerts;
    return alerts.filter(alert => {
      if (alert.status !== 'Resolved') return true;
      return selectedResolvedAs.includes(alert.resolvedAs as 'Fixed' | 'False Positive');
    });
  }, [alerts, selectedResolvedAs]);

  // Filter alerts by assignee (allDetectionNames is passed as a prop from parent)
  const assigneeFilteredAlerts = selectedAssignees.length === availableUsers.length + 1
    ? resolvedAsFilteredAlerts
    : resolvedAsFilteredAlerts.filter(alert => {
        if (!alert.assignedTo) {
          return selectedAssignees.includes('unassigned');
        }
        return selectedAssignees.includes(alert.assignedTo.userId);
      });

  // All unique accounts across currently visible alerts (before account filter)
  const allAccounts = useMemo(() => {
    const map = new Map<string, { email: string; username: string }>();
    alerts.forEach(a => a.accounts.forEach(acc => {
      if (!map.has(acc.email)) map.set(acc.email, { email: acc.email, username: acc.username });
    }));
    return Array.from(map.values()).sort((a, b) => a.username.localeCompare(b.username));
  }, [alerts]);

  // Initialize selectedAccounts to all when allAccounts changes (first load)
  useEffect(() => {
    setSelectedAccounts(allAccounts.map(a => a.email));
  }, [allAccounts.length]);

  const filteredAccountList = useMemo(() =>
    allAccounts.filter(a =>
      a.username.toLowerCase().includes(accountSearchQuery.toLowerCase()) ||
      a.email.toLowerCase().includes(accountSearchQuery.toLowerCase())
    ), [allAccounts, accountSearchQuery]);

  const accountFilteredAlerts = selectedAccounts.length === allAccounts.length
    ? assigneeFilteredAlerts
    : assigneeFilteredAlerts.filter(alert =>
        alert.accounts.some(acc => selectedAccounts.includes(acc.email))
      );

  const sortedAlerts = [...accountFilteredAlerts].sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;
    switch (sortColumn) {
      case 'rank':       return (a.rank - b.rank) * dir;
      case 'id':         return a.id.localeCompare(b.id) * dir;
      case 'owner':      return (a.assignedTo?.name ?? '').localeCompare(b.assignedTo?.name ?? '') * dir;
      case 'lastUpdated': return (new Date(a.lastEventTime).getTime() - new Date(b.lastEventTime).getTime()) * dir;
      default:           return 0;
    }
  });
  const paginatedAlerts = sortedAlerts.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // Handle self-assignment - open modal
  const handleAssignToMe = (alert: Alert, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent row click
    setAlertToAssign(alert);
    setAssignModalOpen(true);
  };

  // Confirm assignment
  const confirmAssignment = () => {
    if (alertToAssign) {
      alertToAssign.assignedTo = {
        userId: currentUser.userId,
        name: currentUser.name,
        email: currentUser.email,
        initials: currentUser.initials,
        assignedAt: new Date().toISOString(),
      };
      // Show success toast
      setSnackbarMessage(`Alert ${alertToAssign.id} assigned to you successfully`);
      setSnackbarOpen(true);
      // Force re-render by incrementing refresh counter
      setRefreshCounter(prev => prev + 1);
      // Dispatch custom event to notify parent components
      window.dispatchEvent(new CustomEvent('alertAssigned', { detail: { alertId: alertToAssign.id } }));
    }
    setAssignModalOpen(false);
    setAlertToAssign(null);
  };

  // Cancel assignment
  const cancelAssignment = () => {
    setAssignModalOpen(false);
    setAlertToAssign(null);
  };

  // Close snackbar
  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <Paper elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      {/* Table Header */}
      <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Alerts
            </Typography>
            <TextField
              size="small"
              placeholder="Search alerts…"
              value={searchQuery}
              onChange={e => onSearchChange(e.target.value)}
              sx={{
                width: 240,
                '& .MuiOutlinedInput-root': {
                  color: 'primary.main',
                  '& fieldset': { borderColor: 'primary.main' },
                  '&:hover fieldset': { borderColor: 'primary.dark' },
                },
                '& .MuiOutlinedInput-input': { py: '6px' },
                '& .MuiInputAdornment-root': { color: 'primary.main' },
                '& input::placeholder': { color: 'primary.main', opacity: 0.5 },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <BootstrapIcon name="search" size={14} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
              Filter
            </Typography>
            <Button
              variant="outlined"
              size="small"
              endIcon={<BootstrapIcon name="chevron-down" size={12} />}
              onClick={(e) => setStatusMenuAnchor(e.currentTarget)}
            >
              {selectedStatuses.length === allStatuses.length && selectedResolvedAs.length === 2
                ? 'Status: All'
                : `Status (${selectedStatuses.filter(s => s !== 'Resolved').length + selectedResolvedAs.length})`}
            </Button>
            <Menu
              anchorEl={statusMenuAnchor}
              open={Boolean(statusMenuAnchor)}
              onClose={() => setStatusMenuAnchor(null)}
            >
              {/* Select All / Deselect All */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
                <MenuItem onClick={() => { onStatusesChange([...allStatuses]); setSelectedResolvedAs(['Fixed', 'False Positive']); }}>
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'primary.main' }}>
                    Select All
                  </Typography>
                </MenuItem>
                <MenuItem onClick={() => { onStatusesChange([]); setSelectedResolvedAs([]); }}>
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'text.secondary' }}>
                    Deselect All
                  </Typography>
                </MenuItem>
              </Box>

              {allStatuses.filter(s => s !== 'Resolved').map((status) => (
                <MenuItem key={status} onClick={() => handleStatusToggle(status)}>
                  <Checkbox checked={selectedStatuses.includes(status)} size="small" sx={{ mr: 1 }} />
                  <Chip
                    icon={<BootstrapIcon name={alertStatusConfig[status].icon} size={14} />}
                    label={status}
                    variant="outlined"
                    size="small"
                    sx={{ borderColor: alertStatusConfig[status].color, color: alertStatusConfig[status].color, '& .MuiChip-icon': { color: alertStatusConfig[status].color } }}
                  />
                </MenuItem>
              ))}

              {/* Resolved sub-types */}
              {(['Fixed', 'False Positive'] as const).map((resolvedAs) => (
                <MenuItem key={resolvedAs} onClick={() => handleResolvedAsToggle(resolvedAs)}>
                  <Checkbox checked={selectedResolvedAs.includes(resolvedAs)} size="small" sx={{ mr: 1 }} />
                  <Chip
                    icon={<BootstrapIcon name={alertStatusConfig['Resolved'].icon} size={14} />}
                    label={`Resolved - ${resolvedAs}`}
                    variant="outlined"
                    size="small"
                    sx={{ borderColor: alertStatusConfig['Resolved'].color, color: alertStatusConfig['Resolved'].color, '& .MuiChip-icon': { color: alertStatusConfig['Resolved'].color } }}
                  />
                </MenuItem>
              ))}
            </Menu>

            {/* Owner Filter - hidden when "My Alerts" tab is active */}
            {alertFilterTab === 'all' && <>
              <Button
                variant="outlined"
                size="small"
                endIcon={<BootstrapIcon name="chevron-down" size={12} />}
                onClick={(e) => setAssigneeMenuAnchor(e.currentTarget)}
              >
                {selectedAssignees.length === availableUsers.length + 1 ? 'Owner: All' : `Owner (${selectedAssignees.length})`}
              </Button>
              <Menu
                anchorEl={assigneeMenuAnchor}
                open={Boolean(assigneeMenuAnchor)}
                onClose={() => setAssigneeMenuAnchor(null)}
              >
                {/* Select All / Deselect All */}
                <Box sx={{ display: 'flex', borderBottom: '1px solid', borderColor: 'divider' }}>
                  <MenuItem sx={{ flex: 1 }} onClick={() => setSelectedAssignees(['unassigned', ...availableUsers.map(u => u.userId)])}>
                    <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'primary.main' }}>
                      Select All
                    </Typography>
                  </MenuItem>
                  <MenuItem sx={{ flex: 1 }} onClick={() => setSelectedAssignees([])}>
                    <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'text.secondary' }}>
                      Deselect All
                    </Typography>
                  </MenuItem>
                </Box>
                <MenuItem onClick={() => handleAssigneeToggle('unassigned')}>
                  <Checkbox
                    checked={selectedAssignees.includes('unassigned')}
                    size="small"
                    sx={{ mr: 1 }}
                  />
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', fontStyle: 'italic', color: 'text.secondary' }}>
                    Unassigned
                  </Typography>
                </MenuItem>
                {availableUsers.map((user) => (
                  <MenuItem key={user.userId} onClick={() => handleAssigneeToggle(user.userId)}>
                    <Checkbox
                      checked={selectedAssignees.includes(user.userId)}
                      size="small"
                      sx={{ mr: 1 }}
                    />
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main', fontSize: '0.75rem' }}>
                        {user.initials}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                        {user.name}{user.userId === currentUser.userId ? ' (Me)' : ''}
                      </Typography>
                    </Stack>
                  </MenuItem>
                ))}
              </Menu>
            </>}

            {/* Detection Filter */}
            <Button
              variant="outlined"
              size="small"
              endIcon={<BootstrapIcon name="chevron-down" size={12} />}
              onClick={(e) => setDetectionMenuAnchor(e.currentTarget)}
            >
              {selectedDetections.length === allDetectionNames.length ? 'Detection: All' : `Detection (${selectedDetections.length})`}
            </Button>
            <Menu
              anchorEl={detectionMenuAnchor}
              open={Boolean(detectionMenuAnchor)}
              onClose={() => {
                setDetectionMenuAnchor(null);
                setDetectionSearchQuery('');
              }}
              slotProps={{
                paper: {
                  sx: { maxHeight: 500, width: 280 }
                }
              }}
            >
              {/* Search Bar */}
              <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search detections..."
                  value={detectionSearchQuery}
                  onChange={(e) => setDetectionSearchQuery(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <BootstrapIcon name="search" size={14} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              {/* Select All / Deselect All */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
                <MenuItem onClick={() => onDetectionsChange([...allDetectionNames])}>
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'primary.main' }}>
                    Select All
                  </Typography>
                </MenuItem>
                <MenuItem onClick={() => onDetectionsChange([])}>
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'text.secondary' }}>
                    Deselect All
                  </Typography>
                </MenuItem>
              </Box>

              {/* Detection List */}
              <Box sx={{ maxHeight: 350, overflowY: 'auto' }}>
                {filteredDetectionNames.length > 0 ? (
                  filteredDetectionNames.map((detectionName) => (
                    <MenuItem key={detectionName} onClick={() => handleDetectionToggle(detectionName)}>
                      <Checkbox
                        checked={selectedDetections.includes(detectionName)}
                        size="small"
                        sx={{ mr: 1 }}
                      />
                      <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                        {detectionName}
                      </Typography>
                    </MenuItem>
                  ))
                ) : (
                  <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      No detections found
                    </Typography>
                  </Box>
                )}
              </Box>
            </Menu>

            {/* Account Filter */}
            <Button
              variant="outlined"
              size="small"
              endIcon={<BootstrapIcon name="chevron-down" size={12} />}
              onClick={(e) => setAccountMenuAnchor(e.currentTarget)}
            >
              {selectedAccounts.length === allAccounts.length ? 'Account: All' : `Account (${selectedAccounts.length})`}
            </Button>
            <Menu
              anchorEl={accountMenuAnchor}
              open={Boolean(accountMenuAnchor)}
              onClose={() => { setAccountMenuAnchor(null); setAccountSearchQuery(''); }}
              slotProps={{ paper: { sx: { maxHeight: 500, width: 280 } } }}
            >
              {/* Search */}
              <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search accounts..."
                  value={accountSearchQuery}
                  onChange={(e) => setAccountSearchQuery(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <BootstrapIcon name="search" size={14} />
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.875rem' } }}
                />
              </Box>
              {/* Select All / Deselect All */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
                <MenuItem onClick={() => setSelectedAccounts(allAccounts.map(a => a.email))}>
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'primary.main' }}>Select All</Typography>
                </MenuItem>
                <MenuItem onClick={() => setSelectedAccounts([])}>
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'text.secondary' }}>Deselect All</Typography>
                </MenuItem>
              </Box>
              {/* Account list */}
              <Box sx={{ maxHeight: 350, overflowY: 'auto' }}>
                {filteredAccountList.length > 0 ? filteredAccountList.map(acc => (
                  <MenuItem key={acc.email} onClick={() => {
                    setSelectedAccounts(prev =>
                      prev.includes(acc.email) ? prev.filter(e => e !== acc.email) : [...prev, acc.email]
                    );
                  }}>
                    <Checkbox checked={selectedAccounts.includes(acc.email)} size="small" sx={{ mr: 1 }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontSize: '0.875rem' }} noWrap>{acc.username}</Typography>
                      <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'text.secondary' }} noWrap>{acc.email}</Typography>
                    </Box>
                  </MenuItem>
                )) : (
                  <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">No accounts found</Typography>
                  </Box>
                )}
              </Box>
            </Menu>
          </Stack>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <TextField
              select
              size="small"
              value={selectedTimeWindow}
              onChange={e => onTimeWindowChange(e.target.value)}
              sx={{
                minWidth: 160,
                '& .MuiOutlinedInput-root': {
                  color: 'primary.main',
                  '& fieldset': { borderColor: 'primary.main' },
                  '&:hover fieldset': { borderColor: 'primary.dark' },
                },
                '& .MuiSelect-select': { py: '6px' },
                '& .MuiSvgIcon-root': { color: 'primary.main' },
              }}
            >
              {timeWindows.map(w => (
                <MenuItem key={w.value} value={w.value}>{w.label}</MenuItem>
              ))}
            </TextField>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
              Showing {totalShowing.toLocaleString()} alerts
            </Typography>
          </Stack>
        </Stack>
      </Box>

      {/* Table */}
      <TableContainer sx={{ borderRadius: 0 }}>
        <Table sx={{ minWidth: 1200 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ width: 90, fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('rank')}>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Typography variant="overline">Ranking</Typography>
                  <BootstrapIcon name={sortColumn === 'rank' ? (sortDirection === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-down-up'} size={11} color={sortColumn === 'rank' ? '#154545' : '#9e9e9e'} />
                </Stack>
              </TableCell>
              <TableCell sx={{ width: 160, fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('id')}>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Typography variant="overline">Alert ID</Typography>
                  <BootstrapIcon name={sortColumn === 'id' ? (sortDirection === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-down-up'} size={11} color={sortColumn === 'id' ? '#154545' : '#9e9e9e'} />
                </Stack>
              </TableCell>
              <TableCell sx={{ width: 120, fontWeight: 600, whiteSpace: 'nowrap' }}>
                <Typography variant="overline">Status</Typography>
              </TableCell>
              <TableCell sx={{ width: 140, fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('owner')}>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Typography variant="overline">Owner</Typography>
                  <BootstrapIcon name={sortColumn === 'owner' ? (sortDirection === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-down-up'} size={11} color={sortColumn === 'owner' ? '#154545' : '#9e9e9e'} />
                </Stack>
              </TableCell>
              <TableCell sx={{ width: 180, fontWeight: 600, whiteSpace: 'nowrap' }}>
                <Typography variant="overline">Affected Accounts</Typography>
              </TableCell>
              <TableCell sx={{ width: 120, fontWeight: 600, whiteSpace: 'nowrap' }}>
                <Typography variant="overline">Risk Level</Typography>
              </TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 400, whiteSpace: 'nowrap' }}>
                <Typography variant="overline">Detection Summary</Typography>
              </TableCell>
              <TableCell sx={{ width: 180, fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none' }} onClick={() => handleSort('lastUpdated')}>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Typography variant="overline">Last Updated</Typography>
                  <BootstrapIcon name={sortColumn === 'lastUpdated' ? (sortDirection === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-down-up'} size={11} color={sortColumn === 'lastUpdated' ? '#154545' : '#9e9e9e'} />
                </Stack>
              </TableCell>
              <TableCell sx={{ width: 200, fontWeight: 600, whiteSpace: 'nowrap' }}>
                <Typography variant="overline">Associated Events</Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedAlerts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} sx={{ py: 8, textAlign: 'center' }}>
                  <Stack spacing={2} alignItems="center">
                    <BootstrapIcon name="search" size={48} color="#bbb" />
                    <Box>
                      <Typography variant="h6" color="text.secondary" sx={{ mb: 0.5 }}>
                        No alerts found
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Try adjusting your filters to see more results
                      </Typography>
                    </Box>
                  </Stack>
                </TableCell>
              </TableRow>
            ) : (
              paginatedAlerts.map((alert) => {
                const severityColor = severityColors[alert.severity as keyof typeof severityColors];

                return (
                <TableRow
                  key={alert.id}
                  hover
                  onClick={() => navigate(`/alert/${alert.id}`)}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  {/* Ranking */}
                  <TableCell>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: 44,
                        height: 28,
                        px: 1,
                        borderRadius: 1,
                        bgcolor: alert.rank <= 3 ? 'error.light' : alert.rank <= 10 ? 'warning.light' : 'grey.100',
                        color: alert.rank <= 3 ? 'error.dark' : alert.rank <= 10 ? 'warning.dark' : 'text.secondary',
                        fontWeight: 700,
                        fontSize: '0.875rem',
                      }}
                    >
                      #{alert.rank}
                    </Box>
                  </TableCell>

                  {/* Alert ID */}
                  <TableCell>
                    <Link
                      to={`/alert/${alert.id}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        color: 'var(--mui-palette-primary-main)',
                        cursor: 'pointer',
                        textDecoration: 'underline',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = 'var(--mui-palette-primary-dark)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'var(--mui-palette-primary-main)';
                      }}
                    >
                      {alert.id}
                    </Link>
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <Chip
                      icon={<BootstrapIcon name={alertStatusConfig[alert.status].icon} size={14} />}
                      label={alert.status === 'Resolved' && alert.resolvedAs ? `Resolved - ${alert.resolvedAs}` : alert.status}
                      variant="outlined"
                      size="small"
                      sx={{
                        height: 24,
                        fontSize: '0.75rem',
                        borderColor: alertStatusConfig[alert.status].color,
                        color: alertStatusConfig[alert.status].color,
                        fontWeight: 600,
                        '& .MuiChip-icon': {
                          color: alertStatusConfig[alert.status].color,
                        },
                      }}
                    />
                  </TableCell>

                  {/* Assigned To */}
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    {alert.assignedTo ? (
                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <Avatar
                          sx={{
                            width: 24,
                            height: 24,
                            fontSize: '0.7rem',
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                          }}
                        >
                          {alert.assignedTo.initials}
                        </Avatar>
                        <Typography variant="caption" sx={{ fontSize: '0.75rem' }}>
                          {alert.assignedTo.name}
                        </Typography>
                      </Stack>
                    ) : (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', fontStyle: 'italic' }}>
                          Unassigned
                        </Typography>
                        <Tooltip title="Assign to me" placement="top">
                          <IconButton
                            size="small"
                            onClick={(e) => handleAssignToMe(alert, e)}
                            sx={{
                              color: 'primary.main',
                              '&:hover': {
                                bgcolor: 'primary.50',
                              },
                            }}
                          >
                            <BootstrapIcon name="person-plus" size={16} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    )}
                  </TableCell>

                  {/* Affected Accounts */}
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap>
                      {alert.accounts[0] && (
                        <Tooltip title={`Filter by ${alert.accounts[0].email}`} arrow>
                          <Chip
                            label={alert.accounts[0].email}
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAccounts([alert.accounts[0].email]);
                            }}
                            sx={{
                              height: 20,
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              bgcolor: selectedAccounts.includes(alert.accounts[0].email) && selectedAccounts.length < allAccounts.length
                                ? 'primary.50'
                                : 'grey.100',
                              color: selectedAccounts.includes(alert.accounts[0].email) && selectedAccounts.length < allAccounts.length
                                ? 'primary.main'
                                : 'text.secondary',
                              cursor: 'pointer',
                              '&:hover': { bgcolor: 'primary.50', color: 'primary.main' },
                            }}
                          />
                        </Tooltip>
                      )}
                      {alert.accounts.length > 1 && (
                        <Chip
                          label={`+${alert.accounts.length - 1} more`}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.68rem',
                            bgcolor: 'grey.200',
                            color: 'text.secondary',
                            fontWeight: 500,
                          }}
                        />
                      )}
                    </Stack>
                  </TableCell>

                  {/* Risk Level */}
                  <TableCell>
                    <Chip
                      label={`${alert.severity} Risk`}
                      size="small"
                      sx={{
                        height: 24,
                        fontSize: '0.75rem',
                        bgcolor: severityColor.bg,
                        color: severityColor.text,
                        fontWeight: 600,
                      }}
                    />
                  </TableCell>

                  {/* Detection Pattern & Risk Signals */}
                  <TableCell>
                    <Stack spacing={0.5}>
                      {/* Detection name - bold text on first line */}
                      <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 700 }}>
                        {alert.detectionName}
                      </Typography>

                      {/* Signal chips on second line — primary first, then supporting */}
                      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                        {[...alert.detections]
                          .sort((a, b) => {
                            const order: Record<string, number> = { primary: 0, supporting: 1, contextual: 2 };
                            return (order[a.role ?? 'contextual'] ?? 2) - (order[b.role ?? 'contextual'] ?? 2);
                          })
                          .slice(0, 3)
                          .map((detection, idx) => {
                            const isPrimary = detection.role === 'primary';
                            return (
                              <Chip
                                key={idx}
                                label={isPrimary ? `Primary: ${detection.name}` : detection.name}
                                size="small"
                                sx={{
                                  height: 24,
                                  fontSize: '0.75rem',
                                  fontWeight: isPrimary ? 600 : 500,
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
                        {alert.detections.length > 3 && (
                          <Chip
                            label={`+${alert.detections.length - 3} more`}
                            size="small"
                            sx={{
                              height: 24,
                              fontSize: '0.75rem',
                              bgcolor: 'grey.200',
                              color: 'text.primary',
                              fontWeight: 500,
                            }}
                          />
                        )}
                      </Stack>
                    </Stack>
                  </TableCell>

                  {/* Last Updated */}
                  <TableCell>
                    <Stack spacing={0.5}>
                      <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
                        {alert.timeAgo}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                        {new Date(alert.lastEventTime).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                        {new Date(alert.lastEventTime).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </Typography>
                    </Stack>
                  </TableCell>

                  {/* Associated Events */}
                  <TableCell>
                    <Stack spacing={0.5}>
                      <Typography variant="body2" sx={{ fontSize: '0.9rem', fontWeight: 600 }}>
                        {alert.eventCount} event{alert.eventCount !== 1 ? 's' : ''}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                        {alert.accountCount} account{alert.accountCount !== 1 ? 's' : ''}
                      </Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[8, 25, 50, 100]}
        component="div"
        count={sortedAlerts.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{ borderTop: '1px solid', borderColor: 'divider' }}
      />

      {/* Assignment Confirmation Modal */}
      <Dialog
        open={assignModalOpen}
        onClose={cancelAssignment}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Assign Alert to Me
            </Typography>
            {alertToAssign && (
              <Chip
                icon={<BootstrapIcon name={alertStatusConfig[alertToAssign.status].icon} size={14} />}
                label={alertToAssign.status}
                variant="outlined"
                size="small"
                sx={{
                  height: 26,
                  fontSize: '0.75rem',
                  borderColor: alertStatusConfig[alertToAssign.status].color,
                  color: alertStatusConfig[alertToAssign.status].color,
                  fontWeight: 600,
                  '& .MuiChip-icon': {
                    color: alertStatusConfig[alertToAssign.status].color,
                  },
                }}
              />
            )}
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Are you sure you want to assign this alert to yourself?
            </Typography>
            {alertToAssign && (
              <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1, border: 1, borderColor: 'grey.200' }}>
                <Stack spacing={1}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', textTransform: 'uppercase' }}>
                      Alert ID
                    </Typography>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.85rem', fontWeight: 600 }}>
                      {alertToAssign.id}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', textTransform: 'uppercase' }}>
                      Detection
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                      {alertToAssign.detectionName}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', textTransform: 'uppercase' }}>
                      Risk Signals
                    </Typography>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5, mt: 0.5 }}>
                      {(() => {
                        const isImpossibleTravel = alertToAssign.detectionName === 'Impossible Travel';

                        if (isImpossibleTravel) {
                          const primaryTrigger = alertToAssign.detections.find(d => d.id === 'fast_travel');
                          const supportingSignalIds = ['country_change', 'new_user_agent', 'new_ip_address', 'new_asn'];
                          const supportingSignals = alertToAssign.detections.filter(d => supportingSignalIds.includes(d.id));
                          const displaySignals = primaryTrigger ? [primaryTrigger, ...supportingSignals.slice(0, 4)] : alertToAssign.detections.slice(0, 5);

                          return displaySignals.map((detection, idx) => {
                            const isPrimary = detection.id === 'fast_travel';
                            return (
                              <Chip
                                key={idx}
                                label={isPrimary ? `Primary: ${detection.name}` : detection.name}
                                size="small"
                                sx={{
                                  height: 22,
                                  fontSize: '0.7rem',
                                  fontWeight: isPrimary ? 600 : 500,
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
                          });
                        } else {
                          return alertToAssign.detections.slice(0, 5).map((detection, idx) => (
                            <Chip
                              key={idx}
                              label={detection.name}
                              size="small"
                              sx={{
                                height: 22,
                                fontSize: '0.7rem',
                                fontWeight: 500,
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
                          ));
                        }
                      })()}
                      {alertToAssign.detections.length > 5 && (
                        <Chip
                          label={`+${alertToAssign.detections.length - 5} more`}
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: '0.7rem',
                            bgcolor: 'grey.200',
                            color: 'text.primary',
                            fontWeight: 500,
                          }}
                        />
                      )}
                    </Stack>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', textTransform: 'uppercase' }}>
                      Owner
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.8rem' }}>
                        {currentUser.initials}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {currentUser.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {currentUser.email}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                </Stack>
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={cancelAssignment} variant="outlined" sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button onClick={confirmAssignment} variant="contained" sx={{ textTransform: 'none' }}>
            Confirm Assignment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Toast */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <MuiAlert
          onClose={handleSnackbarClose}
          severity="success"
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </MuiAlert>
      </Snackbar>
    </Paper>
  );
}

export default AlertsTable;
