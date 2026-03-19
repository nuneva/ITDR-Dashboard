import { useState, useMemo, useEffect } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import HeroBanner from './HeroBanner';
import AlertStatsCards, { SeverityFilter } from './AlertStatsCards';
import AlertsTable from './AlertsTable';
import {
  AlertStatus,
  EventType,
  generatedAlerts,
  alertStats,
  currentUser,
} from '../data/alertsData';

type AlertFilterTab = 'all' | 'assigned';

const allAlertStatuses: AlertStatus[] = ['Open', 'In Progress', 'Pending', 'Escalated', 'Resolved'];
const allEventTypes: EventType[] = ['authentication'];
const allDetectionNames = [...new Set(generatedAlerts.map(a => a.detectionName))].sort();

function AlertsDashboard() {
  const loadFilterState = () => {
    try {
      const saved = sessionStorage.getItem('alertDashboardFilters');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  };

  const savedFilters = loadFilterState();

  const [alertFilterTab, setAlertFilterTab] = useState<AlertFilterTab>(savedFilters?.alertFilterTab || 'assigned');
  const [selectedTimeWindow, setSelectedTimeWindow] = useState(savedFilters?.selectedTimeWindow || '7d');
  const [searchQuery, setSearchQuery] = useState(savedFilters?.searchQuery || '');
  const [selectedAlertStatuses, setSelectedAlertStatuses] = useState<AlertStatus[]>(savedFilters?.selectedAlertStatuses || [...allAlertStatuses]);
  const [selectedEventTypes, setSelectedEventTypes] = useState<EventType[]>(savedFilters?.selectedEventTypes || [...allEventTypes]);
  const [selectedDetections, setSelectedDetections] = useState<string[]>(savedFilters?.selectedDetections || [...allDetectionNames]);
  const [activeSeverity, setActiveSeverity] = useState<SeverityFilter>(savedFilters?.activeSeverity || 'all');
  const [assignmentRefresh, setAssignmentRefresh] = useState(0);

  useEffect(() => {
    const handleAlertAssigned = () => setAssignmentRefresh(prev => prev + 1);
    window.addEventListener('alertAssigned', handleAlertAssigned);
    return () => window.removeEventListener('alertAssigned', handleAlertAssigned);
  }, []);

  useEffect(() => {
    const filterState = {
      alertFilterTab,
      selectedTimeWindow,
      searchQuery,
      selectedAlertStatuses,
      selectedEventTypes,
      selectedDetections,
      activeSeverity,
    };
    sessionStorage.setItem('alertDashboardFilters', JSON.stringify(filterState));
  }, [alertFilterTab, selectedTimeWindow, searchQuery, selectedAlertStatuses, selectedEventTypes, selectedDetections, activeSeverity]);

  const filteredAlerts = useMemo(() => {
    let alerts = generatedAlerts;

    if (alertFilterTab === 'assigned') {
      alerts = alerts.filter(alert => alert.assignedTo?.userId === currentUser.userId);
    }

    if (activeSeverity !== 'all') {
      if (activeSeverity === 'High') {
        alerts = alerts.filter(alert => alert.severity === 'Critical' || alert.severity === 'High');
      } else {
        alerts = alerts.filter(alert => alert.severity === activeSeverity);
      }
    }

    if (selectedAlertStatuses.length < allAlertStatuses.length && selectedAlertStatuses.length > 0) {
      alerts = alerts.filter(alert => selectedAlertStatuses.includes(alert.status));
    } else if (selectedAlertStatuses.length === 0) {
      alerts = [];
    }

    if (selectedEventTypes.length < allEventTypes.length && selectedEventTypes.length > 0) {
      alerts = alerts.filter(alert =>
        alert.events.some(e => selectedEventTypes.includes(e.eventType))
      );
    } else if (selectedEventTypes.length === 0) {
      alerts = [];
    }

    if (selectedDetections.length < allDetectionNames.length && selectedDetections.length > 0) {
      alerts = alerts.filter(alert => selectedDetections.includes(alert.detectionName));
    } else if (selectedDetections.length === 0) {
      alerts = [];
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      alerts = alerts.filter(alert =>
        alert.id.toLowerCase().includes(query) ||
        alert.title.toLowerCase().includes(query) ||
        alert.description.toLowerCase().includes(query) ||
        alert.detectionName.toLowerCase().includes(query) ||
        alert.accounts.some(a => a.username.toLowerCase().includes(query)) ||
        alert.primaryContext.ipAddress.includes(query) ||
        alert.primaryContext.country.toLowerCase().includes(query) ||
        alert.detections.some(d => d.name.toLowerCase().includes(query))
      );
    }

    return alerts;
  }, [searchQuery, selectedAlertStatuses, selectedEventTypes, selectedDetections, activeSeverity, alertFilterTab, assignmentRefresh]);

  const alertCounts = useMemo(() => {
    let alerts = generatedAlerts;

    if (activeSeverity !== 'all') {
      alerts = alerts.filter(alert => alert.severity === activeSeverity);
    }
    alerts = alerts.filter(alert => selectedAlertStatuses.includes(alert.status));
    alerts = alerts.filter(alert => selectedDetections.includes(alert.detectionName));

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      alerts = alerts.filter(alert =>
        alert.id.toLowerCase().includes(query) ||
        alert.title.toLowerCase().includes(query) ||
        alert.description.toLowerCase().includes(query) ||
        alert.detectionName.toLowerCase().includes(query) ||
        alert.accounts.some(a => a.username.toLowerCase().includes(query)) ||
        alert.primaryContext.ipAddress.includes(query) ||
        alert.primaryContext.country.toLowerCase().includes(query) ||
        alert.detections.some(d => d.name.toLowerCase().includes(query))
      );
    }

    return {
      all: alerts.length,
      assigned: alerts.filter(a => a.assignedTo?.userId === currentUser.userId).length,
    };
  }, [searchQuery, selectedAlertStatuses, selectedDetections, activeSeverity, assignmentRefresh]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100' }}>
      <Container maxWidth={false} sx={{ py: 2.5, px: 3, maxWidth: '1920px' }}>
        <HeroBanner />

        <AlertStatsCards
          stats={alertStats}
          activeSeverity={activeSeverity}
          onSeverityChange={setActiveSeverity}
        />

        <Box sx={{ mb: 2.5 }}>
          <ButtonGroup variant="outlined" sx={{ bgcolor: 'white' }}>
            <Button
              variant={alertFilterTab === 'all' ? 'contained' : 'outlined'}
              onClick={() => setAlertFilterTab('all')}
              sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.9rem', px: 2.5, py: 1 }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <span>All</span>
                <Box component="span" sx={{ bgcolor: alertFilterTab === 'all' ? 'rgba(255,255,255,0.2)' : 'grey.200', color: alertFilterTab === 'all' ? 'white' : 'text.secondary', px: 1, py: 0.25, borderRadius: 1, fontSize: '0.75rem', fontWeight: 700 }}>
                  {alertCounts.all}
                </Box>
              </Stack>
            </Button>
            <Button
              variant={alertFilterTab === 'assigned' ? 'contained' : 'outlined'}
              onClick={() => setAlertFilterTab('assigned')}
              sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.9rem', px: 2.5, py: 1 }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <span>My Alerts</span>
                <Box component="span" sx={{ bgcolor: alertFilterTab === 'assigned' ? 'rgba(255,255,255,0.2)' : 'grey.200', color: alertFilterTab === 'assigned' ? 'white' : 'text.secondary', px: 1, py: 0.25, borderRadius: 1, fontSize: '0.75rem', fontWeight: 700 }}>
                  {alertCounts.assigned}
                </Box>
              </Stack>
            </Button>
          </ButtonGroup>
        </Box>

        <AlertsTable
          alerts={filteredAlerts}
          totalShowing={filteredAlerts.length}
          selectedStatuses={selectedAlertStatuses}
          onStatusesChange={setSelectedAlertStatuses}
          selectedEventTypes={selectedEventTypes}
          onEventTypesChange={(types) => setSelectedEventTypes(types as EventType[])}
          selectedDetections={selectedDetections}
          onDetectionsChange={setSelectedDetections}
          allDetectionNames={allDetectionNames}
          alertFilterTab={alertFilterTab}
          selectedTimeWindow={selectedTimeWindow}
          onTimeWindowChange={setSelectedTimeWindow}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      </Container>
    </Box>
  );
}

export default AlertsDashboard;
