import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import { getAllCms, updateCms, seedCms, uploadCmsImage } from '../../utils/api';
import toast from 'react-hot-toast';

export default function CmsEditor() {
  const [grouped, setGrouped] = useState({});
  const [editing, setEditing] = useState(null); // { key, value }
  const [loading, setLoading] = useState(false);

  const load = () => {
    getAllCms().then(r => setGrouped(r.data.data || {})).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleSeed = async () => {
    await seedCms();
    toast.success('Default content seeded!');
    load();
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateCms(editing.key, { value: editing.value, type: editing.type, section: editing.section, label: editing.label });
      toast.success('Saved!');
      setEditing(null);
      load();
    } catch {
      toast.error('Save failed');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (key, section, label, file) => {
    const fd = new FormData();
    fd.append('image', file);
    fd.append('key', key);
    fd.append('section', section);
    fd.append('label', label);
    try {
      await uploadCmsImage(fd);
      toast.success('Image uploaded!');
      load();
    } catch {
      toast.error('Upload failed');
    }
  };

  return (
    <AdminLayout title="CMS — Website Content">
      <div style={styles.topRow}>
        <p style={{ color: '#888', margin: 0 }}>Edit all website content here. Changes go live instantly.</p>
        <button onClick={handleSeed} style={styles.seedBtn}>Seed Defaults</button>
      </div>

      {Object.entries(grouped).map(([section, items]) => (
        <div key={section} style={styles.section}>
          <h3 style={styles.sectionTitle}>{section.toUpperCase()}</h3>
          <div style={styles.itemsGrid}>
            {items.map(item => (
              <div key={item._id} style={styles.item}>
                <div style={styles.itemLabel}>{item.label || item.key}</div>
                <div style={styles.itemKey}>{item.key}</div>

                {item.type === 'image' ? (
                  <div>
                    {item.value && <img src={item.value} alt="" style={styles.preview} />}
                    <input type="file" accept="image/*" onChange={e => handleImageUpload(item.key, item.section, item.label, e.target.files[0])} style={styles.fileInput} />
                  </div>
                ) : item.type === 'richtext' ? (
                  <div>
                    <div style={{ ...styles.valuePreview, fontSize: 12 }} dangerouslySetInnerHTML={{ __html: String(item.value).substring(0, 100) + '...' }} />
                    <button onClick={() => setEditing(item)} style={styles.editBtn}>Edit Rich Text</button>
                  </div>
                ) : (
                  <div>
                    <div style={styles.valuePreview}>{String(item.value).substring(0, 80)}</div>
                    <button onClick={() => setEditing(item)} style={styles.editBtn}>Edit</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Edit Modal */}
      {editing && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>{editing.label}</h3>
            <div style={styles.itemKey}>{editing.key}</div>
            {editing.type === 'richtext' ? (
              <textarea
                value={editing.value || ''}
                onChange={e => setEditing({ ...editing, value: e.target.value })}
                style={{ ...styles.input, height: 240, fontFamily: 'monospace', fontSize: 13 }}
              />
            ) : (
              <input
                value={editing.value || ''}
                onChange={e => setEditing({ ...editing, value: e.target.value })}
                style={styles.input}
              />
            )}
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              <button onClick={handleSave} disabled={loading} style={styles.saveBtn}>{loading ? 'Saving...' : 'Save'}</button>
              <button onClick={() => setEditing(null)} style={styles.cancelBtn}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

const styles = {
  topRow:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  seedBtn:     { background: '#1a1200', border: '1px solid #FFD700', color: '#FFD700', borderRadius: 8, padding: '8px 18px', cursor: 'pointer', fontSize: 13 },
  section:     { marginBottom: 40 },
  sectionTitle:{ color: '#FFD700', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', marginBottom: 16 },
  itemsGrid:   { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 },
  item:        { background: '#111', border: '1px solid #1a1a1a', borderRadius: 12, padding: 18 },
  itemLabel:   { color: '#ccc', fontWeight: 600, fontSize: 14, marginBottom: 4 },
  itemKey:     { color: '#444', fontSize: 11, fontFamily: 'monospace', marginBottom: 10 },
  valuePreview:{ color: '#666', fontSize: 13, marginBottom: 10, lineHeight: 1.5, wordBreak: 'break-all' },
  editBtn:     { background: 'none', border: '1px solid #333', color: '#aaa', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12 },
  preview:     { width: '100%', borderRadius: 8, marginBottom: 10, maxHeight: 120, objectFit: 'cover' },
  fileInput:   { color: '#888', fontSize: 12 },
  overlay:     { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 },
  modal:       { background: '#111', border: '1px solid #333', borderRadius: 16, padding: 32, width: 600, maxWidth: '90vw' },
  input:       { width: '100%', background: '#1a1a1a', border: '1px solid #333', borderRadius: 10, padding: '12px 16px', color: '#fff', fontSize: 15, boxSizing: 'border-box' },
  saveBtn:     { background: '#FFD700', color: '#000', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 700, cursor: 'pointer' },
  cancelBtn:   { background: 'none', border: '1px solid #333', color: '#888', borderRadius: 8, padding: '10px 24px', cursor: 'pointer' },
};
