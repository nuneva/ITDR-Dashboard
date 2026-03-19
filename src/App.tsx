import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import AlertsDashboard from './components/AlertsDashboard';
import AccountDetailPage from './pages/AccountDetailPage';
import AlertDetailPage from './pages/AlertDetailPage';
import EventsPage from './pages/EventsPage';
import AccountsPage from './pages/AccountsPage';
import PlaceholderPage from './pages/PlaceholderPage';

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/alerts" replace />} />
          <Route path="/overview"   element={<PlaceholderPage title="Overview"  icon="speedometer2"      description="High-level KPIs, threat trends, and risk summary." />} />
          <Route path="/alerts"     element={<AlertsDashboard />} />
          <Route path="/incidents"  element={<PlaceholderPage title="Incidents" icon="layers-fill"        description="Correlated alerts grouped into attack stories." />} />
          <Route path="/accounts"   element={<AccountsPage />} />
          <Route path="/events"     element={<EventsPage />} />
          <Route path="/groups"     element={<PlaceholderPage title="Groups"    icon="diagram-3-fill"     description="Manage user groups and group memberships." />} />
          <Route path="/roles"      element={<PlaceholderPage title="Roles"     icon="person-badge-fill"  description="Define and assign roles and permissions." />} />
          <Route path="/reports"    element={<PlaceholderPage title="Reports"   icon="bar-chart-line"     description="Scheduled and on-demand security reports." />} />
          <Route path="/settings"   element={<PlaceholderPage title="Settings"  icon="gear-fill"          description="Integrations, notifications, and configuration." />} />
          <Route path="/account/:accountId" element={<AccountDetailPage />} />
          <Route path="/alert/:alertId"     element={<AlertDetailPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
