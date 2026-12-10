import { useEffect, useState } from 'react';
import api, { getError } from '../api.js';

// Visitor can update details and upload a photo
function Profile() {
  const [form, setForm] = useState({ name: '', phone: '', company: '', idType: '', idNumber: '' });
  const [photoUrl, setPhotoUrl] = useState('');
  const [newPhoto, setNewPhoto] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(function () {
    api
      .get('/visitors/me')
      .then(function (res) {
        const v = res.data;
        setForm({
          name: v.name || '',
          phone: v.phone || '',
          company: v.company || '',
          idType: v.idType || '',
          idNumber: v.idNumber || '',
        });
        setPhotoUrl(v.photo);
      })
      .catch((err) => setError(getError(err)));
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    const data = new FormData();
    Object.keys(form).forEach((key) => data.append(key, form[key]));
    if (newPhoto) data.append('photo', newPhoto);

    try {
      const res = await api.put('/visitors/me', data);
      setPhotoUrl(res.data.photo);
      setMessage('Profile saved');
    } catch (err) {
      setError(getError(err));
    }
  }

  return (
    <div className="card form-wide" style={{ margin: '0 auto' }}>
      <h2>My Profile</h2>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      {photoUrl ? <img className="avatar-big" src={'/uploads/' + photoUrl} alt="my photo" /> : <p className="muted">No photo uploaded yet.</p>}

      <form onSubmit={handleSubmit}>
        <label>Photo</label>
        <input type="file" accept="image/*" onChange={(e) => setNewPhoto(e.target.files[0])} />

        <label>Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <div className="row">
          <div>
            <label>Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} />
          </div>
          <div>
            <label>Company</label>
            <input name="company" value={form.company} onChange={handleChange} />
          </div>
        </div>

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

        <br />
        <button className="btn" type="submit">Save Profile</button>
      </form>
    </div>
  );
}

export default Profile;
