// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import CandidateRegistration from "./pages/CandidateRegistration";
// import Layout from './layouts/Layout';
// import DashboardPage from './pages/Dashboard/BusinessDashboard';
// import HelpdeskPage from './pages/helpdesk/HelpdeskPage';
// import LogisticPage from './pages/Logistics/LogisticPage';
// import LoginPage from './pages/Login/LoginPage';
// import SecondPage from './pages/Login/SecondPage';

// import DashboardLayout from "./components/Layout/DashboardLayout";
// import FutureBusiness from "./components/Future-business/FutureBusiness";
// import TaxSection from "./components/Tax-Section/TaxSection";
// import FinancialDashboard from "./components/Cash-banks/FinancialDashboard";
// function App() {
//   return (
//     <Router>
//       <Routes>
//         {/* Route outside Layout */}
//         <Route path="/" element={<LoginPage />} />
//         <Route path="login" element={<SecondPage />} />

//         {/* All other routes wrapped inside Layout */}
//         <Route path="/" element={<Layout />}>
//           <Route path="dashboard" element={<DashboardPage />} />
//           <Route path="helpdesk" element={<HelpdeskPage />} />
//           <Route path="logistics" element={<LogisticPage />} />

//           <Route path="/future-business" element={<DashboardLayout />}>
//             <Route path="future-business-dashboard" element={<FutureBusiness />} />
//             <Route path="tax" element={<TaxSection />} />
//             <Route path="cash-banks" element={<FinancialDashboard />} />
//          </Route>

//           {/*  */}
//            <Route path="/candidate-registration" element={<CandidateRegistration />} />

//         </Route>
        
//       </Routes>
//     </Router>
//   );
// }

// export default App;

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CandidateRegistration from "./pages/CandidateRegistration";
import Layout from './layouts/Layout';
import DashboardPage from './pages/Dashboard/BusinessDashboard';
import HelpdeskPage from './pages/helpdesk/HelpdeskPage';
import LogisticPage from './pages/Logistics/LogisticPage';
import LoginPage from './pages/Login/LoginPage';
import SecondPage from './pages/Login/SecondPage';
import PrivateRoute from './PrivateRoute'; // ⬅️ Add this

import DashboardLayout from "./components/Layout/DashboardLayout";
import FutureBusiness from "./components/Future-business/FutureBusiness";
import TaxSection from "./components/Tax-Section/TaxSection";
import FinancialDashboard from "./components/Cash-banks/FinancialDashboard";
import CRMMyModule from "./components/crm/MyModule";
import 'bootstrap/dist/js/bootstrap.bundle.min.js'; // ✅ Add this line
import InventoryMyModule from "./components/Inventory-management/MyModule";
import InventoryownMyModule from "./components/inventory/MyModule";
import ProjectPlanningMyModule from "./components/ProjectPlanning/MyModule";
import QuotationManagementMyModule from "./components/quotation-management/MyModule";
import HRMManagementMyModule from "./components/Hrm/MyModule";
import PeopleManagementMyModule from "./components/People/MyModule";
import ProfilePage from './components/Profile/ProfilePage';
import PeopleManagementMyModulenew from "./components/People/MyModule";
import Staffdetail from "./components/People/StaffDetail";
import BusinessMyModule from "./components/Business/BusinessSettingsPage";
import 'bootstrap-icons/font/bootstrap-icons.css';
import TaskManagementModule from "./components/TaskManagement/MyModule";
function App() {
  return (
    <Router basename="/cosysta">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<SecondPage />} />

        {/* Protected Routes */}
        <Route element={<PrivateRoute />}>
          <Route path="/" element={<Layout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="helpdesk" element={<HelpdeskPage />} />
            <Route path="logistics" element={<LogisticPage />} />
            <Route path="candidate-registration" element={<CandidateRegistration />} />
            <Route path="business-settings" element={<BusinessMyModule />} />
            <Route path="crm" element={<CRMMyModule />} />
            <Route path="inventory-grouping" element={<InventoryMyModule />} />
            <Route path="inventory-management" element={<InventoryownMyModule />} />
            <Route path="project-planning" element={<ProjectPlanningMyModule />} />
            <Route path="quotation-management" element={<QuotationManagementMyModule />} />
            <Route path="hrm" element={<HRMManagementMyModule />} />
            <Route path="people" element={<PeopleManagementMyModule />} />
            {/* <Route path="admin/people" element={<PeopleManagementMyModulenew />} /> */}
            <Route path="admin/people/*" element={<PeopleManagementMyModulenew />} />
            <Route path="task-management" element={<TaskManagementModule />} />
            <Route path="staff/:id" element={<Staffdetail/>}/>

            <Route path="/future-business" element={<DashboardLayout />}>
              <Route path="future-business-dashboard" element={<FutureBusiness />} />
              <Route path="tax" element={<TaxSection />} />
              <Route path="cash-banks" element={<FinancialDashboard />} />
            </Route>
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

