import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import { BootstrapIcon } from '../theme';
import { getAlertsByAccount, type Alert, type AlertStatus } from '../data/alertsData';

interface AccountAlertContextProps {
  alert: Alert;
}

const statusConfig: Record<AlertStatus, { color: string; bg: string; icon: string }> = {
  'Open':        { color: '#1976d2', bg: '#e3f2fd', icon: 'lightning' },
  'In Progress': { color: '#7b1fa2', bg: '#f3e5f5', icon: 'arrow-repeat' },
  'Pending':     { color: '#5d4037', bg: '#efebe9', icon: 'hourglass-split' },
  'Escalated':   { color: '#c2185b', bg: '#fce4ec', icon: 'arrow-up-circle' },
  'Resolved':    { color: '#0B6B38', bg: '#e8f5e9', icon: 'check-circle' },
};

const severityColors: Record<string, { color: string; bg: string }> = {
  Critical: { color: '#C00',    bg: '#FEE' },
  High:     { color: '#B01C1C', bg: '#FFECEC' },
  Medium:   { color: '#806104', bg: '#FFFBEB' },
  Low:      { color: '#2e7d32', bg: '#f1f8e9' },
};

export function AccountAlertContext({ alert }: AccountAlertContextProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedAccount, setExpandedAccount] = useState<string | false>(false);

  type AccountGroup = {
    account: { id: string; email: string; username: string };
    alerts: Alert[];
  };

  const groups: AccountGroup[] = alert.accounts
    .map(acc => ({
      account: acc,
      alerts: getAlertsByAccount(acc.email, alert.id),
    }))
    .filter(g => g.alerts.length > 0);

  const totalRelated = groups.reduce((sum, g) => sum + g.alerts.length, 0);

  if (totalRelated === 0) return null;

  const handleOpen = () => {
    // Auto-expand first account when drawer opens
    setExpandedAccount(groups[0]?.account.email ?? false);
    setDrawerOpen(true);
  };

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        onClick={handleOpen}
        startIcon={<BootstrapIcon name="intersect" size={13} />}
        sx={{
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.8rem',
        }}
      >
        View Related Alerts ({totalRelated})
      </Button>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ '& .MuiDrawer-paper': { width: { xs: '100%', sm: 480 }, display: 'flex', flexDirection: 'column' } }}
      >
        {/* Drawer header */}
        <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" spacing={1} alignItems="center">
              <BootstrapIcon name="intersect" size={16} color="#1976d2" />
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem' }}>
                Related Alerts
              </Typography>
              <Box
                component="span"
                sx={{ px: 0.75, py: 0.1, borderRadius: 1, bgcolor: 'grey.200', fontSize: '0.72rem', fontWeight: 700, lineHeight: 1.7 }}
              >
                {totalRelated}
              </Box>
            </Stack>
            <IconButton size="small" onClick={() => setDrawerOpen(false)}>
              <BootstrapIcon name="x" size={18} />
            </IconButton>
          </Stack>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem', mt: 0.5, display: 'block' }}>
            Other active alerts involving the same accounts associated with this alert
          </Typography>
        </Box>

        {/* Accordion list */}
        <Box sx={{ overflowY: 'auto', flex: 1 }}>
          {groups.map(group => (
            <Accordion
              key={group.account.email}
              expanded={expandedAccount === group.account.email}
              onChange={(_, isExpanded) => setExpandedAccount(isExpanded ? group.account.email : false)}
              disableGutters
              elevation={0}
              sx={{
                borderBottom: '1px solid',
                borderColor: 'divider',
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={<BootstrapIcon name="chevron-down" size={14} />}
                sx={{
                  px: 3,
                  py: 1,
                  minHeight: 56,
                  bgcolor: expandedAccount === group.account.email ? 'primary.50' : 'grey.50',
                  '& .MuiAccordionSummary-content': { my: 0 },
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1, mr: 1 }}>
                  <Avatar sx={{ width: 28, height: 28, fontSize: '0.7rem', fontWeight: 700, bgcolor: 'primary.main' }}>
                    {group.account.username.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem', lineHeight: 1.2 }}>
                        {group.account.username}
                      </Typography>
                      <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.disabled' }}>
                        {group.alerts.length} alert{group.alerts.length !== 1 ? 's' : ''}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary' }} noWrap>
                      {group.account.email}
                    </Typography>
                  </Box>
                  <Tooltip title="Investigate Account" arrow>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(`/account/${group.account.id}`, '_blank');
                      }}
                      sx={{ color: 'primary.main' }}
                    >
                      <BootstrapIcon name="person-lines-fill" size={15} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </AccordionSummary>

              <AccordionDetails sx={{ p: 0 }}>
                <Stack divider={<Divider />}>
                  {group.alerts.map(related => {
                    const sc = statusConfig[related.status] ?? statusConfig['Open'];
                    const sev = severityColors[related.severity] ?? severityColors['Medium'];
                    return (
                      <Box
                        key={related.id}
                        onClick={() => window.open(`/alert/${related.id}`, '_blank')}
                        sx={{
                          px: 3,
                          py: 1.75,
                          cursor: 'pointer',
                          '&:hover': { bgcolor: 'grey.50' },
                          transition: 'background 0.15s',
                        }}
                      >
                        {/* Top row: ID + severity + open-in-new */}
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.82rem', color: 'text.primary' }}>
                            {related.id}
                          </Typography>
                          <Chip
                            label={related.severity}
                            size="small"
                            sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, color: sev.color, bgcolor: sev.bg, flexShrink: 0 }}
                          />
                          <Box sx={{ flex: 1 }} />
                          <Tooltip title="Open in new tab" arrow>
                            <Box sx={{ color: 'text.disabled', display: 'flex', alignItems: 'center' }}>
                              <BootstrapIcon name="box-arrow-up-right" size={12} />
                            </Box>
                          </Tooltip>
                        </Stack>

                        {/* Detection name */}
                        <Typography variant="body2" sx={{ fontSize: '0.82rem', color: 'text.secondary', mb: 0.75 }}>
                          {related.detectionName}
                        </Typography>

                        {/* Bottom row: status + assignee + time */}
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <BootstrapIcon name={sc.icon} size={12} color={sc.color} />
                            <Typography variant="caption" sx={{ fontSize: '0.72rem', fontWeight: 600, color: sc.color }}>
                              {related.status}
                            </Typography>
                          </Stack>
                          {related.assignedTo ? (
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <Avatar sx={{ width: 16, height: 16, fontSize: '0.5rem', fontWeight: 700, bgcolor: 'primary.main' }}>
                                {related.assignedTo.initials}
                              </Avatar>
                              <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
                                {related.assignedTo.name}
                              </Typography>
                            </Stack>
                          ) : (
                            <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'text.disabled', fontStyle: 'italic' }}>
                              Unassigned
                            </Typography>
                          )}
                          <Box sx={{ flex: 1 }} />
                          <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.disabled' }}>
                            {related.timeAgo}
                          </Typography>
                        </Stack>
                      </Box>
                    );
                  })}
                </Stack>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Drawer>
    </>
  );
}
