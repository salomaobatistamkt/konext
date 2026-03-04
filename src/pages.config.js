import Automations from './pages/Automations';
import Brain from './pages/Brain';
import CRM from './pages/CRM';
import CRMReports from './pages/CRMReports';
import Campaigns from './pages/Campaigns';
import Connections from './pages/Connections';
import Dashboard from './pages/Dashboard';
import Messages from './pages/Messages';
import Tasks from './pages/Tasks';
import Layout from './Layout.jsx';

export const PAGES = {
  "Automations": Automations,
  "Brain": Brain,
  "CRM": CRM,
  "CRMReports": CRMReports,
  "Campaigns": Campaigns,
  "Connections": Connections,
  "Dashboard": Dashboard,
  "Messages": Messages,
  "Tasks": Tasks,
}

export const pagesConfig = {
  mainPage: "Dashboard",
  Pages: PAGES,
  Layout: Layout,
};
