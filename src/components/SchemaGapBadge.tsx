import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { ReactNode } from 'react';

interface SchemaGapBadgeProps {
  type: 'missing' | 'derived' | 'pending' | 'new';
  field: string;
  derivedFrom?: string;
  note?: string;
  children?: ReactNode;
}

export function SchemaGapBadge({ type, field, derivedFrom, note, children }: SchemaGapBadgeProps) {
  if (type === 'derived') {
    const tooltipText = derivedFrom
      ? `Derived from: ${derivedFrom}${note ? `\n${note}` : ''}`
      : `This field requires transformation from the real schema.${note ? `\n${note}` : ''}`;
    return (
      <Stack direction="row" spacing={0.5} alignItems="center" component="span">
        {children}
        <Tooltip title={tooltipText} arrow placement="top">
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 14,
              height: 14,
              borderRadius: '50%',
              bgcolor: '#1976d2',
              color: '#fff',
              fontSize: '0.6rem',
              fontWeight: 700,
              lineHeight: 1,
              cursor: 'help',
              flexShrink: 0,
              userSelect: 'none',
            }}
          >
            i
          </Box>
        </Tooltip>
      </Stack>
    );
  }

  if (type === 'new') {
    return (
      <Tooltip title={`New field available from real schema: ${field}${note ? ` — ${note}` : ''}`} arrow placement="top">
        <Chip
          label="✦ New"
          size="small"
          sx={{
            height: 18,
            fontSize: '0.6rem',
            fontWeight: 700,
            bgcolor: '#e8f5e9',
            color: '#2e7d32',
            cursor: 'help',
            '& .MuiChip-label': { px: 0.75 },
          }}
        />
      </Tooltip>
    );
  }

  // missing
  if (type === 'missing') {
    return (
      <Tooltip title={`"${field}" has no equivalent in the real SIEM log schema.${note ? ` ${note}` : ''}`} arrow placement="top">
        <Chip
          label="⚠ Not in schema"
          size="small"
          sx={{
            height: 18,
            fontSize: '0.6rem',
            fontWeight: 600,
            bgcolor: '#FEE2E2',
            color: '#B91C1C',
            border: '1px solid',
            borderColor: '#FCA5A5',
            cursor: 'help',
            '& .MuiChip-label': { px: 0.75 },
          }}
        />
      </Tooltip>
    );
  }

  // pending
  return (
    <Tooltip title={`"${field}" schema is not yet fully defined.${note ? ` ${note}` : ''}`} arrow placement="top">
      <Chip
        label="⚠ Pending definition"
        size="small"
        sx={{
          height: 18,
          fontSize: '0.6rem',
          fontWeight: 600,
          bgcolor: '#fff8e1',
          color: '#795548',
          border: '1px solid',
          borderColor: '#ffe082',
          cursor: 'help',
          '& .MuiChip-label': { px: 0.75 },
        }}
      />
    </Tooltip>
  );
}
