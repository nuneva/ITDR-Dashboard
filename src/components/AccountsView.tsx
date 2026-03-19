import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import TablePagination from '@mui/material/TablePagination';
import { RankedAccount } from '../data/accountsData';

interface AccountsViewProps {
  accounts: RankedAccount[];
}


function AccountsView({ accounts }: AccountsViewProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Limit to top 30 accounts
  const top30Accounts = accounts.slice(0, 30);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedAccounts = top30Accounts.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Paper elevation={0} sx={{ border: 1, borderColor: 'grey.200', borderRadius: 2, overflow: 'hidden' }}>
      {/* Table Header */}
      <Box sx={{ px: 2.5, py: 1.5, borderBottom: 1, borderColor: 'grey.200', bgcolor: 'grey.50' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Top 30 Accounts (Last 30 Days)
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Showing top 30 accounts
          </Typography>
        </Stack>
      </Box>

      <TableContainer sx={{ borderRadius: 0 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 600, width: 60 }}>Rank</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Account</TableCell>
              <TableCell sx={{ fontWeight: 600, width: 100 }}>Alerts</TableCell>
              <TableCell sx={{ fontWeight: 600, width: 100 }}>Detections</TableCell>
              <TableCell sx={{ fontWeight: 600, width: 120 }}>Last Activity</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedAccounts.map((account) => (
              <TableRow
                key={account.id}
              >
                {/* Rank */}
                <TableCell>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, color: 'primary.main' }}
                  >
                    #{account.rank}
                  </Typography>
                </TableCell>

                {/* Account Info */}
                <TableCell>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {account.username}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {account.email}
                    </Typography>
                  </Box>
                </TableCell>

                {/* Alerts */}
                <TableCell>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {account.stats.totalAlerts}
                    </Typography>
                    {account.stats.highRiskAlerts > 0 && (
                      <Chip
                        label={`${account.stats.highRiskAlerts} high`}
                        color="error"
                        size="small"
                        sx={{ fontSize: '0.6rem', height: 18 }}
                      />
                    )}
                  </Stack>
                </TableCell>

                {/* Detections */}
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {account.stats.uniqueDetectionTypes} types
                  </Typography>
                </TableCell>

                {/* Last Activity */}
                <TableCell>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {account.timeAgo}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={30}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[10, 25, 30]}
        sx={{ borderTop: 1, borderColor: 'grey.200' }}
      />
    </Paper>
  );
}

export default AccountsView;
