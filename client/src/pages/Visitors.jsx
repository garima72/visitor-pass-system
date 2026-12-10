import { useEffect, useState } from 'react';
import api, { getError } from '../api.js';

// List of all registered visitors (security / admin)
function Visitors() {
  const [visitors, setVisitors] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    try {
      const res = await api.get('/visitors', { params: { search } });
      setVisitors(res.data);
    } catch (err) {
      setError(getError(err));
    }
  }

  useEffect(function () {
    loadData();
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    loadData();
  }

  return (
    <div>
      <h1>Visitors</h1>
      {error && <div className="error">{error}</div>}

      <div className="card">
        <form className="filters" onSubmit={handleSearch}>
          <div>
            <label>Search</label>
            <input placeholder="Name, email, phone, company" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div style={{ flex: 0 }}>
            <button className="btn" type="submit">Search</button>
          </div>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Company</th>
                <th>ID</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {visitors.length === 0 && (
                <tr>
                  <td colSpan="7" className="muted">No visitors found.</td>
                </tr>
              )}
              {visitors.map((v) => (
                <tr key={v._id}>
                  <td>{v.photo ? <img className="avatar" src={'/uploads/' + v.photo} alt="" /> : <div className="avatar"></div>}</td>
                  <td>{v.name}</td>
                  <td>{v.email}</td>
                  <td>{v.phone}</td>
                  <td>{v.company}</td>
                  <td>{v.idType} {v.idNumber}</td>
                  <td>{new Date(v.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Visitors;
