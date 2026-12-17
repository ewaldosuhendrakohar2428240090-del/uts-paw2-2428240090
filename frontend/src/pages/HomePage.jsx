import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchData } from '../services/api';

export default function HomePage() {
  const [stats, setStats] = useState({ destinasi: 0, pengelola: 0 });

  useEffect(() => {
    Promise.all([
      fetchData('/destinasi').catch(() => []),
      fetchData('/pengelola').catch(() => []),
    ]).then(([dest, peng]) => {
      const dList = Array.isArray(dest) ? dest : (dest.value || dest.data || []);
      const pList = Array.isArray(peng) ? peng : (peng.value || peng.data || []);
      setStats({ destinasi: dList.length, pengelola: pList.length });
    });
  }, []);

  return (
    <div className="container">
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
          color: '#ffffff',
          padding: '32px',
          marginBottom: '24px',
        }}
      >
        <span className="badge" style={{ background: '#38bdf8', color: '#0f172a', marginBottom: '12px' }}>
          RESTful API + MongoDB
        </span>
        <h1 style={{ margin: '0 0 10px', fontSize: '28px' }}>
          Sistem Informasi Pariwisata Daerah
        </h1>
        <p style={{ margin: '0 0 22px', color: '#cbd5e1', maxWidth: '640px', lineHeight: 1.6 }}>
          Kelola dan pantau data destinasi wisata serta pengelola secara langsung dari database MongoDB melalui API Express.js.
        </p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link
            to="/destinasi"
            style={{
              padding: '10px 18px',
              background: '#38bdf8',
              color: '#0f172a',
              fontWeight: 600,
              borderRadius: '10px',
              textDecoration: 'none',
            }}
          >
            Jelajahi Destinasi →
          </Link>
          <Link
            to="/pengelola"
            style={{
              padding: '10px 18px',
              background: 'rgba(255,255,255,0.12)',
              color: '#ffffff',
              fontWeight: 600,
              borderRadius: '10px',
              textDecoration: 'none',
            }}
          >
            Lihat Pengelola
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <div className="card">
          <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>TOTAL DESTINASI</div>
          <div style={{ fontSize: '34px', fontWeight: 700, color: '#0284c7', margin: '6px 0' }}>
            {stats.destinasi}
          </div>
          <div style={{ fontSize: '13px', color: '#475569' }}>Data wisata terdaftar di MongoDB</div>
        </div>
        <div className="card">
          <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>TOTAL PENGELOLA</div>
          <div style={{ fontSize: '34px', fontWeight: 700, color: '#059669', margin: '6px 0' }}>
            {stats.pengelola}
          </div>
          <div style={{ fontSize: '13px', color: '#475569' }}>Akun pengelola aktif di MongoDB</div>
        </div>
      </div>
    </div>
  );
}
