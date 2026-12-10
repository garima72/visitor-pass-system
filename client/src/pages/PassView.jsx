import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { getError, downloadFile } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../AuthContext.jsx';

// Shows the digital pass with QR code and a button for the PDF badge
function PassView() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pass, setPass] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  function loadPass() {
    api
      .get('/passes/' + id)
      .then((res) => setPass(res.data))
      .catch((err) => setError(getError(err)));
  }

  useEffect(loadPass, [id]);

  async function openPDF() {
    try {
      await downloadFile('/passes/' + id + '/pdf', {}, pass.passCode + '.pdf', true);
    } catch (err) {
      setError('Could not open the PDF');
    }
  }

  async function revoke() {
    if (!window.confirm('Cancel this pass?')) return;
    try {
      await api.put('/passes/' + id + '/revoke');
      setMessage('Pass cancelled');
      loadPass();
    } catch (err) {
      setError(getError(err));
    }
  }

  if (error && !pass) return <div className="error">{error}</div>;
  if (!pass) return <p>Loading pass...</p>;

  const canRevoke = (user.role === 'admin' || user.role === 'security') && pass.status !== 'used' && pass.status !== 'revoked';

  return (
    <div>
      <button className="btn btn-small btn-gray" onClick={() => navigate(-1)}>&larr; Back</button>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      <div className="pass-card">
        <div className="pass-head">VISITOR PASS</div>
        <div className="pass-body">
          {pass.visitor.photo && <img className="avatar-big" src={'/uploads/' + pass.visitor.photo} alt="visitor" />}
          <h2 style={{ margin: '8px 0 0' }}>{pass.visitor.name}</h2>
          <p className="muted" style={{ margin: 0 }}>{pass.visitor.company}</p>

          <p>
            Meeting: <b>{pass.appointment.host.name}</b>
            <br />
            Date: <b>{pass.validDate.slice(0, 10)}</b> {pass.appointment.timeSlot}
          </p>

          <img className="qr" src={pass.qr} alt="QR code" />
          <div className="pass-code">{pass.passCode}</div>
          <StatusBadge status={pass.status} />
        </div>
      </div>

      <p style={{ textAlign: 'center' }} className="actions">
        <button className="btn" onClick={openPDF}>Open PDF Badge</button>
        {canRevoke && <button className="btn btn-red" onClick={revoke}>Cancel Pass</button>}
      </p>
    </div>
  );
}

export default PassView;
