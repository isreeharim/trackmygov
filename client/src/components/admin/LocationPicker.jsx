import { useEffect, useState } from 'react';
import { countryApi, stateApi, districtApi, localBodyApi } from '../../api/index.js';

/**
 * Cascading location selector for admin forms.
 *
 * `level` controls how deep the cascade goes:
 *   country   -> country
 *   state     -> country, state
 *   district  -> country, state, district
 *   localBody -> country, state, district, localBody
 *
 * `value` is { country, state, district, localBody } (ids or '').
 * `onChange(next)` is called with the updated value object.
 */
const Select = ({ label, value, onChange, options, disabled, placeholder }) => (
  <div>
    <label className="label">{label}</label>
    <select className="input" value={value || ''} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o._id} value={o._id}>
          {o.name}
        </option>
      ))}
    </select>
  </div>
);

const LocationPicker = ({ level, value, onChange }) => {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [localBodies, setLocalBodies] = useState([]);

  const need = {
    country: ['country', 'state', 'district', 'localBody'].includes(level),
    state: ['state', 'district', 'localBody'].includes(level),
    district: ['district', 'localBody'].includes(level),
    localBody: level === 'localBody',
  };

  // Load countries once.
  useEffect(() => {
    countryApi.list().then((r) => setCountries(r.data)).catch(() => setCountries([]));
  }, []);

  // Load states when country changes.
  useEffect(() => {
    if (value.country && need.state) {
      stateApi.list({ country: value.country }).then((r) => setStates(r.data)).catch(() => setStates([]));
    } else {
      setStates([]);
    }
  }, [value.country, need.state]);

  // Load districts when state changes.
  useEffect(() => {
    if (value.state && need.district) {
      districtApi.list({ state: value.state }).then((r) => setDistricts(r.data)).catch(() => setDistricts([]));
    } else {
      setDistricts([]);
    }
  }, [value.state, need.district]);

  // Load local bodies when district changes.
  useEffect(() => {
    if (value.district && need.localBody) {
      localBodyApi.list({ district: value.district }).then((r) => setLocalBodies(r.data)).catch(() => setLocalBodies([]));
    } else {
      setLocalBodies([]);
    }
  }, [value.district, need.localBody]);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {need.country && (
        <Select
          label="Country"
          placeholder="Select country"
          value={value.country}
          options={countries}
          onChange={(v) => onChange({ country: v, state: '', district: '', localBody: '' })}
        />
      )}
      {need.state && (
        <Select
          label="State"
          placeholder="Select state"
          value={value.state}
          options={states}
          disabled={!value.country}
          onChange={(v) => onChange({ ...value, state: v, district: '', localBody: '' })}
        />
      )}
      {need.district && (
        <Select
          label="District"
          placeholder="Select district"
          value={value.district}
          options={districts}
          disabled={!value.state}
          onChange={(v) => onChange({ ...value, district: v, localBody: '' })}
        />
      )}
      {need.localBody && (
        <Select
          label="Local Body"
          placeholder="Select local body"
          value={value.localBody}
          options={localBodies}
          disabled={!value.district}
          onChange={(v) => onChange({ ...value, localBody: v })}
        />
      )}
    </div>
  );
};

export default LocationPicker;
