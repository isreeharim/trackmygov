import { useEffect, useState } from 'react';
import { departmentApi } from '../../api/index.js';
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
  name: '', category: 'General', level: 'country',
  country: '', state: '', district: '', localBody: '',
  head: '', description: '', email: '', phone: '', website: '', address: '',
};

const ManageDepartments = () => {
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
    departmentApi
      .list()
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

  const buildPayload = () => {
    const loc = {};
    const lvl = form.level;
    if (['country', 'state', 'district', 'localBody'].includes(lvl)) loc.country = form.country || null;
    if (['state', 'district', 'localBody'].includes(lvl)) loc.state = form.state || null;
    if (['district', 'localBody'].includes(lvl)) loc.district = form.district || null;
    if (lvl === 'localBody') loc.localBody = form.localBody || null;
    return {
      name: form.name,
      category: form.category,
      level: form.level,
      head: form.head,
      description: form.description,
      email: form.email,
      phone: form.phone,
      website: form.website,
      address: form.address,
      ...loc,
    };
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim()) {
      setFormError('Department name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = buildPayload();
      if (editing) await departmentApi.update(editing._id, payload);
      else await departmentApi.create(payload);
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
      await departmentApi.remove(toDelete._id);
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
    { key: 'category', header: 'Category' },
    {
      key: 'level',
      header: 'Level',
      render: (r) => <span className={`badge ${LEVEL_BADGE[r.level]}`}>{levelLabel(r.level)}</span>,
    },
    { key: 'head', header: 'Head', render: (r) => r.head || '—' },
    { key: 'location', header: 'Location', render: (r) => <span className="text-xs text-slate-500">{locationLabel(r) || '—'}</span> },
  ];

  return (
    <div>
      <AdminNav />

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Departments</h2>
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
          emptyTitle="No departments yet"
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit department' : 'Add department'}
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
              <label className="label">Category</label>
              <input className="input" value={form.category} onChange={(e) => setField('category', e.target.value)} placeholder="e.g. Health" />
            </div>
            <div>
              <label className="label">Level *</label>
              <select className="input" value={form.level} onChange={(e) => setField('level', e.target.value)}>
                <option value="country">Country</option>
                <option value="state">State</option>
                <option value="district">District</option>
                <option value="localBody">Local Body</option>
              </select>
            </div>
            <div>
              <label className="label">Head</label>
              <input className="input" value={form.head} onChange={(e) => setField('head', e.target.value)} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
            </div>
            <div>
              <label className="label">Website</label>
              <input className="input" value={form.website} onChange={(e) => setField('website', e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <label className="label">Address</label>
              <input className="input" value={form.address} onChange={(e) => setField('address', e.target.value)} />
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
            <label className="label">Description</label>
            <textarea className="input" rows={3} value={form.description} onChange={(e) => setField('description', e.target.value)} />
          </div>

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
        title="Delete department"
        message={`Delete "${toDelete?.name}"? This cannot be undone.`}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
        loading={deleting}
      />
    </div>
  );
};

export default ManageDepartments;
