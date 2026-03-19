import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { BootstrapIcon } from '../theme';
import { timeWindows } from '../data/eventsData';

interface EventFilterBarProps {
  selectedTimeWindow: string;
  onTimeWindowChange: (value: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

function EventFilterBar({
  selectedTimeWindow,
  onTimeWindowChange,
  searchQuery,
  onSearchChange,
}: EventFilterBarProps) {
  return (
    <Stack
      direction="row"
      spacing={2}
      alignItems="center"
      sx={{ mb: 2.5 }}
    >
      {/* Time Window */}
      <Stack direction="row" spacing={1} alignItems="center">
        <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
          Time Window:
        </Typography>
        <TextField
          select
          size="small"
          value={selectedTimeWindow}
          onChange={(e) => onTimeWindowChange(e.target.value)}
          sx={{ minWidth: 130 }}
        >
          {timeWindows.map((window) => (
            <MenuItem key={window.value} value={window.value}>
              {window.label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {/* Search */}
      <Box sx={{ flexGrow: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search Event ID, Account, IP..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <BootstrapIcon name="search" size={16} />
              </InputAdornment>
            ),
          }}
        />
      </Box>
    </Stack>
  );
}

export default EventFilterBar;

