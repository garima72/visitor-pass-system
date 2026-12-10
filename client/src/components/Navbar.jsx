import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

// links shown for each role
const links = {
  admin: [
    ['/', 'Dashboard'],
    ['/appointments', 'Appointments'],
    ['/appointments/new', 'Walk-in'],
    ['/visitors', 'Visitors'],
    ['/scanner', 'Scanner'],
    ['/logs', 'Check Logs'],
    ['/reports', 'Reports'],
    ['/users', 'Users'],
  ],
  security: [
    ['/', 'Dashboard'],
    ['/appointments', 'Appointments'],
    ['/appointments/new', 'Walk-in'],
    ['/visitors', 'Visitors'],
    ['/scanner', 'Scanner'],
    ['/logs', 'Check Logs'],
    ['/reports', 'Reports'],
  ],
  employee: [
    ['/', 'Dashboard'],
    ['/appointments', 'My Visitors'],
    ['/appointments/new', 'Invite Visitor'],
    ['/logs', 'Check Logs'],
    ['/reports', 'Reports'],
  ],
  visitor: [
    ['/', 'Home'],
    ['/appointments', 'My Appointments'],
    ['/appointments/new', 'Pre-Register'],
    ['/profile', 'My Profile'],
  ],
};

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="nav-brand">Visitor Pass</div>
      <div className="nav-links">
        {links[user.role].map(function (item) {
          return (
            <NavLink key={item[0]} to={item[0]} end className={({ isActive }) => (isActive ? 'active' : '')}>
              {item[1]}
            </NavLink>
          );
        })}
      </div>
      <div className="nav-user">
        <span>
          {user.name} ({user.role})
        </span>
        <button className="btn btn-small btn-light" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
