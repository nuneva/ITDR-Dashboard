import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import { Logo, BootstrapIcon } from '../theme';
import { currentUser } from '../data/alertsData';

export const NAV_WIDTH = 240;
export const NAV_WIDTH_COLLAPSED = 64;

const NAV_BG = '#0D2D2D';
const NAV_ACTIVE_BG = 'rgba(212, 201, 154, 0.1)';
const NAV_HOVER_BG = 'rgba(212, 201, 154, 0.06)';
const NAV_ACTIVE_COLOR = '#D4C99A';
const NAV_TEXT_COLOR = 'rgba(255,255,255,0.65)';
const NAV_ICON_COLOR = 'rgba(255,255,255,0.5)';
const NAV_ACTIVE_ICON_COLOR = '#D4C99A';

interface NavItem {
  label: string;
  icon: string;
  path: string;
}

const mainNavItems: NavItem[] = [
  { label: 'Overview',  icon: 'speedometer2',         path: '/overview' },
];

const detectionNavItems: NavItem[] = [
  { label: 'Alerts',    icon: 'shield-exclamation',   path: '/alerts' },
  { label: 'Accounts',  icon: 'people-fill',           path: '/accounts' },
  { label: 'Events',    icon: 'journal-text',          path: '/events' },
];

const accessControlNavItems: NavItem[] = [
  { label: 'Groups',    icon: 'diagram-3-fill',        path: '/groups' },
  { label: 'Roles',     icon: 'person-badge-fill',     path: '/roles' },
];

const analyticsNavItems: NavItem[] = [
  { label: 'Reports',   icon: 'bar-chart-line',        path: '/reports' },
];

const bottomNavItems: NavItem[] = [
  { label: 'Settings',  icon: 'gear-fill',             path: '/settings' },
];

function NavSection({ items, currentPath, collapsed }: { items: NavItem[]; currentPath: string; collapsed: boolean }) {
  const navigate = useNavigate();

  return (
    <List dense disablePadding>
      {items.map((item) => {
        const active = currentPath === item.path || (item.path === '/alerts' && currentPath === '/');
        return (
          <ListItem key={item.path} disablePadding sx={{ px: 1, mb: 0.25 }}>
            <Tooltip title={collapsed ? item.label : ''} placement="right" arrow>
              <ListItemButton
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 1.5,
                  px: collapsed ? 0 : 1.5,
                  py: 1,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  bgcolor: active ? NAV_ACTIVE_BG : 'transparent',
                  borderRight: active ? `3px solid ${NAV_ACTIVE_COLOR}` : '3px solid transparent',
                  '&:hover': { bgcolor: active ? NAV_ACTIVE_BG : NAV_HOVER_BG },
                  transition: 'background-color 0.15s ease',
                }}
              >
                <ListItemIcon sx={{ minWidth: collapsed ? 0 : 36, justifyContent: 'center' }}>
                  <BootstrapIcon
                    name={item.icon}
                    size={16}
                    color={active ? NAV_ACTIVE_ICON_COLOR : NAV_ICON_COLOR}
                  />
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: '0.8125rem',
                      fontWeight: active ? 600 : 400,
                      color: active ? NAV_ACTIVE_COLOR : NAV_TEXT_COLOR,
                      letterSpacing: '0.01em',
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>
        );
      })}
    </List>
  );
}

function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) {
    return <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)', mx: 1.5, my: 1 }} />;
  }
  return (
    <Typography
      sx={{
        fontSize: '0.6875rem',
        fontWeight: 600,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.3)',
        px: 2.5,
        pt: 2,
        pb: 0.5,
      }}
    >
      {label}
    </Typography>
  );
}

export default function LeftNav() {
  const location = useLocation();
  const currentPath = location.pathname;
  const [collapsed, setCollapsed] = useState(false);
  const width = collapsed ? NAV_WIDTH_COLLAPSED : NAV_WIDTH;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        transition: 'width 0.2s ease',
        '& .MuiDrawer-paper': {
          width,
          boxSizing: 'border-box',
          bgcolor: NAV_BG,
          borderRight: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          transition: 'width 0.2s ease',
        },
      }}
    >
      {/* Logo + collapse toggle */}
      <Box
        sx={{
          px: collapsed ? 0 : 2.5,
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          gap: collapsed ? 0 : 2,
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          flexShrink: 0,
        }}
      >
        {!collapsed && <Logo variant="full" height={24} color="#D4C99A" />}
        <Tooltip title={collapsed ? 'Expand' : 'Collapse'} placement="right">
          <IconButton
            size="small"
            onClick={() => setCollapsed(prev => !prev)}
            sx={{ color: NAV_ICON_COLOR, '&:hover': { color: NAV_ACTIVE_COLOR, bgcolor: NAV_HOVER_BG } }}
          >
            <BootstrapIcon name={collapsed ? 'chevron-double-right' : 'chevron-double-left'} size={16} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Scrollable nav area */}
      <Box sx={{ flex: 1, overflowY: 'auto', py: 1, '&::-webkit-scrollbar': { width: 4 }, '&::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.1)', borderRadius: 2 } }}>
        <SectionLabel label="Overview" collapsed={collapsed} />
        <NavSection items={mainNavItems} currentPath={currentPath} collapsed={collapsed} />

        <SectionLabel label="Detection" collapsed={collapsed} />
        <NavSection items={detectionNavItems} currentPath={currentPath} collapsed={collapsed} />

        <SectionLabel label="Access Control" collapsed={collapsed} />
        <NavSection items={accessControlNavItems} currentPath={currentPath} collapsed={collapsed} />

        <SectionLabel label="Analytics" collapsed={collapsed} />
        <NavSection items={analyticsNavItems} currentPath={currentPath} collapsed={collapsed} />
      </Box>

      {/* Bottom: settings + user */}
      <Box sx={{ flexShrink: 0, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <Box sx={{ px: 1, py: 1 }}>
          <NavSection items={bottomNavItems} currentPath={currentPath} collapsed={collapsed} />
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

        {/* User profile */}
        <Tooltip title={collapsed ? `${currentUser.name} · Security Analyst` : 'Security Analyst'} placement="right">
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{
              px: collapsed ? 0 : 2,
              py: 1.75,
              cursor: 'default',
              justifyContent: collapsed ? 'center' : 'flex-start',
            }}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: 'rgba(214,242,244,0.15)',
                color: '#D6F2F4',
                fontSize: '0.75rem',
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              {currentUser.initials}
            </Avatar>
            {!collapsed && (
              <Box sx={{ overflow: 'hidden' }}>
                <Typography
                  sx={{
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.9)',
                    lineHeight: 1.3,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {currentUser.name}
                </Typography>
                <Typography sx={{ fontSize: '0.6875rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.3 }}>
                  Security Analyst
                </Typography>
              </Box>
            )}
          </Stack>
        </Tooltip>
      </Box>
    </Drawer>
  );
}
