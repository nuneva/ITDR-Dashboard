import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { BootstrapIcon } from '../theme';
import { EventDashboardStats, RiskSeverity } from '../data/eventsData';

export type SeverityFilter = RiskSeverity | 'all';

interface EventStatsCardsProps {
  stats: EventDashboardStats;
  activeSeverity: SeverityFilter;
  onSeverityChange: (severity: SeverityFilter) => void;
}

interface StatCardProps {
  label: string;
  value: number;
  icon: string;
  color: 'primary' | 'error' | 'success' | 'info' | 'warning';
  isActive: boolean;
  onClick: () => void;
  subtitle?: string;
}

function StatCard({ label, value, icon, color, isActive, onClick, subtitle }: StatCardProps) {
  const colorMap = {
    primary: {
      border: 'primary.main',
      bg: 'primary.50',
      iconBg: 'primary.100',
    },
    error: {
      border: 'error.main',
      bg: 'error.50',
      iconBg: 'error.100',
    },
    success: {
      border: 'success.main',
      bg: 'success.50',
      iconBg: 'success.100',
    },
    info: {
      border: 'info.main',
      bg: 'info.50',
      iconBg: 'info.100',
    },
    warning: {
      border: 'warning.main',
      bg: 'warning.50',
      iconBg: 'warning.100',
    },
  };

  const colors = colorMap[color];

  return (
    <Paper
      elevation={isActive ? 2 : 0}
      onClick={onClick}
      sx={{
        p: 2,
        flex: 1,
        cursor: 'pointer',
        border: 2,
        borderColor: isActive ? colors.border : 'grey.200',
        bgcolor: isActive ? colors.bg : 'background.paper',
        borderRadius: 2,
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: colors.border,
          bgcolor: colors.bg,
        },
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography
            variant="overline"
            sx={{
              color: 'text.secondary',
              fontSize: '0.65rem',
              fontWeight: 600,
              letterSpacing: '0.05em',
            }}
          >
            {label}
          </Typography>
          <Typography
            variant="h4"
            sx={{
              color: isActive ? colors.border : 'text.primary',
              fontWeight: 700,
              mt: 0.25,
              fontSize: '1.75rem',
            }}
          >
            {value.toLocaleString()}
          </Typography>
          {subtitle && (
            <Typography
              variant="caption"
              sx={{
                color: colors.border,
                fontWeight: 500,
                fontSize: '0.65rem',
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1.5,
            bgcolor: colors.iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BootstrapIcon
            name={icon}
            size={20}
            color={`var(--mui-palette-${color}-main)`}
          />
        </Box>
      </Stack>
    </Paper>
  );
}

function EventStatsCards({ stats, activeSeverity, onSeverityChange }: EventStatsCardsProps) {
  // Combine Critical + High for "High Risk" display
  const highRiskCount = stats.criticalCount + stats.highCount;

  return (
    <Stack direction="row" spacing={1.5} sx={{ mb: 3 }}>
      <StatCard
        label="Total Events"
        value={stats.totalEvents}
        icon="lightning"
        color="primary"
        isActive={activeSeverity === 'all'}
        onClick={() => onSeverityChange('all')}
      />
      <StatCard
        label="High Risk"
        value={highRiskCount}
        icon="exclamation-triangle"
        color="error"
        isActive={activeSeverity === 'High' || activeSeverity === 'Critical'}
        onClick={() => onSeverityChange('High')}
        subtitle={activeSeverity === 'High' || activeSeverity === 'Critical' ? 'Active filter' : undefined}
      />
      <StatCard
        label="Medium Risk"
        value={stats.mediumCount}
        icon="exclamation-circle"
        color="warning"
        isActive={activeSeverity === 'Medium'}
        onClick={() => onSeverityChange('Medium')}
        subtitle={activeSeverity === 'Medium' ? 'Active filter' : undefined}
      />
      <StatCard
        label="Low Risk"
        value={stats.lowCount}
        icon="info-circle"
        color="success"
        isActive={activeSeverity === 'Low'}
        onClick={() => onSeverityChange('Low')}
        subtitle={activeSeverity === 'Low' ? 'Active filter' : undefined}
      />
    </Stack>
  );
}

export default EventStatsCards;

