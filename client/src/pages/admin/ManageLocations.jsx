import { useEffect, useState, useCallback } from 'react';
import { countryApi, stateApi, districtApi, localBodyApi } from '../../api/index.js';
import AdminNav from '../../components/AdminNav.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import Modal from '../../components/Modal.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import Spinner from '../../components/Spinner.jsx';
import ErrorMessage from '../../components/ErrorMessage.jsx';
import { PlusIcon } from '../../components/icons.jsx';

const LOCAL_BODY_TYPES = [
  'Municipal Corporation', 'Municipality', 'Town Panchayat',
  'Gram Panchayat', 'Block Panchayat', 'District Panchayat',
];

// Configuration for each location tab.
const TABS = {
  countries: {
    label: 'Countries',
    api: countryApi,
    empty: { name: '', code: '', capital: '', flagUrl: '', description: '' },
    parent: null,
    columns: [
      { key: 'name', header: 'Name', render: (r) => <span className="font-medium text-slate-800">{r.name}</span> },
      { key: 'code', header: 'Code' },
      { key: 'capital', header: 'Capital', render: (r) => r.capital || '—' },
    ],
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'code', label: 'Code (e.g. IN)', required: true },
      { key: 'capital', label: 'Capital' },
      { key: 'flagUrl', label: 'Flag URL' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  states: {
    label: 'States',
    api: stateApi,
    empty: { name: '', country: '', capital: '', type: 'State', description: '' },
    parent: { key: 'country', label: 'Country', api: countryApi },
    columns: [
      { key: 'name', header: 'Name', render: (r) => <span className="font-medium text-slate-800">{r.name}</span> },
      { key: 'type', header: 'Type' },
      { key: 'capital', header: 'Capital', render: (r) => r.capital || '—' },
      { key: 'country', header: 'Country', render: (r) => r.country?.name || '—' },
    ],
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'capital', label: 'Capital' },
      { key: 'type', label: 'Type', type: 'select', options: ['State', 'Union Territory'] },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  districts: {
    label: 'Districts',
    api: districtApi,
    empty: { name: '', state: '', headquarters: '', description: '' },
    parent: { key: 'state', label: 'State', api: stateApi },
    columns: [
      { key: 'name', header: 'Name', render: (r) => <span className="font-medium text-slate-800">{r.name}</span> },
      { key: 'headquarters', header: 'HQ', render: (r) => r.headquarters || '—' },
      { key: 'state', header: 'State', render: (r) => r.state?.name || '—' },
    ],
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'headquarters', label: 'Headquarters' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  localBodies: {
    label: 'Local Bodies',
    api: localBodyApi,
    empty: { name: '', district: '', type: 'Municipality', population: 0, description: '' },
    parent: { key: 'district', label: 'District', api: districtApi },
    columns: [
      { key: 'name', header: 'Name', render: (r) => <span className="font-medium text-slate-800">{r.name}</span> },
      { key: 'type', header: 'Type' },
      { key: 'district', header: 'District', render: (r) => r.district?.name || '—' },
    ],
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'type', label: 'Type', type: 'select', options: LOCAL_BODY_TYPES },
      { key: 'population', label: 'Population', type: 'number' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
};

const ManageLocations = () => {
  const [tabKey, setTabKey] = useState('countries');
  const tab = TABS[tabKey];

  const [rows, setRows] = useState([]);
  const [parentOptions, setParentOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(tab.empty);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    tab.api
      .list()
      .then((res) => setRows(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    if (tab.parent) {
      tab.parent.api.list().then((res) => setParentOptions(res.data)).catch(() => setParentOptions([]));
    } else {
      setParentOptions([]);
    }
  }, [tabKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(load, [load]);

  const switchTab = (key) => {
    setTabKey(key);
    setRows([]);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(tab.empty);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    const parentVal = tab.parent ? row[tab.parent.key]?._id || row[tab.parent.key] || '' : undefined;
    setForm({
      ...tab.empty,
      ...row,
      ...(tab.parent ? { [tab.parent.key]: parentVal } : {}),
    });
    setFormError('');
    setModalOpen(true);
  };

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name?.trim()) {
      setFormError('Name is required.');
      return;
    }
    if (tab.parent && !form[tab.parent.key]) {
      setFormError(`${tab.parent.label} is required.`);
      return;
    }
    setSaving(true);
    try {
      // Build a clean payload from the tab's known fields + parent.
      const payload = {};
      tab.fields.forEach((f) => { payload[f.key] = form[f.key]; });
      if (tab.parent) payload[tab.parent.key] = form[tab.parent.key];
      if (tabKey === 'countries') payload.code = form.code;

      if (editing) await tab.api.update(editing._id, payload);
      else await tab.api.create(payload);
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
      await tab.api.remove(toDelete._id);
      setToDelete(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminNav />

      {/* Sub-tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.entries(TABS).map(([key, t]) => (
          <button
            key={key}
            onClick={() => switchTab(key)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              tabKey === key ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">{tab.label}</h2>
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
          columns={tab.columns}
          rows={rows}
          onEdit={openEdit}
          onDelete={setToDelete}
          emptyTitle={`No ${tab.label.toLowerCase()} yet`}
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${editing ? 'Edit' : 'Add'} ${tab.label.replace(/s$/, '').toLowerCase()}`}
      >
        <form onSubmit={submit} className="space-y-4">
          {formError && <ErrorMessage message={formError} />}

          {/* Parent selector */}
          {tab.parent && (
            <div>
              <label className="label">{tab.parent.label} *</label>
              <select
                className="input"
                value={form[tab.parent.key] || ''}
                onChange={(e) => setField(tab.parent.key, e.target.value)}
              >
                <option value="">Select {tab.parent.label.toLowerCase()}</option>
                {parentOptions.map((o) => (
                  <option key={o._id} value={o._id}>{o.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Country code (only countries) */}
          {tabKey === 'countries' && (
            <div>
              <label className="label">Code *</label>
              <input className="input" value={form.code || ''} onChange={(e) => setField('code', e.target.value)} placeholder="e.g. IN" required />
            </div>
          )}

          {tab.fields
            .filter((f) => f.key !== 'code')
            .map((f) => (
              <div key={f.key}>
                <label className="label">{f.label}{f.required ? ' *' : ''}</label>
                {f.type === 'textarea' ? (
                  <textarea className="input" rows={3} value={form[f.key] || ''} onChange={(e) => setField(f.key, e.target.value)} />
                ) : f.type === 'select' ? (
                  <select className="input" value={form[f.key] || ''} onChange={(e) => setField(f.key, e.target.value)}>
                    {f.options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input
                    className="input"
                    type={f.type === 'number' ? 'number' : 'text'}
                    value={form[f.key] ?? ''}
                    onChange={(e) => setField(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)}
                    required={f.required}
                  />
                )}
              </div>
            ))}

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
        title={`Delete ${tab.label.replace(/s$/, '').toLowerCase()}`}
        message={`Delete "${toDelete?.name}"? Related data may be affected. This cannot be undone.`}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
        loading={deleting}
      />
    </div>
  );
};

export default ManageLocations;
