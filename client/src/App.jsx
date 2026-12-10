// All the routes of the app
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Appointments from './pages/Appointments.jsx';
import NewAppointment from './pages/NewAppointment.jsx';
import Visitors from './pages/Visitors.jsx';
import PassView from './pages/PassView.jsx';
import Scanner from './pages/Scanner.jsx';
import Reports from './pages/Reports.jsx';
import CheckLogs from './pages/CheckLogs.jsx';
import Users from './pages/Users.jsx';
import Profile from './pages/Profile.jsx';

function App() {
  const { user } = useAuth();

  return (
    <div>
      {user && <Navbar />}
      <div className="container">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/appointments" element={<ProtectedRoute><Appointments /></ProtectedRoute>} />
          <Route path="/appointments/new" element={<ProtectedRoute><NewAppointment /></ProtectedRoute>} />
          <Route path="/pass/:id" element={<ProtectedRoute><PassView /></ProtectedRoute>} />

          <Route path="/visitors" element={<ProtectedRoute roles={['admin', 'security']}><Visitors /></ProtectedRoute>} />
          <Route path="/scanner" element={<ProtectedRoute roles={['admin', 'security']}><Scanner /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute roles={['admin', 'security', 'employee']}><Reports /></ProtectedRoute>} />
          <Route path="/logs" element={<ProtectedRoute roles={['admin', 'security', 'employee']}><CheckLogs /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute roles={['visitor']}><Profile /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
