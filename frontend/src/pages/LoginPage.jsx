import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { saveAuth } from '../services/auth';

export default function LoginPage({ onAuthChange }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email wajib diisi';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Format email tidak valid';
    if (!form.password) errs.password = 'Password wajib diisi';
    else if (form.password.length < 6) errs.password = 'Password minimal 6 karakter';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const fakeJwt = `jwt-${btoa(form.email)}-${Date.now()}`;
    const isAdminAccount = form.email.trim().toLowerCase() === 'admin@pariwisata.id';
    const user = {
      nama: isAdminAccount ? 'Administrator' : form.email.split('@')[0],
      email: form.email.trim(),
      role: isAdminAccount ? 'admin' : 'pelanggan',
    };
    saveAuth(fakeJwt, user);
    onAuthChange?.();
    navigate('/destinasi');
  };

  return (
    <div className="container" style={{ maxWidth: '460px' }}>
      <div className="card">
        <h2 style={{ margin: '0 0 6px' }}>Login</h2>
        <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: '14px' }}>
          Masuk untuk mengakses halaman Destinasi & Pengelola.
        </p>
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="admin@pariwisata.id"
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            {errors.email && <small style={{ color: '#dc2626' }}>{errors.email}</small>}
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimal 6 karakter"
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            {errors.password && <small style={{ color: '#dc2626' }}>{errors.password}</small>}
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            <button
              type="button"
              onClick={() => setForm({ email: 'admin@pariwisata.id', password: 'admin123' })}
              style={{
                flex: 1,
                padding: '8px',
                background: '#e0f2fe',
                color: '#0369a1',
                border: 'none',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Pakai Akun Admin
            </button>
            <button
              type="button"
              onClick={() => setForm({ email: 'user@pariwisata.id', password: 'user123' })}
              style={{
                flex: 1,
                padding: '8px',
                background: '#d1fae5',
                color: '#065f46',
                border: 'none',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Pakai Akun Pelanggan
            </button>
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '11px',
              background: '#0f172a',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Masuk
          </button>
        </form>
        <p style={{ marginTop: '16px', fontSize: '13px', textAlign: 'center', color: '#64748b' }}>
          Belum punya akun? <Link to="/register">Daftar di sini</Link>
        </p>
      </div>
    </div>
  );
}
