import { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import AccountStatsCards from '../components/AccountStatsCards';
import AccountsView from '../components/AccountsView';
import { rankedAccounts, accountStats, AccountReputation } from '../data/accountsData';

export default function AccountsPage() {
  const [activeReputation, setActiveReputation] = useState<AccountReputation | 'all'>('all');
  const [searchQuery] = useState('');

  const filteredAccounts = useMemo(() => {
    let accounts = rankedAccounts;

    if (activeReputation !== 'all') {
      accounts = accounts.filter(a => a.reputation === activeReputation);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      accounts = accounts.filter(a =>
        a.username.toLowerCase().includes(query) ||
        a.email.toLowerCase().includes(query) ||
        a.servicePlan.toLowerCase().includes(query)
      );
    }

    return accounts;
  }, [activeReputation, searchQuery]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100' }}>
      <Container maxWidth={false} sx={{ py: 2.5, px: 3, maxWidth: '1920px' }}>
        <AccountStatsCards
          stats={accountStats}
          activeReputation={activeReputation}
          onReputationChange={setActiveReputation}
        />
        <AccountsView accounts={filteredAccounts} />
      </Container>
    </Box>
  );
}
