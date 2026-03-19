import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Container from '@mui/material/Container';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Select from '@mui/material/Select';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Drawer from '@mui/material/Drawer';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Checkbox from '@mui/material/Checkbox';
import { BootstrapIcon } from '../theme';
import { generatedAlerts, getSocDetectionById, availableUsers, currentUser, type TriageEntry } from '../data/alertsData';
import { AlertStatus, eventTypeToDetectionMap } from '../data/eventsData';
import SecurityRiskTimeline from '../components/SecurityRiskTimeline';
import { SignalDetails } from '../components/SignalDetails';
import { ImpossibleTravelTimeline } from '../components/ImpossibleTravelTimeline';
import { BruteForceTimeline } from '../components/BruteForceTimeline';
import { AlertEvidenceSummary } from '../components/AlertEvidenceSummary';
import { AlertEventsTable } from '../components/AlertEventsTable';

type TabValue = 'summary' | 'triage' | 'timeline';

// Severity color mapping
const severityColors = {
  Critical: { bg: '#FEE', text: '#C00' },
  High: { bg: '#FFECEC', text: '#B01C1C' },
  Medium: { bg: '#FFFBEB', text: '#806104' },
  Low: { bg: 'success.50', text: 'success.dark' },
};

// Alert Status configuration
const alertStatusConfig: Record<AlertStatus, { icon: string; label: string; color: string }> = {
  'Open': { icon: 'lightning', label: 'Open', color: '#1976d2' },
  'In Progress': { icon: 'arrow-repeat', label: 'In Progress', color: '#7b1fa2' },
  'Pending': { icon: 'hourglass-split', label: 'Pending', color: '#5d4037' },
  'Escalated': { icon: 'arrow-up-circle', label: 'Escalated', color: '#c2185b' },
  'Resolved': { icon: 'check-circle', label: 'Resolved', color: '#0B6B38' },
};


function AlertDetailPage() {
  const { alertId } = useParams<{ alertId: string }>();
  const navigate = useNavigate();

  // Find the alert first - before any state that depends on it
  const alert = generatedAlerts.find(a => a.id === alertId);

  const [activeTab, setActiveTab] = useState<TabValue>('summary');


  // Unified triage modal
  const [triageModalOpen, setTriageModalOpen] = useState(false);
  const [modalStatus, setModalStatus] = useState<AlertStatus>('Open');
  const [modalResolvedAs, setModalResolvedAs] = useState<'Fixed' | 'False Positive' | ''>('');
  const [modalAssigneeId, setModalAssigneeId] = useState<string>('unassigned');
  const [modalComment, setModalComment] = useState('');
  const [assigneeSearch, setAssigneeSearch] = useState('');

  // Activity history popover anchor
  const [historyAnchorEl, setHistoryAnchorEl] = useState<null | HTMLElement>(null);

  // Signal drawer state
  const [signalDrawerOpen, setSignalDrawerOpen] = useState(false);
  const [selectedSignal, _setSelectedSignal] = useState<{ detection: any; metadata?: any } | null>(null); // kept for Drawer

  // Expandable panel state
  const [expandedPanels, setExpandedPanels] = useState<{ timeline: boolean }>({
    timeline: true,
  });

  // Triage workflow state - tracking completed steps by detection ID
  const [completedSteps, setCompletedSteps] = useState<Record<string, Set<number>>>({});

  // Selected event for timeline navigation
  const [selectedEventId, _setSelectedEventId] = useState<string | undefined>(undefined);


  // Handle triage step toggle
  const handleTriageStepToggle = (detectionId: string, stepNumber: number) => {
    setCompletedSteps(prev => {
      const newState = { ...prev };
      if (!newState[detectionId]) {
        newState[detectionId] = new Set();
      }
      const stepSet = new Set(newState[detectionId]);
      if (stepSet.has(stepNumber)) {
        stepSet.delete(stepNumber);
      } else {
        stepSet.add(stepNumber);
      }
      newState[detectionId] = stepSet;
      return newState;
    });
  };


  if (!alert) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Paper elevation={0} sx={{ p: 4, borderRadius: 2 }}>
          <Typography variant="h5" sx={{ color: 'text.secondary', mb: 2 }}>
            Alert not found
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/')}
            startIcon={<BootstrapIcon name="arrow-left" size={14} />}
          >
            Back to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

  const severityColor = severityColors[alert.severity as keyof typeof severityColors];

  const formatTimeAgo = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const renderActivityFeed = (entries: TriageEntry[]) => (
    <Stack spacing={0} sx={{ minWidth: 300, maxWidth: 360 }}>
      {entries.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 1.5, fontSize: '0.8rem', fontStyle: 'italic' }}>
          No activity yet
        </Typography>
      ) : entries.map((entry, idx) => (
        <Box key={entry.id} sx={{ px: 2, py: 1.25, borderBottom: idx < entries.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
          <Stack direction="row" spacing={1} alignItems="flex-start">
            <Avatar sx={{ width: 24, height: 24, fontSize: '0.6rem', bgcolor: 'primary.main', mt: 0.25, flexShrink: 0 }}>
              {entry.author.initials}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>{entry.author.name}</Typography>
                <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.7rem', ml: 1, flexShrink: 0 }}>{formatTimeAgo(entry.timestamp)}</Typography>
              </Stack>
              {entry.statusChange && (
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
                  <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 600, color: alertStatusConfig[entry.statusChange.from].color }}>
                    {entry.statusChange.from}
                  </Typography>
                  <BootstrapIcon name="arrow-right" size={10} color="#9e9e9e" />
                  <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 600, color: alertStatusConfig[entry.statusChange.to].color }}>
                    {entry.statusChange.to === 'Resolved' && entry.statusChange.resolvedAs
                      ? `Resolved - ${entry.statusChange.resolvedAs}`
                      : entry.statusChange.to}
                  </Typography>
                </Stack>
              )}
              {entry.assigneeChange && (
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
                  <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                    Owner
                  </Typography>
                  <BootstrapIcon name="arrow-right" size={10} color="#9e9e9e" />
                  <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'text.secondary' }}>
                    {entry.assigneeChange.toName ?? 'Unassigned'}
                  </Typography>
                  {entry.assigneeChange.toTier && (
                    <Typography variant="caption" sx={{ fontSize: '0.68rem', color: 'text.disabled', fontWeight: 500 }}>
                      ({entry.assigneeChange.toTier})
                    </Typography>
                  )}
                </Stack>
              )}
              {entry.comment && (
                <Stack direction="row" spacing={0.5} alignItems="flex-start" sx={{ mt: 0.25 }}>
                  <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'text.secondary', flexShrink: 0 }}>
                    Comment
                  </Typography>
                  <Box sx={{ mt: '1px', flexShrink: 0 }}>
                    <BootstrapIcon name="arrow-right" size={10} color="#9e9e9e" />
                  </Box>
                  <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'text.primary', fontStyle: 'italic' }}>
                    "{entry.comment}"
                  </Typography>
                </Stack>
              )}
            </Box>
          </Stack>
        </Box>
      ))}
    </Stack>
  );

  const handleTabChange = (_: React.SyntheticEvent, newValue: TabValue) => {
    setActiveTab(newValue);
  };


  const openTriageModal = () => {
    setModalStatus(alert.status);
    setModalResolvedAs(alert.resolvedAs ?? '');
    setModalAssigneeId(alert.assignedTo?.userId ?? 'unassigned');
    setModalComment(alert.comment ?? '');
    setAssigneeSearch('');
    setTriageModalOpen(true);
  };

  const handleTriageSave = () => {
    // Validate: Resolved requires sub-selection
    if (modalStatus === 'Resolved' && !modalResolvedAs) return;

    // Capture previous values BEFORE any mutation
    const prevStatus = alert.status;
    const prevResolvedAs = alert.resolvedAs;
    const prevAssigneeId = alert.assignedTo?.userId ?? 'unassigned';
    const prevAssigneeName = alert.assignedTo?.name ?? null;

    // Build triage history entry using captured prev values
    const entry: TriageEntry = {
      id: `triage-${Date.now()}`,
      timestamp: new Date().toISOString(),
      author: { userId: currentUser.userId, name: currentUser.name, initials: currentUser.initials },
    };

    const statusChanged = modalStatus !== prevStatus ||
      (modalStatus === 'Resolved' && (modalResolvedAs as string) !== (prevResolvedAs ?? ''));
    if (statusChanged) {
      entry.statusChange = {
        from: prevStatus,
        to: modalStatus,
        resolvedAs: modalStatus === 'Resolved' ? (modalResolvedAs as 'Fixed' | 'False Positive') : undefined,
      };
    }

    if (modalAssigneeId !== prevAssigneeId) {
      const newUser = modalAssigneeId === 'unassigned' ? null : (availableUsers.find(u => u.userId === modalAssigneeId) ?? null);
      const newName = newUser?.name ?? null;
      const tierMatch = newUser?.role?.match(/Tier \d/);
      const newTier = tierMatch ? tierMatch[0] : null;
      entry.assigneeChange = { fromName: prevAssigneeName, toName: newName, toTier: newTier };
    }

    if (modalComment.trim()) entry.comment = modalComment.trim();

    if (entry.statusChange || entry.assigneeChange || entry.comment) {
      alert.triageHistory.unshift(entry);
    }

    // Apply mutations after history entry is built
    alert.status = modalStatus;
    if (modalStatus === 'Resolved') {
      alert.resolvedAs = modalResolvedAs as 'Fixed' | 'False Positive';
    } else {
      alert.resolvedAs = undefined;
    }

    if (modalAssigneeId === 'unassigned') {
      alert.assignedTo = undefined;
    } else {
      const user = availableUsers.find(u => u.userId === modalAssigneeId);
      if (user) {
        alert.assignedTo = {
          userId: user.userId,
          name: user.name,
          email: user.email,
          initials: user.initials,
          assignedAt: new Date().toISOString(),
        };
      }
    }

    alert.comment = modalComment.trim() || undefined;

    setTriageModalOpen(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100' }}>
      {/* Header */}
      <Box sx={{ bgcolor: 'white', borderBottom: '1px solid', borderColor: 'grey.200' }}>
        <Container maxWidth="xl" sx={{ py: 2.5 }}>
          <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1.5 }}>
            <IconButton
              onClick={() => navigate(-1)}
              size="small"
              sx={{
                bgcolor: 'grey.100',
                '&:hover': { bgcolor: 'grey.200' },
              }}
            >
              <BootstrapIcon name="arrow-left" size={18} />
            </IconButton>
            <Typography variant="overline" sx={{ color: 'text.secondary', fontSize: '0.7rem', letterSpacing: 1 }}>
              Alerts
            </Typography>
          </Stack>

          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={3}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                {alert.id}
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 0.5 }}>
                <Chip
                  label={`${alert.severity} Risk`}
                  sx={{
                    bgcolor: severityColor.bg,
                    color: severityColor.text,
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    height: 32,
                  }}
                />
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {alert.detectionName}
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 800, mt: 1 }}>
                {alert.description}
              </Typography>
            </Box>

            {/* Triage Actions - top right */}
            <Box sx={{ flexShrink: 0, alignSelf: 'flex-start', minWidth: 220, borderLeft: '1px solid', borderColor: 'divider', pl: 3 }}>
              <Stack spacing={1.5}>
                {/* Read-only status + assignee — MD key-value rows: fixed label column, left-aligned */}
                <Stack spacing={0.75}>
                  <Stack direction="row" alignItems="center">
                    <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.secondary', fontWeight: 500, width: 52 }}>Status</Typography>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <BootstrapIcon name={alertStatusConfig[alert.status].icon} size={14} color={alertStatusConfig[alert.status].color} />
                      <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: alertStatusConfig[alert.status].color }}>
                        {alert.status === 'Resolved' && alert.resolvedAs ? `Resolved - ${alert.resolvedAs}` : alert.status}
                      </Typography>
                    </Stack>
                  </Stack>
                  {alert.assignedTo && (
                    <Stack direction="row" alignItems="center">
                      <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.secondary', fontWeight: 500, width: 52 }}>Owner</Typography>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Avatar sx={{ width: 18, height: 18, fontSize: '0.6rem', bgcolor: 'primary.main' }}>{alert.assignedTo.initials}</Avatar>
                        <Typography variant="body2" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>{alert.assignedTo.name}</Typography>
                      </Stack>
                    </Stack>
                  )}
                </Stack>

                {/* Update button + activity history icon */}
                <Stack direction="row" spacing={1} alignItems="center">
                  <Button variant="outlined" size="small" onClick={openTriageModal}
                    startIcon={<BootstrapIcon name="pencil" size={14} />}
                    sx={{ textTransform: 'none', fontWeight: 600 }}>
                    Update Status
                  </Button>
                  <IconButton size="small" onClick={(e) => setHistoryAnchorEl(e.currentTarget)}
                    sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, color: 'text.secondary',
                      '&:hover': { bgcolor: 'grey.100' } }}>
                    <BootstrapIcon name="clock-history" size={15} />
                  </IconButton>
                </Stack>

                {/* Activity history popover */}
                <Popover
                  open={Boolean(historyAnchorEl)}
                  anchorEl={historyAnchorEl}
                  onClose={() => setHistoryAnchorEl(null)}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                  PaperProps={{ sx: { mt: 0.5, borderRadius: 2, boxShadow: 3, overflow: 'hidden' } }}
                >
                  <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>Activity</Typography>
                    <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'primary.main', cursor: 'pointer', fontWeight: 500, '&:hover': { textDecoration: 'underline' } }}>
                      View All
                    </Typography>
                  </Box>
                  <Box sx={{ maxHeight: 320, overflowY: 'auto' }}>
                    {renderActivityFeed(alert.triageHistory)}
                  </Box>
                </Popover>
              </Stack>
            </Box>
          </Stack>
        </Container>
      </Box>

      {/* Tabs */}
      <Box sx={{ bgcolor: 'white', borderBottom: '1px solid', borderColor: 'grey.200' }}>
        <Container maxWidth="xl">
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            sx={{
              minHeight: 48,
              '& .MuiTab-root': {
                minHeight: 48,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
              },
              '& .Mui-selected': {
                color: 'primary.main',
              },
            }}
          >
            <Tab
              value="summary"
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <BootstrapIcon name="file-earmark-ruled-fill" size={16} />
                  <span>Alert Overview</span>
                </Stack>
              }
            />
            {/* HIDDEN: Triage Checklist Tab
            <Tab
              value="triage"
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <BootstrapIcon name="clipboard-check" size={16} />
                  <span>Triage Checklist</span>
                </Stack>
              }
            />
            */}
            <Tab
              value="timeline"
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <BootstrapIcon name="clock-history" size={16} />
                  <span>Alert Timeline</span>
                </Stack>
              }
            />
          </Tabs>
        </Container>
      </Box>

      {/* Content */}
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Summary Tab */}
        {activeTab === 'summary' && (
          <Box>
            <AlertEvidenceSummary alert={alert} />

            {/* Associated Events */}
            <Box sx={{ mt: 4 }}>
              <Stack spacing={2}>
                {/* Impossible Travel Timeline */}
                {alert.detectionName === 'Impossible Travel' && (
                  <Accordion
                    expanded={expandedPanels.timeline}
                    onChange={() => setExpandedPanels(prev => ({ ...prev, timeline: !prev.timeline }))}
                    elevation={0}
                    sx={{
                      border: '1px solid', borderColor: 'divider',
                      borderRadius: '8px !important',
                      '&:before': { display: 'none' },
                      '&.Mui-expanded': { margin: '0 !important' },
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<BootstrapIcon name="chevron-down" size={16} />}
                      sx={{
                        minHeight: '48px !important',
                        '&.Mui-expanded': { minHeight: '48px !important' },
                        '& .MuiAccordionSummary-content': { margin: '12px 0 !important' },
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <BootstrapIcon name="clock-history" size={18} color="#1976d2" />
                        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }}>Authentication Timeline</Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <Box sx={{ px: 2.5, pt: 2, pb: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Associated Events</Typography>
                          <Box component="span" sx={{ bgcolor: 'grey.200', px: 1, py: 0.25, borderRadius: 1, fontSize: '0.75rem', fontWeight: 700 }}>
                            {alert.events.length}
                          </Box>
                        </Stack>
                      </Box>
                      <ImpossibleTravelTimeline alert={alert} />
                    </AccordionDetails>
                  </Accordion>
                )}

                {/* Brute Force Timeline */}
                {alert.detectionName === 'Brute Force Attack' && (
                  <Accordion
                    expanded={expandedPanels.timeline}
                    onChange={() => setExpandedPanels(prev => ({ ...prev, timeline: !prev.timeline }))}
                    elevation={0}
                    sx={{
                      border: '1px solid', borderColor: 'divider',
                      borderRadius: '8px !important',
                      '&:before': { display: 'none' },
                      '&.Mui-expanded': { margin: '0 !important' },
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<BootstrapIcon name="chevron-down" size={16} />}
                      sx={{
                        minHeight: '48px !important',
                        '&.Mui-expanded': { minHeight: '48px !important' },
                        '& .MuiAccordionSummary-content': { margin: '12px 0 !important' },
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <BootstrapIcon name="clock-history" size={18} color="#d32f2f" />
                        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }}>Attack Timeline</Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <Box sx={{ px: 2.5, pt: 2, pb: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Associated Events</Typography>
                          <Box component="span" sx={{ bgcolor: 'grey.200', px: 1, py: 0.25, borderRadius: 1, fontSize: '0.75rem', fontWeight: 700 }}>
                            {alert.events.length}
                          </Box>
                        </Stack>
                      </Box>
                      <BruteForceTimeline alert={alert} />
                    </AccordionDetails>
                  </Accordion>
                )}

                {/* Associated Events table for all other detection types */}
                {alert.detectionName !== 'Impossible Travel' && alert.detectionName !== 'Brute Force Attack' && (
                  <Accordion
                    defaultExpanded
                    elevation={0}
                    sx={{
                      border: '1px solid', borderColor: 'divider',
                      borderRadius: '8px !important',
                      '&:before': { display: 'none' },
                      '&.Mui-expanded': { margin: '0 !important' },
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<BootstrapIcon name="chevron-down" size={16} />}
                      sx={{
                        minHeight: '48px !important',
                        '&.Mui-expanded': { minHeight: '48px !important' },
                        '& .MuiAccordionSummary-content': { margin: '12px 0 !important' },
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <BootstrapIcon name="table" size={16} color="#1976d2" />
                        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }}>Associated Events</Typography>
                        <Box component="span" sx={{ bgcolor: 'grey.200', px: 1, py: 0.25, borderRadius: 1, fontSize: '0.75rem', fontWeight: 700 }}>
                          {alert.events.length}
                        </Box>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0 }}>
                      <AlertEventsTable events={alert.events} />
                    </AccordionDetails>
                  </Accordion>
                )}
              </Stack>
            </Box>
          </Box>
        )}

        {/* HIDDEN: Triage Workflow Tab */}
        {false && activeTab === 'triage' && (
          <Stack spacing={3}>
            {(() => {
              // Map alert detections to SOC detection definitions
              const socDetections = alert!.detections
                .map(detection => getSocDetectionById(detection.id))
                .filter(Boolean);

              // Also check event types and map to SOC detections
              const eventTypeSocDetections = [...new Set(alert!.events.map(e => e.eventType))]
                .map(eventType => {
                  const socDetectionId = eventTypeToDetectionMap[eventType];
                  return socDetectionId ? getSocDetectionById(socDetectionId) : null;
                })
                .filter(Boolean);

              // Combine and deduplicate
              const allSocDetections = [...new Map(
                [...socDetections, ...eventTypeSocDetections]
                  .filter(d => d !== undefined)
                  .map(d => [d!.id, d!])
              ).values()];

              if (allSocDetections.length === 0) {
                return (
                  <Paper elevation={0} sx={{ p: 4, borderRadius: 2, textAlign: 'center' }}>
                    <BootstrapIcon name="info-circle" size={48} color="#999" />
                    <Typography variant="h6" sx={{ mt: 2, color: 'text.secondary' }}>
                      No SOC Triage Workflow Available
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      This alert does not have associated SOC detection workflows.
                    </Typography>
                  </Paper>
                );
              }

              return allSocDetections.map((socDetection) => {
                const completedCount = completedSteps[socDetection.id]?.size || 0;
                const totalSteps = socDetection.triageWorkflow.length;
                const progress = Math.round((completedCount / totalSteps) * 100);

                return (
                  <Paper key={socDetection.id} elevation={0} sx={{ p: 3, borderRadius: 2 }}>
                    {/* Detection Header */}
                    <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ mb: 3 }}>
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: 2,
                          bgcolor: 'warning.light',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <BootstrapIcon name="shield-exclamation" size={24} color="#E65100" />
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                          {socDetection.name}
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Chip
                            label={socDetection.category}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.7rem',
                              bgcolor: 'grey.100',
                              fontWeight: 600,
                            }}
                          />
                          <Chip
                            label={`${socDetection.baseSeverity} severity`}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.7rem',
                              bgcolor: socDetection.baseSeverity === 'high' ? 'error.light' :
                                       socDetection.baseSeverity === 'medium-high' ? 'warning.light' :
                                       'info.light',
                              color: socDetection.baseSeverity === 'high' ? 'error.dark' :
                                     socDetection.baseSeverity === 'medium-high' ? 'warning.dark' :
                                     'info.dark',
                              fontWeight: 600,
                            }}
                          />
                          <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                            {completedCount} of {totalSteps} steps completed ({progress}%)
                          </Typography>
                        </Stack>
                      </Box>
                    </Stack>

                    {/* Trigger */}
                    <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary' }}>
                        Trigger Condition
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        {socDetection.trigger}
                      </Typography>
                    </Box>

                    {/* Why It Matters */}
                    <Box sx={{ mb: 3, p: 2, bgcolor: 'info.50', borderRadius: 1, border: '1px solid', borderColor: 'info.light' }}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <BootstrapIcon name="info-circle-fill" size={16} color="#0288d1" />
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.875rem', color: 'info.dark' }}>
                          Why It Matters
                        </Typography>
                      </Stack>
                      <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        {socDetection.whyItMatters}
                      </Typography>
                    </Box>

                    {/* Risk Factors */}
                    {socDetection.riskFactors.length > 0 && (
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, fontSize: '0.875rem' }}>
                          Risk Factors to Assess
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {socDetection.riskFactors.map((factor, factorIdx) => (
                            <Chip
                              key={factorIdx}
                              label={factor.replace(/_/g, ' ')}
                              size="small"
                              sx={{
                                height: 24,
                                fontSize: '0.7rem',
                                bgcolor: 'warning.50',
                                color: 'warning.dark',
                                fontWeight: 600,
                                textTransform: 'capitalize',
                              }}
                            />
                          ))}
                        </Stack>
                      </Box>
                    )}

                    <Divider sx={{ my: 3 }} />

                    {/* Triage Workflow Steps */}
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                      7-Step Triage Workflow
                    </Typography>
                    <Stack spacing={2}>
                      {socDetection.triageWorkflow.map((step) => {
                        const isCompleted = completedSteps[socDetection.id]?.has(step.step) || false;

                        return (
                          <Paper
                            key={step.step}
                            elevation={0}
                            sx={{
                              p: 2,
                              border: '1px solid',
                              borderColor: isCompleted ? 'success.main' : 'grey.300',
                              borderRadius: 2,
                              bgcolor: isCompleted ? 'success.50' : 'white',
                              transition: 'all 0.2s',
                            }}
                          >
                            <Stack direction="row" spacing={2} alignItems="flex-start">
                              {/* Step Number and Checkbox */}
                              <Stack alignItems="center" spacing={0.5}>
                                <Box
                                  sx={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: '50%',
                                    bgcolor: isCompleted ? 'success.main' : 'grey.200',
                                    color: isCompleted ? 'white' : 'text.secondary',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    fontSize: '0.875rem',
                                  }}
                                >
                                  {step.step}
                                </Box>
                                <Checkbox
                                  checked={isCompleted}
                                  onChange={() => handleTriageStepToggle(socDetection.id, step.step)}
                                  size="small"
                                  sx={{ p: 0 }}
                                />
                              </Stack>

                              {/* Step Content */}
                              <Box sx={{ flex: 1 }}>
                                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                                  {step.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                                  {step.description}
                                </Typography>

                                {/* Actions */}
                                {step.actions && step.actions.length > 0 && (
                                  <Stack spacing={0.5}>
                                    {step.actions.map((action, actionIdx) => (
                                      <Stack key={actionIdx} direction="row" spacing={1} alignItems="flex-start">
                                        <Box
                                          sx={{
                                            width: 6,
                                            height: 6,
                                            borderRadius: '50%',
                                            bgcolor: 'primary.main',
                                            mt: 0.75,
                                            flexShrink: 0,
                                          }}
                                        />
                                        <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                                          {action}
                                        </Typography>
                                      </Stack>
                                    ))}
                                  </Stack>
                                )}
                              </Box>
                            </Stack>
                          </Paper>
                        );
                      })}
                    </Stack>

                    {/* Progress Bar */}
                    <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Box sx={{ flex: 1 }}>
                          <Box
                            sx={{
                              width: '100%',
                              height: 8,
                              bgcolor: 'grey.200',
                              borderRadius: 1,
                              overflow: 'hidden',
                            }}
                          >
                            <Box
                              sx={{
                                width: `${progress}%`,
                                height: '100%',
                                bgcolor: progress === 100 ? 'success.main' : 'primary.main',
                                transition: 'width 0.3s',
                              }}
                            />
                          </Box>
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: progress === 100 ? 'success.main' : 'primary.main' }}>
                          {progress}%
                        </Typography>
                      </Stack>
                    </Box>
                  </Paper>
                );
              });
            })()}
          </Stack>
        )}

        {/* Alert Timeline Tab */}
        {activeTab === 'timeline' && (
          <SecurityRiskTimeline
            events={alert.events}
            alertSeverity={alert.severity}
            selectedEventId={selectedEventId}
          />
        )}

      </Container>

      {/* Signal Details Drawer */}
      <Drawer
        anchor="right"
        open={signalDrawerOpen}
        onClose={() => setSignalDrawerOpen(false)}
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: '90%', md: '700px' },
            maxWidth: '700px',
          },
        }}
      >
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" fontWeight={600}>
              Signal Details
            </Typography>
            <IconButton onClick={() => setSignalDrawerOpen(false)} size="small">
              <BootstrapIcon name="x" size={24} />
            </IconButton>
          </Box>

          {selectedSignal?.metadata && (
            <SignalDetails
              signalName={selectedSignal.detection.name}
              metadata={selectedSignal.metadata}
            />
          )}
        </Box>
      </Drawer>

      {/* Unified Triage Modal — kept at component root so it works from any tab */}
      <Dialog
        open={triageModalOpen}
        onClose={() => setTriageModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Update Status</Typography>
            <IconButton size="small" onClick={() => setTriageModalOpen(false)}>
              <BootstrapIcon name="x" size={16} />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ pt: 1 }}>
            {/* Triage Status */}
            <FormControl fullWidth>
              <InputLabel id="triage-status-label">Status</InputLabel>
              <Select
                labelId="triage-status-label"
                value={modalStatus}
                label="Status"
                onChange={(e) => {
                  setModalStatus(e.target.value as AlertStatus);
                  if (e.target.value !== 'Resolved') setModalResolvedAs('');
                }}
              >
                {(['Open', 'In Progress', 'Pending', 'Escalated', 'Resolved'] as AlertStatus[]).map((status) => (
                  <MenuItem key={status} value={status}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <BootstrapIcon name={alertStatusConfig[status].icon} size={16} color={alertStatusConfig[status].color} />
                      <Typography variant="body2">{status}</Typography>
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Resolved sub-selection */}
            {modalStatus === 'Resolved' && (
              <FormControl fullWidth required>
                <InputLabel id="resolution-type-label">Resolution Type *</InputLabel>
                <Select
                  labelId="resolution-type-label"
                  value={modalResolvedAs}
                  label="Resolution Type *"
                  onChange={(e) => setModalResolvedAs(e.target.value as 'Fixed' | 'False Positive')}
                >
                  <MenuItem value="Fixed">
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>Resolved - Fixed</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>The threat was real and has been remediated</Typography>
                    </Box>
                  </MenuItem>
                  <MenuItem value="False Positive">
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>Resolved - False Positive</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>The alert was triggered incorrectly</Typography>
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            )}

            {/* Assigned To */}
            <FormControl fullWidth>
              <InputLabel id="assignee-label">Owner</InputLabel>
              <Select
                labelId="assignee-label"
                value={modalAssigneeId}
                label="Owner"
                onChange={(e) => setModalAssigneeId(e.target.value)}
                MenuProps={{ autoFocus: false }}
              >
                <MenuItem disableRipple sx={{ px: 1.5, pb: 1, pt: 0.5, '&:hover': { bgcolor: 'transparent' }, cursor: 'default' }}>
                  <TextField
                    size="small"
                    placeholder="Search..."
                    fullWidth
                    autoFocus
                    value={assigneeSearch}
                    onChange={(e) => setAssigneeSearch(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    InputProps={{ startAdornment: <Box sx={{ mr: 0.75, display: 'flex', alignItems: 'center' }}><BootstrapIcon name="search" size={14} color="#9e9e9e" /></Box> }}
                  />
                </MenuItem>
                <Divider />
                <MenuItem value="unassigned">
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <BootstrapIcon name="person-dash" size={16} color="#9e9e9e" />
                    <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>Unassigned</Typography>
                  </Stack>
                </MenuItem>
                <Divider />
                {availableUsers
                  .filter(u => !assigneeSearch || u.name.toLowerCase().includes(assigneeSearch.toLowerCase()) || u.email.toLowerCase().includes(assigneeSearch.toLowerCase()))
                  .map((user) => {
                    const tierMatch = user.role?.match(/Tier \d/);
                    const tier = tierMatch ? tierMatch[0] : null;
                    return (
                      <MenuItem key={user.userId} value={user.userId}>
                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: '100%' }}>
                          <Avatar sx={{ width: 28, height: 28, fontSize: '0.7rem', bgcolor: 'primary.main' }}>
                            {user.initials}
                          </Avatar>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.2 }}>
                              {user.name}{user.userId === currentUser.userId ? ' (Me)' : ''}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                          </Box>
                          {tier && (
                            <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                              {tier}
                            </Typography>
                          )}
                        </Stack>
                      </MenuItem>
                    );
                  })}
              </Select>
            </FormControl>

            {/* "Assign to me" shortcut */}
            {modalAssigneeId !== currentUser.userId && modalStatus !== 'Escalated' && (
              <Box sx={{ mt: -1.5 }}>
                <Typography
                  variant="body2"
                  sx={{ color: 'primary.main', cursor: 'pointer', fontWeight: 500, '&:hover': { textDecoration: 'underline' } }}
                  onClick={() => setModalAssigneeId(currentUser.userId)}
                >
                  Assign to me
                </Typography>
              </Box>
            )}

            {/* Comment */}
            <TextField
              label="Comment"
              placeholder="Add a note about this triage update..."
              value={modalComment}
              onChange={(e) => setModalComment(e.target.value)}
              multiline
              rows={3}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setTriageModalOpen(false)} variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={handleTriageSave}
            variant="contained"
            disabled={modalStatus === 'Resolved' && !modalResolvedAs}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AlertDetailPage;
