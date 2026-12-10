import { useEffect, useState } from 'react';
import api, { getError, downloadFile } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

// All check-in / check-out records
function CheckLogs() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', type: '', from: '', to: '' });

  async function loadData() {
    try {
      const res = await api.get('/checks', { params: filters });
      setLogs(res.data);
    } catch (err) {
      setError(getError(err));
    }
  }

  useEffect(function () {
    loadData();
  }, []);

  function handleChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    loadData();
  }

  async function exportCSV() {
    try {
      await downloadFile('/checks', { ...filters, format: 'csv' }, 'check-logs.csv');
    } catch (err) {
      setError('Could not export the logs');
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Check-In / Check-Out Logs</h1>
        <button className="btn btn-green" onClick={exportCSV}>Export CSV</button>
      </div>
      {error && <div className="error">{error}</div>}

      <div className="card">
        <form className="filters" onSubmit={handleSubmit}>
          <div>
            <label>Search</label>
            <input name="search" value={filters.search} onChange={handleChange} placeholder="Visitor, host, pass code" />
          </div>
          <div>
            <label>Action</label>
            <select name="type" value={filters.type} onChange={handleChange}>
              <option value="">All</option>
              <option value="in">Check-in</option>
              <option value="out">Check-out</option>
            </select>
          </div>
          <div>
            <label>From</label>
            <input type="date" name="from" value={filters.from} onChange={handleChange} />
          </div>
          <div>
            <label>To</label>
            <input type="date" name="to" value={filters.to} onChange={handleChange} />
          </div>
          <div style={{ flex: 0 }}>
            <button className="btn" type="submit">Filter</button>
          </div>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Visitor</th>
                <th>Host</th>
                <th>Pass</th>
                <th>Action</th>
                <th>Time</th>
                <th>Scanned By</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 && (
                <tr>
                  <td colSpan="6" className="muted">No logs found.</td>
                </tr>
              )}
              {logs.map((l) => (
                <tr key={l._id}>
                  <td>{l.visitor ? l.visitor.name : '-'}</td>
                  <td>{l.host ? l.host.name : '-'}</td>
                  <td>{l.pass ? l.pass.passCode : '-'}</td>
                  <td><StatusBadge status={l.type} /></td>
                  <td>{new Date(l.createdAt).toLocaleString()}</td>
                  <td>{l.scannedBy ? l.scannedBy.name : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default CheckLogs;
