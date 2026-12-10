import { useEffect, useState } from 'react';
import api, { getError } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

// Admin page - add and remove staff
function Users() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'employee', phone: '', department: '',
  });

  async function loadData() {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      setError(getError(err));
    }
  }

  useEffect(function () {
    loadData();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/users', form);
      setMessage('User created');
      setForm({ name: '', email: '', password: '', role: 'employee', phone: '', department: '' });
      loadData();
    } catch (err) {
      setError(getError(err));
    }
  }

  async function deleteUser(id) {
    if (!window.confirm('Delete this user?')) return;
    setError('');
    try {
      await api.delete('/users/' + id);
      loadData();
    } catch (err) {
      setError(getError(err));
    }
  }

  return (
    <div>
      <h1>Manage Users</h1>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      <div className="card">
        <h3>Add Staff Member</h3>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div>
              <label>Name</label>
              <input name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </div>
          </div>
          <div className="row">
            <div>
              <label>Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} required />
            </div>
            <div>
              <label>Role</label>
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="employee">Employee / Host</option>
                <option value="security">Security / Front desk</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="row">
            <div>
              <label>Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} />
            </div>
            <div>
              <label>Department</label>
              <input name="department" value={form.department} onChange={handleChange} />
            </div>
          </div>
          <br />
          <button className="btn" type="submit">Add User</button>
        </form>
      </div>

      <div className="card">
        <h3>All Users ({users.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Department</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                  <td>{u.phone}</td>
                  <td>{u.department}</td>
                  <td>
                    {u._id !== user._id && (
                      <button className="btn btn-small btn-red" onClick={() => deleteUser(u._id)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Users;
