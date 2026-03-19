import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import { Logo } from '../theme';
import { currentUser } from '../data/alertsData';
import { useNavigate } from 'react-router-dom';

function DashboardHeader() {
  const navigate = useNavigate();

  return (
    <Box>
      <AppBar
        position="static"
        elevation={0}
        sx={{ bgcolor: 'primary.main', borderRadius: 0 }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', minHeight: { xs: 56, sm: 72 }, px: { xs: 1.5, sm: 3 } }}>
          {/* Logo */}
          <Box onClick={() => navigate('/')} sx={{ cursor: 'pointer', flexShrink: 0 }}>
            <Logo variant="full" height={28} color="#FFFFFF" />
          </Box>

          {/* Title */}
          <Typography
            variant="subtitle1"
            sx={{
              color: 'primary.contrastText',
              fontWeight: 600,
              letterSpacing: { xs: '0.05em', md: '0.15em' },
              textTransform: 'uppercase',
              fontSize: { xs: '0.6rem', sm: '0.75rem', md: '0.875rem' },
              textAlign: 'center',
              mx: { xs: 1, sm: 2 },
              display: { xs: 'none', sm: 'block' },
            }}
          >
            Identity Threat Detection and Response Dashboard
          </Typography>

          {/* Right side: user profile */}
          <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center" sx={{ flexShrink: 0 }}>

            {/* User Profile */}
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" sx={{ color: 'primary.contrastText', fontWeight: 600, fontSize: '0.875rem' }}>
                  {currentUser.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.75rem' }}>
                  Security Analyst
                </Typography>
              </Box>
              <Avatar sx={{ width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 }, bgcolor: 'rgba(255, 255, 255, 0.2)', color: 'primary.contrastText', fontWeight: 600, fontSize: '0.9rem' }}>
                {currentUser.initials}
              </Avatar>
            </Stack>
          </Stack>
        </Toolbar>
      </AppBar>

    </Box>
  );
}

export default DashboardHeader;

