import { useEffect, useState } from 'react';
import { fetchData } from '../services/api';

export default function PengelolaPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData('/pengelola')
      .then((res) => {
        const list = Array.isArray(res) ? res : (res.value || res.data || []);
        setItems(list);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container"><p>Memuat data pengelola...</p></div>;
  if (error) return <div className="container"><p style={{ color: '#dc2626' }}>Gagal memuat data: {error}</p></div>;

  return (
    <div className="container">
      <h2 style={{ margin: 0 }}>Daftar Pengelola</h2>
      <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '14px' }}>
        Total {items.length} pengelola terdaftar
      </p>

      {items.length === 0 ? (
        <div className="card" style={{ marginTop: '20px', textAlign: 'center', color: '#64748b' }}>
          Belum ada data pengelola.
        </div>
      ) : (
        <div className="grid">
          {items.map((item) => {
            const name = item.nama || 'Pengelola';
            const initials = name.slice(0, 2).toUpperCase();
            return (
              <div key={item._id || item.id} className="card" style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: '#d1fae5',
                    color: '#065f46',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '16px',
                    flexShrink: 0,
                  }}
                >
                  {initials}
                </div>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: '0 0 4px', fontSize: '16px', color: '#0f172a' }}>{name}</h3>
                  {item.kode && (
                    <span className="badge" style={{ background: '#d1fae5', color: '#065f46' }}>
                      {item.kode}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
