import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { BootstrapIcon } from '../theme';
import { AlertStats } from '../data/alertsData';

export type SeverityFilter = 'all' | 'High' | 'Medium' | 'Low';

interface StatCardProps {
  label: string;
  value: number;
  icon: string;
  color: 'primary' | 'error' | 'warning' | 'success' | 'info';
  isActive?: boolean;
  onClick?: () => void;
}

function StatCard({ label, value, icon, color, isActive, onClick }: StatCardProps) {
  const colorMap = {
    primary: { bg: 'primary.50', text: 'primary.main', border: 'primary.200' },
    error: { bg: 'error.50', text: 'error.main', border: 'error.200' },
    warning: { bg: 'warning.50', text: 'warning.dark', border: 'warning.200' },
    success: { bg: 'success.50', text: 'success.main', border: 'success.200' },
    info: { bg: 'info.50', text: 'info.main', border: 'info.200' },
  };

  const colors = colorMap[color];

  return (
    <Paper
      elevation={0}
      onClick={onClick}
      sx={{
        p: 2,
        flex: 1,
        cursor: onClick ? 'pointer' : 'default',
        border: 2,
        borderColor: isActive ? colors.border : 'transparent',
        bgcolor: isActive ? colors.bg : 'background.paper',
        borderRadius: 2,
        transition: 'all 0.2s ease',
        '&:hover': onClick ? {
          borderColor: colors.border,
          bgcolor: colors.bg,
        } : {},
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        {/* Left side: Number and Label */}
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: isActive ? colors.text : 'text.primary', lineHeight: 1.2 }}>
            {value.toLocaleString()}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {label}
          </Typography>
        </Box>
        {/* Right side: Icon */}
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            bgcolor: colors.bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <BootstrapIcon name={icon} size={20} color={`var(--mui-palette-${color}-main)`} />
        </Box>
      </Stack>
    </Paper>
  );
}

interface AlertStatsCardsProps {
  stats: AlertStats;
  activeSeverity: SeverityFilter;
  onSeverityChange: (severity: SeverityFilter) => void;
}

function AlertStatsCards({ stats, activeSeverity, onSeverityChange }: AlertStatsCardsProps) {
  // Combine Critical + High for "High Risk" display
  const highRiskCount = stats.criticalCount + stats.highCount;

  return (
    <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
      <StatCard
        label="Total Alerts"
        value={stats.totalAlerts}
        icon="bell"
        color="primary"
        isActive={activeSeverity === 'all'}
        onClick={() => onSeverityChange('all')}
      />
      <StatCard
        label="High Risk"
        value={highRiskCount}
        icon="exclamation-triangle"
        color="error"
        isActive={activeSeverity === 'High'}
        onClick={() => onSeverityChange('High')}
      />
      <StatCard
        label="Medium Risk"
        value={stats.mediumCount}
        icon="exclamation-circle"
        color="warning"
        isActive={activeSeverity === 'Medium'}
        onClick={() => onSeverityChange('Medium')}
      />
      <StatCard
        label="Low Risk"
        value={stats.lowCount}
        icon="info-circle"
        color="success"
        isActive={activeSeverity === 'Low'}
        onClick={() => onSeverityChange('Low')}
      />
    </Stack>
  );
}

export default AlertStatsCards;

