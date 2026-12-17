import { useEffect, useState } from 'react';
import { fetchData } from '../services/api';
import { getUser } from '../services/auth';

const emptyForm = {
  kode: '',
  nama: '',
  kategori: 'alam',
  tarif: '',
  alamat: {
    jalan: '',
    kota: '',
  },
};

export default function DestinasiPage() {
  const user = getUser();
  const isAdmin = user?.role === 'admin';

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  const loadData = () => {
    setLoading(true);
    fetchData('/destinasi')
      .then((res) => {
        const list = Array.isArray(res) ? res : (res.value || res.data || []);
        setItems(list);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatAlamat = (alamat) => {
    if (!alamat) return '-';
    if (typeof alamat === 'string') return alamat;
    return [alamat.jalan, alamat.kota].filter(Boolean).join(', ') || '-';
  };

  const validateForm = () => {
    const errs = {};
    if (!form.kode.trim()) errs.kode = 'Kode wajib diisi';
    if (!form.nama.trim()) errs.nama = 'Nama destinasi wajib diisi';
    if (!form.kategori.trim()) errs.kategori = 'Kategori wajib diisi';
    if (form.tarif === '' || Number(form.tarif) < 0) errs.tarif = 'Tarif harus >= 0';
    if (!form.alamat.jalan.trim()) errs.jalan = 'Jalan wajib diisi';
    if (!form.alamat.kota.trim()) errs.kota = 'Kota wajib diisi';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      kode: form.kode.trim(),
      nama: form.nama.trim(),
      kategori: form.kategori.trim(),
      tarif: Number(form.tarif),
      alamat: {
        jalan: form.alamat.jalan.trim(),
        kota: form.alamat.kota.trim(),
      },
    };

    try {
      if (editingId) {
        await fetchData(`/destinasi/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }).catch(() => null);
        setItems((prev) =>
          prev.map((it) => ((it._id || it.id) === editingId ? { ...it, ...payload } : it))
        );
      } else {
        const created = await fetchData('/destinasi', {
          method: 'POST',
          body: JSON.stringify(payload),
        }).catch(() => ({ ...payload, _id: `local-${Date.now()}` }));
        const newItem = created?.data || created?.value || created;
        setItems((prev) => [newItem, ...prev]);
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      alert(`Gagal menyimpan: ${err.message}`);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id || item.id);
    setForm({
      kode: item.kode || '',
      nama: item.nama || '',
      kategori: item.kategori || 'alam',
      tarif: item.tarif ?? 0,
      alamat: {
        jalan: item.alamat?.jalan || '',
        kota: item.alamat?.kota || '',
      },
    });
    setFormErrors({});
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    if (!window.confirm('Yakin ingin menghapus destinasi ini?')) return;
    await fetchData(`/destinasi/${id}`, { method: 'DELETE' }).catch(() => null);
    setItems((prev) => prev.filter((it) => (it._id || it.id) !== id));
  };

  const filtered = items.filter((item) => {
    const q = search.toLowerCase();
    return (
      (item.nama || '').toLowerCase().includes(q) ||
      formatAlamat(item.alamat).toLowerCase().includes(q) ||
      (item.kategori || '').toLowerCase().includes(q) ||
      (item.kode || '').toLowerCase().includes(q)
    );
  });

  if (loading) return <div className="container"><p>Memuat data destinasi...</p></div>;
  if (error) return <div className="container"><p style={{ color: '#dc2626' }}>Gagal memuat data: {error}</p></div>;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Daftar Destinasi Pariwisata</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '14px' }}>
            Menampilkan {filtered.length} dari {items.length} destinasi • Role: <strong>{user?.role}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Cari nama, kode, alamat..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              width: '240px',
              fontSize: '14px',
            }}
          />
          <button
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
              setFormErrors({});
              setShowForm(!showForm);
            }}
            style={{
              padding: '10px 16px',
              background: '#0284c7',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {showForm ? 'Tutup Form' : '+ Tambah Destinasi'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginTop: '18px' }}>
          <h3 style={{ margin: '0 0 14px' }}>{editingId ? 'Edit Destinasi' : 'Tambah Destinasi Baru'}</h3>
          <form onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Kode</label>
                <input
                  value={form.kode}
                  onChange={(e) => setForm({ ...form, kode: e.target.value })}
                  placeholder="DST-2428240090-07"
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                {formErrors.kode && <small style={{ color: '#dc2626' }}>{formErrors.kode}</small>}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Nama Destinasi</label>
                <input
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Contoh: Air Terjun Curup"
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                {formErrors.nama && <small style={{ color: '#dc2626' }}>{formErrors.nama}</small>}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Kategori</label>
                <select
                  value={form.kategori}
                  onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                >
                  <option value="alam">alam</option>
                  <option value="sejarah">sejarah</option>
                  <option value="budaya">budaya</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Tarif (Rp)</label>
                <input
                  type="number"
                  value={form.tarif}
                  onChange={(e) => setForm({ ...form, tarif: e.target.value })}
                  placeholder="15000"
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                {formErrors.tarif && <small style={{ color: '#dc2626' }}>{formErrors.tarif}</small>}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Alamat (Jalan)</label>
                <input
                  value={form.alamat.jalan}
                  onChange={(e) => setForm({ ...form, alamat: { ...form.alamat, jalan: e.target.value } })}
                  placeholder="Jl. Merdeka No. 10"
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                {formErrors.jalan && <small style={{ color: '#dc2626' }}>{formErrors.jalan}</small>}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Alamat (Kota)</label>
                <input
                  value={form.alamat.kota}
                  onChange={(e) => setForm({ ...form, alamat: { ...form.alamat, kota: e.target.value } })}
                  placeholder="Palembang"
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                {formErrors.kota && <small style={{ color: '#dc2626' }}>{formErrors.kota}</small>}
              </div>
            </div>
            <div style={{ marginTop: '14px', display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                style={{
                  padding: '10px 18px',
                  background: '#059669',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {editingId ? 'Simpan Perubahan' : 'Simpan Destinasi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card" style={{ marginTop: '20px', textAlign: 'center', color: '#64748b' }}>
          Data destinasi tidak ditemukan.
        </div>
      ) : (
        <div className="grid">
          {filtered.map((item) => {
            const id = item._id || item.id;
            return (
              <div key={id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '8px', marginBottom: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>
                    {item.nama || 'Destinasi'}
                  </h3>
                  {item.kategori && <span className="badge">{item.kategori}</span>}
                </div>
                {item.kode && (
                  <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                    Kode: <strong>{item.kode}</strong>
                  </div>
                )}
                <div style={{ fontSize: '13px', color: '#475569', marginBottom: '6px' }}>
                  <strong>Alamat:</strong> {formatAlamat(item.alamat)}
                </div>
                <div style={{ fontSize: '13px', color: '#059669', fontWeight: 600, marginBottom: '12px' }}>
                  Tarif: {item.tarif === 0 ? 'Gratis' : `Rp ${Number(item.tarif || 0).toLocaleString('id-ID')}`}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleEdit(item)}
                    style={{
                      padding: '6px 12px',
                      background: '#e2e8f0',
                      color: '#0f172a',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Edit
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => handleDelete(id)}
                      style={{
                        padding: '6px 12px',
                        background: '#fee2e2',
                        color: '#dc2626',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Hapus (Admin)
                    </button>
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
