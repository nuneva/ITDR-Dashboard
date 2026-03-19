import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import LinearProgress from '@mui/material/LinearProgress';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import { BootstrapIcon } from '../theme';
import { generatedAlerts, getAlertsByAccount } from '../data/alertsData';
import { rankedAccounts } from '../data/accountsData';
import { AlertEventsTable } from '../components/AlertEventsTable';

function AccountDetailPage() {
  const { accountId } = useParams<{ accountId: string }>();
  const [searchParams] = useSearchParams();
  const alertId = searchParams.get('alertId');

  const alerts = generatedAlerts;

  // Find the account
  const fullAccount = rankedAccounts.find(a => a.id === accountId) || null;

  // Find the alert if provided
  const alert = alertId ? alerts.find(a => a.id === alertId) : null;
  
  // Get account from alert if available
  const account = alert?.accounts.find(a => a.id === accountId) || 
    (fullAccount ? { 
      id: fullAccount.id, 
      username: fullAccount.username, 
      email: fullAccount.email, 
      servicePlan: fullAccount.servicePlan 
    } : null);

  // Get events for this account from the current alert
  const accountEvents = alert?.events.filter(e => 
    e.account?.id === accountId
  ) || [];

  // Get the most recent event context for display
  const latestEvent = accountEvents[0] || alert?.events[0];
  const context = latestEvent?.context;

  const navigate = useNavigate();

  // Collect all events for this account across ALL alerts
  const seenIds = new Set<string>();
  const allAccountEvents: typeof accountEvents = [];
  alerts.forEach(a => {
    a.events.forEach(e => {
      if (e.account?.id === accountId && !seenIds.has(e.id)) {
        seenIds.add(e.id);
        allAccountEvents.push(e);
      }
    });
  });

  if (!account && !fullAccount) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'background.default', minHeight: '100vh' }}>
        <Typography variant="h5" sx={{ color: 'text.secondary' }}>
          Account not found
        </Typography>
        <Button variant="outlined" onClick={() => navigate('/')} sx={{ mt: 2 }}>
          Back to Alerts
        </Button>
      </Box>
    );
  }

  const displayAccount = account || {
    id: fullAccount!.id,
    username: fullAccount!.username,
    email: fullAccount!.email,
    servicePlan: fullAccount!.servicePlan,
  };

  const accountAlerts = getAlertsByAccount(displayAccount.email, '');
  const alertStatusConfig: Record<string, { icon: string; color: string }> = {
    'Open':        { icon: 'lightning',       color: '#1976d2' },
    'In Progress': { icon: 'arrow-repeat',    color: '#7b1fa2' },
    'Pending':     { icon: 'hourglass-split', color: '#5d4037' },
    'Escalated':   { icon: 'arrow-up-circle', color: '#c2185b' },
    'Resolved':    { icon: 'check-circle',    color: '#0B6B38' },
  };
  const severityColors: Record<string, { color: string; bg: string }> = {
    Critical: { color: '#C00',    bg: '#FEE' },
    High:     { color: '#B01C1C', bg: '#FFECEC' },
    Medium:   { color: '#806104', bg: '#FFFBEB' },
    Low:      { color: '#2e7d32', bg: '#f1f8e9' },
  };

  // Generate mock data based on context or use defaults
  const networkData = {
    ipAddress: context?.ipAddress || '7.7.6.6',
    country: context?.country || 'Japan',
    isp: context?.isp || '—',
    asn: context?.asn || '—',
    reputationScore: 50,
    vpnDetected: context?.isVpn || false,
    torDetected: context?.isTor || false,
    proxyDetected: context?.isProxy || false,
    hostingProvider: context?.isDataCenter || false,
    mobileNetwork: true,
    satellite: false,
  };

  const geoData = {
    city: context?.city || 'Tokyo',
    country: context?.country || 'Japan',
    coordinates: {
      lat: 35.6762,
      lon: 139.6503,
    },
    accuracy: '533m',
    highRiskLocation: false,
  };

  const deviceData = {
    type: 'Mobile',
    os: 'iOS 17',
    browser: context?.browser || 'Safari',
  };

  const authData = {
    type: context?.authType || (latestEvent?.detections.some(d => d.name.toLowerCase().includes('passkey')) ? 'Passkeys' : 'Password'),
    outcome: context?.authOutcome || '—',
  };

  // Get initials from username
  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.subtle' }}>

      {/* Content */}
      <Box sx={{ p: 3 }}>


        <Grid container spacing={3}>
          {/* Account Section */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                bgcolor: 'background.paper', 
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'grey.200',
                height: '100%',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
                <BootstrapIcon name="person-fill" size={18} color="#1976d2" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Account
                </Typography>
              </Stack>
              
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: 'primary.contrastText',
                  }}
                >
                  {getInitials(displayAccount.username)}
                </Box>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {displayAccount.username}
                  </Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BootstrapIcon name="envelope" size={12} color="#595959" />
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {displayAccount.email}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>


          {/* Recent Activity section heading */}
          <Grid size={{ xs: 12 }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 1 }}>
              <BootstrapIcon name="clock-history" size={16} color="#546e7a" />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'text.secondary' }}>
                Recent Activity
              </Typography>
              <Box sx={{ flex: 1, height: 1, bgcolor: 'grey.200' }} />
            </Stack>
          </Grid>

          {/* Device Section */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                bgcolor: 'background.paper', 
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'grey.200',
                height: '100%',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
                <BootstrapIcon name="laptop" size={18} color="#0277bd" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Device
                </Typography>
              </Stack>
              
              <Stack spacing={2}>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    Device Type
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <>
                      <BootstrapIcon name="check-circle-fill" size={14} color="#0D8043" />
                      <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>{deviceData.type}</Typography>
                    </>
                  </Stack>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    Operating System
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <>
                      <BootstrapIcon name="check-circle-fill" size={14} color="#0D8043" />
                      <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>{deviceData.os}</Typography>
                    </>
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* Authentication Factors Section */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                bgcolor: 'background.paper', 
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'grey.200',
                height: '100%',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
                <BootstrapIcon name="shield-check" size={18} color="#0B6B38" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Authentication Factors
                </Typography>
              </Stack>
              
              <Stack spacing={2}>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    Authentication Type
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <>
                      <BootstrapIcon name="exclamation-triangle-fill" size={14} color="#D4A106" />
                      <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>{authData.type}</Typography>
                    </>
                  </Stack>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    Authentication Outcome
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <>
                      <BootstrapIcon name="check-circle-fill" size={14} color="#0D8043" />
                      <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>{authData.outcome}</Typography>
                    </>
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* Network Intelligence Section */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                bgcolor: 'background.paper', 
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'grey.200',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
                <BootstrapIcon name="wifi" size={18} color="#e65100" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Network Intelligence
                </Typography>
              </Stack>
              
              {/* IP and Country Row */}
              <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    Current IP Address
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <BootstrapIcon name="exclamation-triangle-fill" size={14} color="#D32222" />
                    <Typography variant="body1" sx={{ fontWeight: 600, color: 'error.main' }}>
                      {networkData.ipAddress}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    Country
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <BootstrapIcon name="check-circle-fill" size={14} color="#0D8043" />
                    <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                      {networkData.country}
                    </Typography>
                  </Stack>
                </Grid>
              </Grid>

              {/* ISP and ASN Row */}
              <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    ISP
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <BootstrapIcon name="check-circle-fill" size={14} color="#0D8043" />
                    <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                      {networkData.isp}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    ASN
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary', mt: 0.5 }}>
                    {networkData.asn}
                  </Typography>
                </Grid>
              </Grid>


              <Divider sx={{ my: 2 }} />

              {/* IP Reputation */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 1.5 }}>
                  IP Reputation
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Reputation Score
                  </Typography>
                  <Typography variant="body2" sx={{ 
                    color: networkData.reputationScore >= 70 ? 'success.main' : networkData.reputationScore >= 40 ? 'warning.dark' : 'error.main',
                    fontWeight: 600,
                  }}>
                    {networkData.reputationScore}/100
                  </Typography>
                </Stack>
                <LinearProgress 
                  variant="determinate" 
                  value={networkData.reputationScore} 
                  sx={{ 
                    height: 8, 
                    borderRadius: 1,
                    bgcolor: 'grey.200',
                    '& .MuiLinearProgress-bar': {
                      bgcolor: networkData.reputationScore >= 70 ? 'success.main' : networkData.reputationScore >= 40 ? 'warning.main' : 'error.main',
                    }
                  }}
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Detection Status */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
                  Detection Status
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}>
                    <Stack spacing={1.5}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={0.75} alignItems="center">
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>VPN Detection</Typography>
                        </Stack>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <BootstrapIcon name={networkData.vpnDetected ? "x-circle-fill" : "check-circle-fill"} size={14} color={networkData.vpnDetected ? "#D32222" : "#0D8043"} />
                          <Typography variant="body2" sx={{ color: networkData.vpnDetected ? 'error.main' : 'success.main', fontWeight: 500 }}>
                            {networkData.vpnDetected ? 'Yes' : 'No'}
                          </Typography>
                        </Stack>
                      </Stack>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>Proxy</Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <BootstrapIcon 
                            name={networkData.proxyDetected ? "x-circle-fill" : "check-circle-fill"} 
                            size={14} 
                            color={networkData.proxyDetected ? "#D32222" : "#0D8043"} 
                          />
                          <Typography variant="body2" sx={{ color: networkData.proxyDetected ? 'error.main' : 'success.main', fontWeight: 500 }}>
                            {networkData.proxyDetected ? 'Yes' : 'No'}
                          </Typography>
                        </Stack>
                      </Stack>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>Mobile Network</Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <BootstrapIcon 
                            name="check-circle-fill" 
                            size={14} 
                            color="#0D8043" 
                          />
                          <Typography variant="body2" sx={{ color: 'success.main', fontWeight: 500 }}>
                            {networkData.mobileNetwork ? 'Yes' : 'No'}
                          </Typography>
                        </Stack>
                      </Stack>
                    </Stack>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Stack spacing={1.5}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={0.75} alignItems="center">
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Tor Detection</Typography>
                        </Stack>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <BootstrapIcon name={networkData.torDetected ? "x-circle-fill" : "check-circle-fill"} size={14} color={networkData.torDetected ? "#D32222" : "#0D8043"} />
                          <Typography variant="body2" sx={{ color: networkData.torDetected ? 'error.main' : 'success.main', fontWeight: 500 }}>
                            {networkData.torDetected ? 'Yes' : 'No'}
                          </Typography>
                        </Stack>
                      </Stack>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={0.75} alignItems="center">
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Hosting Provider</Typography>
                        </Stack>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <BootstrapIcon name={networkData.hostingProvider ? "x-circle-fill" : "check-circle-fill"} size={14} color={networkData.hostingProvider ? "#D32222" : "#0D8043"} />
                          <Typography variant="body2" sx={{ color: networkData.hostingProvider ? 'error.main' : 'success.main', fontWeight: 500 }}>
                            {networkData.hostingProvider ? 'Yes' : 'No'}
                          </Typography>
                        </Stack>
                      </Stack>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>Satellite</Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <BootstrapIcon 
                            name={networkData.satellite ? "x-circle-fill" : "check-circle-fill"} 
                            size={14} 
                            color={networkData.satellite ? "#D32222" : "#0D8043"} 
                          />
                          <Typography variant="body2" sx={{ color: networkData.satellite ? 'error.main' : 'success.main', fontWeight: 500 }}>
                            {networkData.satellite ? 'Yes' : 'No'}
                          </Typography>
                        </Stack>
                      </Stack>
                    </Stack>
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>

          {/* Geolocation Intelligence Section */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                bgcolor: 'background.paper', 
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'grey.200',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
                <BootstrapIcon name="globe" size={18} color="#6a1b9a" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Geolocation Intelligence
                </Typography>
              </Stack>
              
              {/* Map Placeholder */}
              <Box 
                sx={{ 
                  height: 200, 
                  bgcolor: 'grey.100', 
                  borderRadius: 2, 
                  mb: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                  border: '1px solid',
                  borderColor: 'grey.200',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `
                      linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)
                    `,
                    backgroundSize: '20px 20px',
                  }}
                />
                <Box
                  sx={{
                    position: 'relative',
                    zIndex: 1,
                    textAlign: 'center',
                  }}
                >
                  <BootstrapIcon name="geo-alt-fill" size={32} color="#D32222" />
                  <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
                    {geoData.city}, {geoData.country}
                  </Typography>
                </Box>
              </Box>

              {/* Location Details */}
              <Stack spacing={2.5}>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    Current Location
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <BootstrapIcon name="exclamation-triangle-fill" size={14} color="#D4A106" />
                    <Typography variant="body1" sx={{ fontWeight: 600, color: 'info.main' }}>
                      {geoData.city}, {geoData.country}
                    </Typography>
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                    Coordinates
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    <BootstrapIcon name="exclamation-triangle-fill" size={14} color="#D4A106" />
                    <Typography
                      variant="body1"
                      sx={{
                        fontWeight: 500,
                        color: 'error.main',
                        fontFamily: 'monospace',
                      }}
                    >
                      {geoData.coordinates.lat.toFixed(6)}, {geoData.coordinates.lon.toFixed(6)}
                    </Typography>
                  </Stack>
                </Box>

                <Divider />

                <Grid container spacing={3}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                      Location Accuracy
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary', mt: 0.5 }}>
                      {geoData.accuracy}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                      High Risk Location
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={geoData.highRiskLocation ? 'Yes' : 'No'}
                        size="small"
                        color={geoData.highRiskLocation ? 'error' : 'success'}
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.7rem',
                        }}
                      />
                    </Box>
                  </Grid>
                </Grid>
              </Stack>
            </Paper>
          </Grid>
        </Grid>



        {/* Active Alerts */}
        {accountAlerts.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Paper
              elevation={0}
              sx={{ bgcolor: 'background.paper', borderRadius: 2, border: '1px solid', borderColor: 'grey.200', overflow: 'hidden' }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 3, pb: 2, borderBottom: '1px solid', borderColor: 'grey.100' }}>
                <BootstrapIcon name="intersect" size={18} color="#546e7a" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Active Alerts</Typography>
                <Chip label={accountAlerts.length} size="small" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, bgcolor: 'grey.100' }} />
              </Stack>
              <Stack divider={<Divider />}>
                {accountAlerts.map(a => {
                  const sc = alertStatusConfig[a.status] ?? alertStatusConfig['Open'];
                  const sev = severityColors[a.severity] ?? severityColors['Medium'];
                  return (
                    <Stack
                      key={a.id}
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                      onClick={() => navigate(`/alert/${a.id}`)}
                      sx={{ px: 3, py: 1.25, cursor: 'pointer', '&:hover': { bgcolor: 'grey.50' }, transition: 'background 0.15s' }}
                    >
                      <Chip label={a.severity} size="small" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700, color: sev.color, bgcolor: sev.bg, flexShrink: 0 }} />
                      <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>{a.id}</Typography>
                      <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.secondary', flex: 1, minWidth: 0 }} noWrap>{a.detectionName}</Typography>
                      <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
                        <BootstrapIcon name={sc.icon} size={11} color={sc.color} />
                        <Typography variant="caption" sx={{ fontSize: '0.72rem', fontWeight: 600, color: sc.color }}>{a.status}</Typography>
                      </Stack>
                      {a.assignedTo
                        ? <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'text.secondary', flexShrink: 0 }}>{a.assignedTo.name}</Typography>
                        : <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'text.disabled', fontStyle: 'italic', flexShrink: 0 }}>Unassigned</Typography>
                      }
                      <Typography variant="caption" sx={{ fontSize: '0.68rem', color: 'text.disabled', flexShrink: 0 }}>{a.timeAgo}</Typography>
                    </Stack>
                  );
                })}
              </Stack>
            </Paper>
          </Box>
        )}

        {/* Associated Events */}
        {allAccountEvents.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Paper
              elevation={0}
              sx={{
                bgcolor: 'background.paper',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'grey.200',
                overflow: 'hidden',
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 3, pb: 2, borderBottom: '1px solid', borderColor: 'grey.100' }}>
                <BootstrapIcon name="calendar-event" size={18} color="#546e7a" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Associated Events
                </Typography>
                <Chip
                  label={allAccountEvents.length}
                  size="small"
                  sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, bgcolor: 'grey.100' }}
                />
              </Stack>
              <AlertEventsTable events={allAccountEvents} />
            </Paper>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default AccountDetailPage;
