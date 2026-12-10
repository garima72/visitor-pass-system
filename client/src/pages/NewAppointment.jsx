import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getError } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

// One form for 3 cases:
//  visitor  -> pre-registration (needs host approval)
//  employee -> invite a visitor
//  security/admin -> walk-in visitor (pass is issued directly)
function NewAppointment() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [hosts, setHosts] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    idType: '',
    idNumber: '',
    hostId: '',
    purpose: '',
    date: new Date().toISOString().slice(0, 10),
    timeSlot: '',
  });

  const isVisitor = user.role === 'visitor';
  const isEmployee = user.role === 'employee';

  useEffect(function () {
    api
      .get('/users/hosts')
      .then((res) => setHosts(res.data))
      .catch((err) => setError(getError(err)));
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    // FormData is needed because we are sending a photo file
    const data = new FormData();
    Object.keys(form).forEach(function (key) {
      data.append(key, form[key]);
    });
    if (photo) data.append('photo', photo);

    try {
      await api.post('/appointments', data);
      alert(isVisitor ? 'Request sent! The host will approve it soon.' : 'Saved successfully!');
      navigate('/appointments');
    } catch (err) {
      setError(getError(err));
    }
    setLoading(false);
  }

  let title = 'Walk-in Visitor Registration';
  if (isVisitor) title = 'Pre-Register Your Visit';
  if (isEmployee) title = 'Invite a Visitor';

  return (
    <div className="card form-wide" style={{ margin: '0 auto' }}>
      <h2>{title}</h2>
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        {/* visitor details are only needed for staff, a visitor already has a profile */}
        {!isVisitor && (
          <>
            <h3>Visitor Details</h3>
            <div className="row">
              <div>
                <label>Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required />
              </div>
              <div>
                <label>Email *</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} required />
              </div>
            </div>
            <div className="row">
              <div>
                <label>Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="+919876543210" />
              </div>
              <div>
                <label>Company</label>
                <input name="company" value={form.company} onChange={handleChange} />
              </div>
            </div>
            {!isEmployee && (
              <div className="row">
                <div>
                  <label>ID Type</label>
                  <select name="idType" value={form.idType} onChange={handleChange}>
                    <option value="">Select</option>
                    <option>Aadhaar</option>
                    <option>Driving License</option>
                    <option>Voter ID</option>
                    <option>Passport</option>
                  </select>
                </div>
                <div>
                  <label>ID Number</label>
                  <input name="idNumber" value={form.idNumber} onChange={handleChange} />
                </div>
              </div>
            )}
          </>
        )}

        <label>Visitor Photo {isVisitor ? '' : '(optional)'}</label>
        <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} />

        <h3>Visit Details</h3>
        {!isEmployee && (
          <>
            <label>Whom to meet (Host) *</label>
            <select name="hostId" value={form.hostId} onChange={handleChange} required>
              <option value="">-- select host --</option>
              {hosts.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name} {h.department ? '(' + h.department + ')' : ''}
                </option>
              ))}
            </select>
          </>
        )}

        <label>Purpose of visit *</label>
        <input name="purpose" value={form.purpose} onChange={handleChange} required />

        <div className="row">
          <div>
            <label>Date *</label>
            <input type="date" name="date" value={form.date} onChange={handleChange} required />
          </div>
          <div>
            <label>Time</label>
            <input type="time" name="timeSlot" value={form.timeSlot} onChange={handleChange} />
          </div>
        </div>

        <br />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Saving...' : isVisitor ? 'Send Request' : isEmployee ? 'Send Invite' : 'Register & Issue Pass'}
        </button>
      </form>
    </div>
  );
}

export default NewAppointment;
