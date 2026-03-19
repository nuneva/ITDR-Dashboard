import { useMemo } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import EventsTable from '../components/EventsTable';
import { generatedEvents } from '../data/eventsData';

export default function EventsPage() {
  const sortedEvents = useMemo(
    () => [...generatedEvents].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    []
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100' }}>
      <Container maxWidth={false} sx={{ py: 2.5, px: 3, maxWidth: '1920px' }}>
        <EventsTable events={sortedEvents} />
      </Container>
    </Box>
  );
}
