import { useEffect, useState } from 'react';
import { representativeApi } from '../../api/index.js';
import AdminNav from '../../components/AdminNav.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import LocationPicker from '../../components/admin/LocationPicker.jsx';
import Modal from '../../components/Modal.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import Spinner from '../../components/Spinner.jsx';
import ErrorMessage from '../../components/ErrorMessage.jsx';
import { PlusIcon } from '../../components/icons.jsx';
import { levelLabel, locationLabel, LEVEL_BADGE } from '../../utils/format.js';

const EMPTY = {
  name: '', position: '', level: 'country', party: 'Independent', constituency: '',
  country: '', state: '', district: '', localBody: '',
  photoUrl: '', email: '', phone: '', bio: '', isActive: true,
};

const ManageRepresentatives = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    setError('');
    representativeApi
      .list({ limit: 100 })
      .then((res) => setRows(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      ...EMPTY,
      ...row,
      country: row.country?._id || '',
      state: row.state?._id || '',
      district: row.district?._id || '',
      localBody: row.localBody?._id || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  // Only send the location ids relevant to the chosen level.
  const buildPayload = () => {
    const loc = {};
    const lvl = form.level;
    if (['country', 'state', 'district', 'localBody'].includes(lvl)) loc.country = form.country || null;
    if (['state', 'district', 'localBody'].includes(lvl)) loc.state = form.state || null;
    if (['district', 'localBody'].includes(lvl)) loc.district = form.district || null;
    if (lvl === 'localBody') loc.localBody = form.localBody || null;
    return {
      name: form.name,
      position: form.position,
      level: form.level,
      party: form.party,
      constituency: form.constituency,
      photoUrl: form.photoUrl,
      email: form.email,
      phone: form.phone,
      bio: form.bio,
      isActive: form.isActive,
      ...loc,
    };
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.position.trim()) {
      setFormError('Name and position are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = buildPayload();
      if (editing) await representativeApi.update(editing._id, payload);
      else await representativeApi.create(payload);
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await representativeApi.remove(toDelete._id);
      setToDelete(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'name', header: 'Name', render: (r) => <span className="font-medium text-slate-800">{r.name}</span> },
    { key: 'position', header: 'Position' },
    {
      key: 'level',
      header: 'Level',
      render: (r) => <span className={`badge ${LEVEL_BADGE[r.level]}`}>{levelLabel(r.level)}</span>,
    },
    { key: 'party', header: 'Party' },
    { key: 'location', header: 'Location', render: (r) => <span className="text-xs text-slate-500">{locationLabel(r) || '—'}</span> },
  ];

  return (
    <div>
      <AdminNav />

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Representatives</h2>
        <button className="btn-primary" onClick={openCreate}>
          <PlusIcon width={16} height={16} /> Add new
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          onEdit={openEdit}
          onDelete={setToDelete}
          emptyTitle="No representatives yet"
        />
      )}

      {/* Create / edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit representative' : 'Add representative'}
        size="lg"
      >
        <form onSubmit={submit} className="space-y-4">
          {formError && <ErrorMessage message={formError} />}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Name *</label>
              <input className="input" value={form.name} onChange={(e) => setField('name', e.target.value)} required />
            </div>
            <div>
              <label className="label">Position *</label>
              <input className="input" value={form.position} onChange={(e) => setField('position', e.target.value)} placeholder="e.g. Chief Minister" required />
            </div>
            <div>
              <label className="label">Level *</label>
              <select
                className="input"
                value={form.level}
                onChange={(e) => setField('level', e.target.value)}
              >
                <option value="country">Country</option>
                <option value="state">State</option>
                <option value="district">District</option>
                <option value="localBody">Local Body</option>
              </select>
            </div>
            <div>
              <label className="label">Party</label>
              <input className="input" value={form.party} onChange={(e) => setField('party', e.target.value)} />
            </div>
            <div>
              <label className="label">Constituency</label>
              <input className="input" value={form.constituency} onChange={(e) => setField('constituency', e.target.value)} />
            </div>
            <div>
              <label className="label">Photo URL</label>
              <input className="input" value={form.photoUrl} onChange={(e) => setField('photoUrl', e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
            </div>
          </div>

          <div>
            <p className="label">Location</p>
            <LocationPicker
              level={form.level}
              value={{ country: form.country, state: form.state, district: form.district, localBody: form.localBody }}
              onChange={(loc) => setForm((f) => ({ ...f, ...loc }))}
            />
          </div>

          <div>
            <label className="label">Bio</label>
            <textarea className="input" rows={3} value={form.bio} onChange={(e) => setField('bio', e.target.value)} />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setField('isActive', e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
            Currently in office
          </label>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save changes' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete representative"
        message={`Delete "${toDelete?.name}"? This cannot be undone.`}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
        loading={deleting}
      />
    </div>
  );
};

export default ManageRepresentatives;
