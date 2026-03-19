import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import { BootstrapIcon } from '../theme';
import { RankedEvent } from '../data/eventsData';
import { EventDetailPanel } from './EventDetailPanel';
import { generatedAlerts } from '../data/alertsData';

function getAssociatedAlertIds(event: RankedEvent): string[] {
  return generatedAlerts
    .filter(alert =>
      alert.events.some(e => e.id === event.id) ||
      alert.accounts.some(a => a.id === event.account.id)
    )
    .map(alert => alert.id);
}


interface EventDrawerProps {
  event: RankedEvent | null;
  onClose: () => void;
}

const labelSx = {
  fontWeight: 700,
  textTransform: 'uppercase' as const,
  letterSpacing: 0.6,
  color: 'text.secondary',
  fontSize: '0.62rem',
  display: 'block',
  mb: 0.75,
};

const rowLabelSx = {
  color: 'text.secondary',
  fontWeight: 600,
  fontSize: '0.73rem',
};

export function EventDrawer({ event, onClose }: EventDrawerProps) {
  const navigate = useNavigate();

  const associatedAlertIds = event ? getAssociatedAlertIds(event) : [];
  const riskScore = event?.riskScore ?? 0;
  const riskLevel =
    riskScore >= 80 ? 'Critical' :
    riskScore >= 60 ? 'High' :
    riskScore >= 40 ? 'Medium' : 'Low';

  const authOutcome = event?.context.authOutcome ?? '';

  return (
    <Drawer
      anchor="right"
      open={!!event}
      onClose={onClose}
      hideBackdrop
      disableScrollLock
      ModalProps={{ style: { pointerEvents: 'none' }, disableEnforceFocus: true, disableAutoFocus: true }}
      PaperProps={{
        sx: {
          width: 580,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.10)',
          pointerEvents: 'all',
        },
      }}
    >
      {event && (
        <>
          {/* ── Header ── */}
          <Box
            sx={{
              px: 3,
              pt: 2.5,
              pb: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
              flexShrink: 0,
              bgcolor: 'white',
            }}
          >
            {/* Row 1: Event type label + close */}
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 700,
                      fontSize: '1rem',
                      lineHeight: 1.3,
                      color: authOutcome === 'Success' ? 'success.dark' : 'error.main',
                    }}
                  >
                    {authOutcome === 'Success'
                      ? 'User Authentication — Success'
                      : 'User Authentication — Failure'}
                  </Typography>
                </Stack>
              </Box>
              <IconButton size="small" onClick={onClose} sx={{ mt: -0.5, mr: -0.5 }}>
                <BootstrapIcon name="x-lg" size={16} />
              </IconButton>
            </Stack>

            {/* Row 2: Timestamp */}
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontFamily: 'monospace', fontSize: '0.72rem', display: 'block', mt: 1 }}
            >
              {new Date(event.timestamp).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
              })}
            </Typography>
          </Box>

          {/* ── Scrollable body ── */}
          <Box sx={{ flex: 1, overflowY: 'auto', bgcolor: 'grey.50' }}>

            {/* Associated alerts */}
            {associatedAlertIds.length > 0 && (
              <Box
                sx={{
                  px: 3,
                  py: 1.5,
                  bgcolor: 'white',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography sx={labelSx}>Associated Alerts</Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {associatedAlertIds.map(alertId => (
                    <Box
                      key={alertId}
                      onClick={() => { onClose(); navigate(`/alert/${alertId}`); }}
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        px: 1,
                        py: '3px',
                        borderRadius: 0.75,
                        bgcolor: '#E3F2FD',
                        border: '1px solid #90CAF9',
                        cursor: 'pointer',
                        '&:hover': { bgcolor: '#BBDEFB' },
                      }}
                    >
                      <BootstrapIcon name="bell-fill" size={10} color="#1565C0" />
                      <Typography
                        sx={{
                          fontFamily: 'monospace',
                          fontSize: '0.7rem',
                          color: '#1565C0',
                          fontWeight: 600,
                        }}
                      >
                        {alertId}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}

            {/* Event context + detection signals via EventDetailPanel */}
            <Box sx={{ bgcolor: 'white', mt: 1 }}>
              <EventDetailPanel
                event={event}
                riskLevel={riskLevel}
                stacked
              />
            </Box>

            {/* Additional details */}
            <Box sx={{ px: 3, py: 2, mt: 1, bgcolor: 'white' }}>
              <Typography sx={labelSx}>Additional Details</Typography>
              <Paper
                variant="outlined"
                sx={{ borderRadius: 2, bgcolor: 'grey.50', px: 2, py: 1.5 }}
              >
                <Stack spacing={1.25}>

                  {/* Event ID */}
                  <Stack direction="row" alignItems="flex-start">
                    <Stack
                      direction="row"
                      spacing={0.75}
                      alignItems="center"
                      sx={{ minWidth: 104, flexShrink: 0, pt: '1px' }}
                    >
                      <BootstrapIcon name="hash" size={12} color="#9e9e9e" />
                      <Typography variant="caption" sx={rowLabelSx}>
                        Event ID
                      </Typography>
                    </Stack>
                    <Typography
                      variant="caption"
                      sx={{
                        fontFamily: 'monospace',
                        fontSize: '0.7rem',
                        color: 'text.primary',
                        wordBreak: 'break-all',
                        lineHeight: 1.5,
                      }}
                    >
                      {event.id}
                    </Typography>
                  </Stack>

                  {/* Service plan */}
                  {event.account.servicePlan && (
                    <Stack direction="row" alignItems="flex-start">
                      <Stack
                        direction="row"
                        spacing={0.75}
                        alignItems="center"
                        sx={{ minWidth: 104, flexShrink: 0, pt: '1px' }}
                      >
                        <BootstrapIcon name="briefcase" size={12} color="#9e9e9e" />
                        <Typography variant="caption" sx={rowLabelSx}>
                          Plan
                        </Typography>
                      </Stack>
                      <Typography variant="caption" sx={{ fontSize: '0.73rem' }}>
                        {event.account.servicePlan}
                      </Typography>
                    </Stack>
                  )}

                  {/* ASN Org */}
                  {event.context.asnOrg && (
                    <Stack direction="row" alignItems="flex-start">
                      <Stack
                        direction="row"
                        spacing={0.75}
                        alignItems="center"
                        sx={{ minWidth: 104, flexShrink: 0, pt: '1px' }}
                      >
                        <BootstrapIcon name="diagram-3" size={12} color="#9e9e9e" />
                        <Typography variant="caption" sx={rowLabelSx}>
                          ASN Org
                        </Typography>
                      </Stack>
                      <Typography variant="caption" sx={{ fontSize: '0.73rem' }}>
                        {event.context.asnOrg}
                      </Typography>
                    </Stack>
                  )}

                  {/* Device */}
                  {event.context.device && (
                    <Stack direction="row" alignItems="flex-start">
                      <Stack
                        direction="row"
                        spacing={0.75}
                        alignItems="center"
                        sx={{ minWidth: 104, flexShrink: 0, pt: '1px' }}
                      >
                        <BootstrapIcon name="phone" size={12} color="#9e9e9e" />
                        <Typography variant="caption" sx={rowLabelSx}>
                          Device
                        </Typography>
                      </Stack>
                      <Typography variant="caption" sx={{ fontSize: '0.73rem' }}>
                        {event.context.device}
                        {event.context.browser ? ` · ${event.context.browser}` : ''}
                      </Typography>
                    </Stack>
                  )}

                  {/* User agent */}
                  {event.context.userAgent && (
                    <Stack direction="row" alignItems="flex-start">
                      <Stack
                        direction="row"
                        spacing={0.75}
                        alignItems="center"
                        sx={{ minWidth: 104, flexShrink: 0, pt: '2px' }}
                      >
                        <BootstrapIcon name="code-slash" size={12} color="#9e9e9e" />
                        <Typography variant="caption" sx={rowLabelSx}>
                          User Agent
                        </Typography>
                      </Stack>
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: 'monospace',
                          fontSize: '0.67rem',
                          color: 'text.secondary',
                          wordBreak: 'break-all',
                          lineHeight: 1.6,
                        }}
                      >
                        {event.context.userAgent}
                      </Typography>
                    </Stack>
                  )}

                </Stack>
              </Paper>
            </Box>

          </Box>
        </>
      )}
    </Drawer>
  );
}

export default EventDrawer;
