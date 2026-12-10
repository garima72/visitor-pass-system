import { useEffect, useState } from 'react';
import api, { getError, downloadFile } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

// Visitor report - search, filter by date/status and export to CSV
function Reports() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', status: '', from: '', to: '' });

  async function loadData() {
    try {
      const res = await api.get('/dashboard/report', { params: filters });
      setRows(res.data);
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
      await downloadFile('/dashboard/report', { ...filters, format: 'csv' }, 'visitor-report.csv');
    } catch (err) {
      setError('Could not export the report');
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Visitor Report</h1>
        <button className="btn btn-green" onClick={exportCSV}>Export CSV</button>
      </div>
      {error && <div className="error">{error}</div>}

      <div className="card">
        <form className="filters" onSubmit={handleSubmit}>
          <div>
            <label>Search</label>
            <input name="search" value={filters.search} onChange={handleChange} placeholder="Name, company, host..." />
          </div>
          <div>
            <label>Status</label>
            <select name="status" value={filters.status} onChange={handleChange}>
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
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

        <p className="muted">Total records: {rows.length}</p>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Visitor</th>
                <th>Company</th>
                <th>Host</th>
                <th>Purpose</th>
                <th>Date</th>
                <th>Status</th>
                <th>Pass Code</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan="7" className="muted">No records found.</td>
                </tr>
              )}
              {rows.map((a) => (
                <tr key={a._id}>
                  <td>{a.visitor ? a.visitor.name : '-'}</td>
                  <td>{a.visitor ? a.visitor.company : ''}</td>
                  <td>{a.host ? a.host.name : '-'}</td>
                  <td>{a.purpose}</td>
                  <td>{a.date.slice(0, 10)} {a.timeSlot}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td>{a.pass ? a.pass.passCode : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Reports;
