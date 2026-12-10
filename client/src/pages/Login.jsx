import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getError } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, res.data.user);
    } catch (err) {
      setError(getError(err));
    }
    setLoading(false);
  }

  return (
    <div className="card form-box">
      <h2>Visitor Pass System - Login</h2>

      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <br />
        <br />
        <button className="btn" type="submit" disabled={loading} style={{ width: '100%' }}>
          {loading ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p className="link-text">
        New visitor? <Link to="/register">Create an account</Link>
      </p>

      <div className="demo-box">
        <b>Demo accounts</b> (password: password123)
        <br />
        admin@demo.com, security@demo.com
        <br />
        priya@demo.com (employee), visitor@demo.com
      </div>
    </div>
  );
}

export default Login;
