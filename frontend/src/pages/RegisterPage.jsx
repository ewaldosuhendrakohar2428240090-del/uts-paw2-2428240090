import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { saveAuth } from '../services/auth';

export default function RegisterPage({ onAuthChange }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
    role: 'user',
    alamat: {
      jalan: '',
      kota: '',
    },
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.nama.trim()) errs.nama = 'Nama lengkap wajib diisi';
    if (!form.email.trim()) errs.email = 'Email wajib diisi';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Format email tidak valid';
    if (!form.password || form.password.length < 6) errs.password = 'Password minimal 6 karakter';
    if (!form.alamat.jalan.trim()) errs.jalan = 'Nama jalan wajib diisi';
    if (!form.alamat.kota.trim()) errs.kota = 'Kota wajib diisi';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const fakeJwt = `jwt-${btoa(form.email)}-${Date.now()}`;
    saveAuth(fakeJwt, {
      nama: form.nama.trim(),
      email: form.email.trim(),
      role: 'pelanggan',
      alamat: form.alamat,
    });
    onAuthChange?.();
    navigate('/destinasi');
  };

  return (
    <div className="container" style={{ maxWidth: '500px' }}>
      <div className="card">
        <h2 style={{ margin: '0 0 6px' }}>Register Akun</h2>
        <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: '14px' }}>
          Form registrasi dengan validasi sisi klien &amp; state bersarang (<code>alamat.kota</code>).
        </p>
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Nama Lengkap</label>
            <input
              type="text"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            {errors.nama && <small style={{ color: '#dc2626' }}>{errors.nama}</small>}
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            {errors.email && <small style={{ color: '#dc2626' }}>{errors.email}</small>}
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            {errors.password && <small style={{ color: '#dc2626' }}>{errors.password}</small>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Alamat (Jalan)</label>
              <input
                type="text"
                value={form.alamat.jalan}
                onChange={(e) => setForm({ ...form, alamat: { ...form.alamat, jalan: e.target.value } })}
                style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              {errors.jalan && <small style={{ color: '#dc2626' }}>{errors.jalan}</small>}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Alamat (Kota)</label>
              <input
                type="text"
                value={form.alamat.kota}
                onChange={(e) => setForm({ ...form, alamat: { ...form.alamat, kota: e.target.value } })}
                style={{ width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              {errors.kota && <small style={{ color: '#dc2626' }}>{errors.kota}</small>}
            </div>
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '11px',
              background: '#059669',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Daftar &amp; Masuk
          </button>
        </form>
        <p style={{ marginTop: '16px', fontSize: '13px', textAlign: 'center', color: '#64748b' }}>
          Sudah punya akun? <Link to="/login">Login di sini</Link>
        </p>
      </div>
    </div>
  );
}
