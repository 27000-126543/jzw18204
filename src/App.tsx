import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import TrademarkList from './pages/TrademarkList';
import TrademarkForm from './pages/TrademarkForm';
import TrademarkDetail from './pages/TrademarkDetail';
import PatentList from './pages/PatentList';
import PatentForm from './pages/PatentForm';
import PatentDetail from './pages/PatentDetail';
import ApplicationList from './pages/ApplicationList';
import ApplicationForm from './pages/ApplicationForm';
import ApplicationDetail from './pages/ApplicationDetail';
import LicenseList from './pages/LicenseList';
import LicenseForm from './pages/LicenseForm';
import InfringementList from './pages/InfringementList';
import InfringementForm from './pages/InfringementForm';
import ReminderList from './pages/ReminderList';
import ReportCenter from './pages/ReportCenter';
import { useAppStore } from './store/useAppStore';

function App() {
  const { loadAllData } = useAppStore();

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/trademarks" element={<TrademarkList />} />
          <Route path="/trademarks/new" element={<TrademarkForm />} />
          <Route path="/trademarks/:id/edit" element={<TrademarkForm />} />
          <Route path="/trademarks/:id" element={<TrademarkDetail />} />
          <Route path="/patents" element={<PatentList />} />
          <Route path="/patents/new" element={<PatentForm />} />
          <Route path="/patents/:id/edit" element={<PatentForm />} />
          <Route path="/patents/:id" element={<PatentDetail />} />
          <Route path="/applications" element={<ApplicationList />} />
          <Route path="/applications/new" element={<ApplicationForm />} />
          <Route path="/applications/:id" element={<ApplicationDetail />} />
          <Route path="/licenses" element={<LicenseList />} />
          <Route path="/licenses/new" element={<LicenseForm />} />
          <Route path="/infringements" element={<InfringementList />} />
          <Route path="/infringements/new" element={<InfringementForm />} />
          <Route path="/reminders" element={<ReminderList />} />
          <Route path="/reports" element={<ReportCenter />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
