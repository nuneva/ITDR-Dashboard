import Box from '@mui/material/Box';
import LeftNav from './LeftNav';
import TopBar from './TopBar';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#0D2D2D' }}>
      <LeftNav />
      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'grey.100',
        }}
      >
        <TopBar />
        {children}
      </Box>
    </Box>
  );
}
