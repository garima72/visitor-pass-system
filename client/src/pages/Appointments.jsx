import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

function Appointments() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadData() {
    try {
      const res = await api.get('/appointments', { params: { search, status } });
      setList(res.data);
    } catch (err) {
      setError(getError(err));
    }
  }

  // reload whenever filter changes
  useEffect(
    function () {
      loadData();
    },
    [status]
  );

  function handleSearch(e) {
    e.preventDefault();
    loadData();
  }

  async function changeStatus(id, newStatus) {
    setError('');
    setMessage('');
    try {
      await api.put('/appointments/' + id + '/status', { status: newStatus });
      setMessage('Appointment ' + newStatus);
      loadData();
    } catch (err) {
      setError(getError(err));
    }
  }

  async function issuePass(id) {
    setError('');
    setMessage('');
    try {
      await api.post('/passes', { appointmentId: id });
      setMessage('Pass issued and visitor notified');
      loadData();
    } catch (err) {
      setError(getError(err));
    }
  }

  const isStaff = user.role === 'admin' || user.role === 'security';

  return (
    <div>
      <div className="page-header">
        <h1>{user.role === 'visitor' ? 'My Appointments' : user.role === 'employee' ? 'My Visitors' : 'Appointments'}</h1>
        <Link className="btn" to="/appointments/new">
          {user.role === 'visitor' ? '+ Pre-Register' : user.role === 'employee' ? '+ Invite Visitor' : '+ Walk-in Visitor'}
        </Link>
      </div>

      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      <div className="card">
        <form className="filters" onSubmit={handleSearch}>
          <div>
            <label>Search</label>
            <input placeholder="Visitor, company, host, purpose" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div>
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div style={{ flex: 0 }}>
            <button className="btn" type="submit">Search</button>
          </div>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Visitor</th>
                <th>Host</th>
                <th>Purpose</th>
                <th>Date / Time</th>
                <th>Status</th>
                <th>Pass</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr>
                  <td colSpan="7" className="muted">No appointments found.</td>
                </tr>
              )}
              {list.map(function (a) {
                const isHost = a.host && a.host._id === user._id;
                const canDecide = (isHost || user.role === 'admin') && a.status === 'pending';

                return (
                  <tr key={a._id}>
                    <td>
                      <div className="cell-user">
                        {a.visitor && a.visitor.photo ? (
                          <img className="avatar" src={'/uploads/' + a.visitor.photo} alt="" />
                        ) : (
                          <div className="avatar"></div>
                        )}
                        <div>
                          {a.visitor ? a.visitor.name : '-'}
                          <div className="muted">{a.visitor ? a.visitor.company : ''}</div>
                        </div>
                      </div>
                    </td>
                    <td>{a.host ? a.host.name : '-'}</td>
                    <td>{a.purpose}</td>
                    <td>
                      {a.date.slice(0, 10)}
                      <div className="muted">{a.timeSlot}</div>
                    </td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>{a.pass ? <StatusBadge status={a.pass.status} /> : '-'}</td>
                    <td>
                      <div className="actions">
                        {canDecide && (
                          <>
                            <button className="btn btn-small btn-green" onClick={() => changeStatus(a._id, 'approved')}>Approve</button>
                            <button className="btn btn-small btn-red" onClick={() => changeStatus(a._id, 'rejected')}>Reject</button>
                          </>
                        )}
                        {isStaff && a.status === 'approved' && !a.pass && (
                          <button className="btn btn-small" onClick={() => issuePass(a._id)}>Issue Pass</button>
                        )}
                        {a.pass && (
                          <Link className="btn btn-small btn-gray" to={'/pass/' + a.pass._id}>View Pass</Link>
                        )}
                        {user.role === 'visitor' && (a.status === 'pending' || a.status === 'approved') && (
                          <button className="btn btn-small btn-red" onClick={() => changeStatus(a._id, 'cancelled')}>Cancel</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Appointments;
