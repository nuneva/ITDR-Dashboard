import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { BootstrapIcon } from '../theme';

interface PlaceholderPageProps {
  title: string;
  icon: string;
  description?: string;
}

export default function PlaceholderPage({ title, icon, description }: PlaceholderPageProps) {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: 2,
        color: 'text.secondary',
      }}
    >
      <BootstrapIcon name={icon} size={48} color="rgba(21,69,69,0.2)" />
      <Typography variant="h5" fontWeight={600} color="text.primary">
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {description ?? 'This section is coming soon.'}
      </Typography>
    </Box>
  );
}
