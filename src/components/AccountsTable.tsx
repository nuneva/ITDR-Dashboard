import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { BootstrapIcon } from '../theme';
import { Account } from '../data/mockAccounts';

interface AccountsTableProps {
  accounts: Account[];
  totalShowing: number;
}

// Priority chip styling
const getPriorityColor = (priority: string): 'error' | 'warning' | 'success' => {
  switch (priority) {
    case 'High':
      return 'error';
    case 'Medium':
      return 'warning';
    default:
      return 'success';
  }
};

// Status chip styling
const getStatusColor = (status: string): 'error' | 'success' | 'info' => {
  switch (status) {
    case 'Unresolved':
      return 'error';
    case 'Investigated':
      return 'success';
    case 'Escalated':
      return 'info';
    default:
      return 'error';
  }
};

function AccountsTable({ accounts, totalShowing }: AccountsTableProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Get current page of accounts
  const paginatedAccounts = accounts.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box>
      {/* Table Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Showing:{' '}
          <Typography component="span" variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {totalShowing} accounts
          </Typography>
        </Typography>

        <Stack direction="row" spacing={2} alignItems="center">
          <Button
            variant="outlined"
            size="small"
            startIcon={<BootstrapIcon name="arrow-left-right" size={14} />}
            sx={{ textTransform: 'none' }}
          >
            Compare Accounts
          </Button>
        </Stack>
      </Stack>

      {/* Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 2,
          border: 1,
          borderColor: 'grey.200',
        }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 80 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  Rank
                </Typography>
              </TableCell>
              <TableCell sx={{ width: 160 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  Account ID
                </Typography>
              </TableCell>
              <TableCell sx={{ width: 130 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  Priority
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  Detection Summary
                </Typography>
              </TableCell>
              <TableCell sx={{ width: 80 }} align="center">
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  Count
                </Typography>
              </TableCell>
              <TableCell sx={{ width: 140 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  Last Activity
                </Typography>
              </TableCell>
              <TableCell sx={{ width: 120 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                  Status
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedAccounts.map((account) => (
              <TableRow
                key={account.id}
                sx={{
                  '&:last-child td': { borderBottom: 0 },
                  cursor: 'pointer',
                  '&:hover': {
                    bgcolor: 'grey.50',
                  },
                }}
              >
                {/* Rank */}
                <TableCell>
                  <Typography
                    variant="h6"
                    sx={{
                      color: 'primary.main',
                      fontWeight: 700,
                    }}
                  >
                    #{account.rank}
                  </Typography>
                </TableCell>

                {/* Account ID */}
                <TableCell>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontWeight: 600,
                      color: 'text.primary',
                    }}
                  >
                    {account.accountId}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {account.username}
                  </Typography>
                </TableCell>

                {/* Priority */}
                <TableCell>
                  <Chip
                    label={`${account.priority} Priority`}
                    color={getPriorityColor(account.priority)}
                    variant="outlined"
                    size="small"
                    sx={{ fontWeight: 500 }}
                  />
                </TableCell>

                {/* Detection Summary */}
                <TableCell>
                  <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                    {account.detectionSummary.slice(0, 3).map((detection, index) => (
                      <Chip
                        key={index}
                        label={`${detection.name} (${detection.count})`}
                        size="small"
                        sx={{
                          bgcolor: 'grey.100',
                          color: 'text.primary',
                          fontWeight: 500,
                          fontSize: '0.75rem',
                        }}
                      />
                    ))}
                    {account.detectionSummary.length > 3 && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          alignSelf: 'center',
                          ml: 0.5,
                        }}
                      >
                        +{account.detectionSummary.length - 3} more
                      </Typography>
                    )}
                  </Stack>
                </TableCell>

                {/* Count */}
                <TableCell align="center">
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      bgcolor: 'grey.100',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, color: 'text.primary' }}
                    >
                      {account.count}
                    </Typography>
                  </Box>
                </TableCell>

                {/* Last Activity */}
                <TableCell>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {account.lastActivity}
                  </Typography>
                </TableCell>

                {/* Status */}
                <TableCell>
                  <Chip
                    label={account.status}
                    color={getStatusColor(account.status)}
                    variant="outlined"
                    size="small"
                    sx={{ fontWeight: 500 }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        component="div"
        count={accounts.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[10, 25, 50, 100]}
        sx={{
          borderTop: 1,
          borderColor: 'grey.200',
          bgcolor: 'background.paper',
          borderRadius: '0 0 8px 8px',
        }}
      />
    </Box>
  );
}

export default AccountsTable;

