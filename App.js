import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginPage from './Pages/LoginPage';
import SimpleLogin from './Pages/SimpleLogin';
import Dashboard from './Pages/Dashboard';
import Acts from './Pages/Acts';
import ActDescription from './Pages/ActDescription';
import ScoringCriteria from './Pages/ScoringCriteria';
import RecordCategory from './Pages/RecordCategory';
import ClientDetails from './Pages/ClientDetails';
import Compliance from './Pages/Compliance';
import States from './Pages/States';
import ActsBulk from './Pages/ActsBulk';
import CalendarBulk from './Pages/CalendarBulk';
import CalendarPicker from './Pages/CalendarPicker';
import CalendarPDFMaster from './Pages/CalendarPDFMaster';
import RegulationsBulk from './Pages/RegulationsBulk';
import Regulations from './Pages/Regulations';
import CompanyDetails from './Pages/CompanyDetails';
import SiteManagement from './Pages/SiteManagement';
import Unique from './Pages/Unique';
import AssessmentReport from './Pages/AssessmentReport';
import Form12 from './Pages/Form12';
import Form15I from './Pages/Form15I';
import Form15II from './Pages/Form15II';
import Form25 from './Pages/Form25';
import Checklist from './Pages/Checklist';
import Checklistbulk from './Pages/Checklistbulk';
import StatutoryMaster from './Pages/StatutoryMaster';
import Statutorymasterfactory from './Pages/Statutorymasterfactory';
import Factory from './Pages/Factory';
import FormBuilder from './Pages/FormBuilder';
import StatutoryHome from './Pages/StatutoryHome';
import StatutoryHomeSimple from './Pages/StatutoryHomeSimple';
import StatutoryHomeTest from './Pages/StatutoryHomeTest';
import Certificate from './Pages/Certificate';

// Protected Route component
function ProtectedRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check if Catalyst is available
        if (window.catalyst && window.catalyst.auth && window.catalyst.auth.isUserAuthenticated) {
          const authStatus = await window.catalyst.auth.isUserAuthenticated();
          setIsAuthenticated(authStatus);
        } else {
          // If Catalyst is not available, assume not authenticated
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.log('Authentication check failed:', err);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  const logout = useCallback(() => {
    const redirectURL = "/__catalyst/auth/login";
    if (window.catalyst && window.catalyst.auth && window.catalyst.auth.signOut) {
      window.catalyst.auth.signOut(redirectURL);
    } else {
      window.location.href = redirectURL;
    }
  }, []);

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '1.2rem',
        color: '#3f51b5'
      }}>
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <SimpleLogin />;
  }

  return children;
}

// Role-based Protected Route component
function RoleProtectedRoute({ children, allowedRoles, userRole }) {
  if (!userRole) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '1.2rem',
        color: '#f44336'
      }}>
        Loading user role...
      </div>
    );
  }

  if (!allowedRoles.includes(userRole)) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '1.2rem',
        color: '#f44336'
      }}>
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
        <p>Your role: {userRole}</p>
        <button 
          onClick={() => window.history.back()} 
          style={{
            padding: '10px 20px',
            backgroundColor: '#3f51b5',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginTop: '20px'
          }}
        >
          Go Back
        </button>
      </div>
    );
  }

  return children;
}

// Add this function to fetch the user's role from the backend
async function fetchUserRoleFromBackend() {
  try {
    // Get role from Catalyst authentication
    const authData = await window.catalyst.auth.isUserAuthenticated();
    console.log('Frontend auth data:', authData);
    
    if (authData && authData.content && authData.content.role_details) {
      const roleName = authData.content.role_details.role_name;
      console.log('Role from Catalyst auth:', roleName);
      
      // Map Catalyst roles to app roles
      switch(roleName) {
        case 'App Administrator':
          return 'App Administrator';
        case 'App User':
          return 'App User';
        default:
          // If role is not recognized, try backend endpoint
          break;
      }
    }
    
    // Fallback: Try backend endpoint
    console.log('Trying backend endpoint as fallback...');
    const response = await fetch('/server/authorized_portal_function', { 
      credentials: 'include',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      console.error('HTTP error:', response.status);
      return 'App User';
    }
    
    const data = await response.json();
    console.log('Backend response:', data);
    
    // Handle the case where the response is wrapped in an 'output' field
    let responseData = data;
    if (data.output) {
      try {
        responseData = JSON.parse(data.output);
      } catch (parseError) {
        console.error('Error parsing output:', parseError);
        return 'App User';
      }
    }
    
    if (responseData && responseData.status === 'success' && responseData.user_details) {
      console.log('User details from backend:', responseData.user_details);
      console.log('Detected role from backend:', responseData.user_details.role_identifier);
      
      // Store contractor info if available
      if (responseData.user_details.contractor_info) {
        localStorage.setItem('contractorInfo', JSON.stringify(responseData.user_details.contractor_info));
        console.log('Contractor info stored:', responseData.user_details.contractor_info);
      }
      
      return responseData.user_details.role_identifier;
    } else if (responseData && responseData.status === 'failure') {
      console.error('Backend authentication failed:', responseData.message);
      return 'App User'; // fallback
    }
  } catch (err) {
    console.error('Error fetching user role:', err);
    return 'App User'; // fallback
  }
  return 'App User';
}

function App() {
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || null);
  const [userEmail, setUserEmail] = useState(localStorage.getItem('userEmail') || null);

  // Fetch user role and email after authentication
  useEffect(() => {
    async function fetchUserRole() {
      try {
        const auth = await window.catalyst.auth.isUserAuthenticated();
        console.log('User authenticated:', auth);
        
        if (auth) {
          // Clear any cached role for testing
          localStorage.removeItem('userRole');
          localStorage.removeItem('userEmail');
          
          const role = await fetchUserRoleFromBackend();
          console.log('Setting user role to:', role);
          setUserRole(role);
          localStorage.setItem('userRole', role);
          
          // Get user email from authentication
          if (auth.content && auth.content.email_id) {
            const email = auth.content.email_id;
            console.log('Setting user email to:', email);
            setUserEmail(email);
            localStorage.setItem('userEmail', email);
          }
        } else {
          console.log('User not authenticated');
          setUserRole('App User'); // Default role for unauthenticated users
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        setUserRole('App User'); // Default role on error
      }
    }
    fetchUserRole();
  }, []);

  return (
    <Router>
      <Routes>
        {/* All routes go through MainApp which includes the sidebar */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <MainApp userRole={userRole} userEmail={userEmail} />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

function MainApp({ userRole, userEmail }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  
  console.log('MainApp rendering with userRole:', userRole, 'userEmail:', userEmail);
  
  // Debug: Log when component mounts
  useEffect(() => {
    console.log('MainApp mounted with:', { userRole, userEmail });
  }, [userRole, userEmail]);

  // Check if user should have restricted access
  const isRestrictedUser = userEmail === 'afrindinu29@gmail.com' || userEmail === 'afrindinusha@gmail.com';
  
  // Check if user should only see Site Management
  const shouldShowOnlySiteManagement = userEmail === 'afrindinusha@gmail.com';

  // Custom Dashboard component that redirects specific users
  const CustomDashboard = () => {
    return <Dashboard userRole={userRole} />;
  };

  // Component to redirect restricted users
  const RestrictedRoute = ({ children, allowedPaths }) => {
    if (isRestrictedUser) {
      // Use React Router's location instead of window.location
      const currentPath = location.pathname;
      console.log('RestrictedRoute check:', { currentPath, allowedPaths, isRestrictedUser });
      // Allow access to all paths for restricted users if they're in the allowed list
      if (allowedPaths.includes('*') || allowedPaths.includes(currentPath)) {
        console.log('Access allowed for path:', currentPath);
        return children;
      } else {
        console.log('Access denied for path:', currentPath, 'redirecting to /');
        return <Navigate to="/" replace />;
      }
    }
    return children;
  };

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar isOpen={sidebarOpen} userEmail={userEmail} userRole={userRole} />
      <div style={{
        marginLeft: sidebarOpen ? 280 : 72, flex: 1, transition: 'margin-left 0.2s ease',
        minHeight: '100vh', background: '#FFEFD5'
      }}>
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} userEmail={userEmail} />
        <div style={{ padding: 0 }}>
          <RestrictedRoute allowedPaths={
            shouldShowOnlySiteManagement 
              ? ['/', '/rule-book/site-management', '/assessments/assessment-report', '/assessments/vendor-view', '/assessments/face-sheets', '/assessments/category-score'] 
              : isRestrictedUser 
                ? ['/', '/rule-book/site-management', '/rule-book/actsbulk', '/rule-book/act-descriptions', '/rule-book/regulationsbulk', '/rule-book/regulations', '/rule-book/checklist', '/rule-book/checklistbulk', '/rule-book/calendarbulk', '/rule-book/statutory-master', '/rule-book/statutorymasterfactory', '/form-builder', '/calendar-picker', '/certificate', '/assessments/assessment-report', '/assessments/vendor-view', '/assessments/face-sheets', '/assessments/category-score'] 
                : ['*']
          }>
            <Routes>
              <Route path="/" element={<StatutoryHome userRole={userRole} userEmail={userEmail} />} />
              <Route path="/compliance" element={<Compliance userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/acts" element={<Acts userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/act-descriptions" element={<ActDescription userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/scoring-criteria" element={<ScoringCriteria userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/records" element={<RecordCategory userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/client-details" element={<ClientDetails userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/states" element={<States userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/actsbulk" element={<ActsBulk userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/calendarbulk" element={<CalendarBulk userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/regulationsbulk" element={<RegulationsBulk userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/regulations" element={<Regulations userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/company-details" element={<CompanyDetails userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/site-management" element={<SiteManagement userRole={userRole} userEmail={userEmail} />} />
              <Route path="/certificate" element={<Certificate userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/unique-ids" element={<Unique userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/form12" element={<Form12 userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/form15I" element={<Form15I userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/form15II" element={<Form15II userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/form25" element={<Form25 userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/checklist" element={<Checklist userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/checklistbulk" element={<Checklistbulk userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/statutory-master" element={<StatutoryMaster userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/statutorymasterfactory" element={<Statutorymasterfactory userRole={userRole} userEmail={userEmail} />} />
              <Route path="/rule-book/factory" element={<Factory userRole={userRole} userEmail={userEmail} />} />
              <Route path="/form-builder" element={<FormBuilder userRole={userRole} userEmail={userEmail} />} />
              <Route path="/assessments/assessment-report" element={<AssessmentReport userRole={userRole} userEmail={userEmail} />} />
              <Route path="/calendar-picker" element={<CalendarPicker userEmail={userEmail} userRole={userRole} />} />
              <Route path="/rule-book/calendar-pdf-master" element={<CalendarPDFMaster userEmail={userEmail} userRole={userRole} />} />
              <Route path="/trainer-module" element={<div>Trainer Module</div>} />
              <Route path="/trainee-module" element={<div>Trainee Module</div>} />
              <Route path="/course-creation" element={<div>Course Creation</div>} />
              <Route path="/curriculum-creation" element={<div>Curriculum Creation</div>} />
              <Route path="/learner-portal" element={<div>Learner Portal</div>} />
              <Route path="/quiz/:id" element={<div>Quiz Module</div>} />
              <Route path="/certification" element={<div>Certification</div>} />
              <Route path="/reports" element={<div>Reports</div>} />
              <Route path="/notifications" element={<div>Notifications</div>} />
              <Route path="/feedback" element={<div>Feedback</div>} />
              <Route path="/medical-fitness" element={<div>Medical Fitness</div>} />
              {/* Catch-all route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </RestrictedRoute>
        </div>
      </div>
    </div>
  );
}

export default App;