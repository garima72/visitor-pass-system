import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  // visitors do not have stats, they just see a welcome message
  useEffect(
    function () {
      if (user.role === 'visitor') return;

      api
        .get('/dashboard/stats')
        .then((res) => setStats(res.data))
        .catch((err) => setError(getError(err)));
    },
    [user.role]
  );

  if (user.role === 'visitor') {
    return (
      <div>
        <h1>Welcome, {user.name}</h1>
        <div className="card">
          <h3>What do you want to do?</h3>
          <p>
            <Link className="btn" to="/appointments/new">Pre-register a visit</Link>{' '}
            <Link className="btn btn-gray" to="/appointments">See my appointments and passes</Link>{' '}
            <Link className="btn btn-gray" to="/profile">Update my profile and photo</Link>
          </p>
          <p className="muted">
            After the host approves your request and the reception issues your pass, you can open the
            QR pass from "My Appointments" and show it at the gate.
          </p>
        </div>
      </div>
    );
  }

  if (error) return <div className="error">{error}</div>;
  if (!stats) return <p>Loading dashboard...</p>;

  // for the bar chart - the tallest bar is 100% height
  const maxCount = Math.max(1, ...stats.last7.map((d) => d.count));

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="stats">
        <div className="stat-box">
          <div className="number">{stats.todayAppointments}</div>
          <div className="label">Appointments Today</div>
        </div>
        <div className="stat-box">
          <div className="number">{stats.insideNow}</div>
          <div className="label">Visitors Inside Now</div>
        </div>
        <div className="stat-box">
          <div className="number">{stats.pending}</div>
          <div className="label">Pending Approvals</div>
        </div>
        <div className="stat-box">
          <div className="number">{stats.totalAppointments}</div>
          <div className="label">Total Appointments</div>
        </div>
        {stats.totalVisitors !== null && (
          <div className="stat-box">
            <div className="number">{stats.totalVisitors}</div>
            <div className="label">Registered Visitors</div>
          </div>
        )}
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Appointments - last 7 days</h3>
          <div className="chart">
            {stats.last7.map(function (d) {
              return (
                <div className="chart-col" key={d.date}>
                  <div>{d.count}</div>
                  <div className="chart-bar" style={{ height: (d.count / maxCount) * 100 + '%' }}></div>
                  <div className="muted">{d.date.slice(5)}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h3>Appointments by status</h3>
          {Object.keys(stats.byStatus).map(function (s) {
            return (
              <div className="status-line" key={s}>
                <span style={{ textTransform: 'capitalize' }}>{s}</span>
                <b>{stats.byStatus[s]}</b>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h3>Recent check-ins / check-outs</h3>
        {stats.recentLogs.length === 0 && <p className="muted">No activity yet.</p>}
        {stats.recentLogs.map(function (log) {
          return (
            <div className="status-line" key={log._id}>
              <span>
                {log.visitor ? log.visitor.name : 'Unknown'} {log.type === 'in' ? 'checked in' : 'checked out'}{' '}
                (host: {log.host ? log.host.name : '-'})
              </span>
              <span className="muted">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Dashboard;
