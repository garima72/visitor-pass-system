import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

// Visitors can create their own account here
function Register() {
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }

    try {
      const res = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      login(res.data.token, res.data.user);
    } catch (err) {
      setError(getError(err));
    }
  }

  return (
    <div className="card form-box">
      <h2>Visitor Registration</h2>
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label>Full Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <label>Email</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} required />

        <label>Phone (for SMS)</label>
        <input name="phone" value={form.phone} onChange={handleChange} placeholder="+919876543210" />

        <label>Password (min 6 characters)</label>
        <input type="password" name="password" value={form.password} onChange={handleChange} required />

        <label>Confirm Password</label>
        <input type="password" name="confirm" value={form.confirm} onChange={handleChange} required />

        <br />
        <br />
        <button className="btn" type="submit" style={{ width: '100%' }}>
          Register
        </button>
      </form>

      <p className="link-text">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

export default Register;
