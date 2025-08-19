// src/views/admin/teams/TeamMetrics.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { get_team_metrics, update_team_metrics } from '../../../store/Reducers/teamEventsReducer';
import { PropagateLoader } from 'react-spinners';
import { overrideStyle } from '../../../utils/utils';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function monthlyToArray(monthly) {
  // returns length-12 array of counts
  const arr = new Array(12).fill(0);
  if (!monthly) return arr;
  if (typeof monthly === 'string') {
    try { monthly = JSON.parse(monthly); } catch { return arr; }
  }
  if (!Array.isArray(monthly)) return arr;
  monthly.forEach(m => {
    const mi = Number(m.month) - 1;
    if (mi >= 0 && mi < 12) arr[mi] = Number(m.count || 0);
  });
  return arr;
}
function toMonthlyObjects(arr) {
  return arr.map((count, i) => ({ month: i + 1, count: Number(count || 0) }));
}

export default function TeamMetrics() {
  const dispatch = useDispatch();
  const {
    loading,
    error,
    totalTeams,
    recoveryCount, recoveryPct, recoveryChange, monthlyRecovery,
    reworkCount, reworkPct, reworkChange, monthlyRework,
    rejectionCount, rejectionPct, rejectionChange, monthlyRejection
  } = useSelector(state => state.teamEvents || {});

  // editing state
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    totalTeams: 0,
    recoveryCount: 0, recoveryPct: 0, recoveryChange: 0, monthlyRecovery: new Array(12).fill(0),
    reworkCount: 0, reworkPct: 0, reworkChange: 0, monthlyRework: new Array(12).fill(0),
    rejectionCount: 0, rejectionPct: 0, rejectionChange: 0, monthlyRejection: new Array(12).fill(0)
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => { dispatch(get_team_metrics()); }, [dispatch]);

  // sync form when metrics load
  useEffect(() => {
    setForm({
      totalTeams: Number(totalTeams || 0),
      recoveryCount: Number(recoveryCount || 0),
      recoveryPct: Number(recoveryPct || 0),
      recoveryChange: Number(recoveryChange || 0),
      monthlyRecovery: monthlyToArray(monthlyRecovery),

      reworkCount: Number(reworkCount || 0),
      reworkPct: Number(reworkPct || 0),
      reworkChange: Number(reworkChange || 0),
      monthlyRework: monthlyToArray(monthlyRework),

      rejectionCount: Number(rejectionCount || 0),
      rejectionPct: Number(rejectionPct || 0),
      rejectionChange: Number(rejectionChange || 0),
      monthlyRejection: monthlyToArray(monthlyRejection)
    });
  }, [totalTeams, recoveryCount, recoveryPct, recoveryChange, monthlyRecovery, reworkCount, reworkPct, reworkChange, monthlyRework, rejectionCount, rejectionPct, rejectionChange, monthlyRejection]);

  const openEdit = () => setEditing(true);
  const closeEdit = () => setEditing(false);

  const setField = (path, value) => {
    setForm(f => ({ ...f, [path]: value }));
  };

  const setMonthly = (which, idx, value) => {
    setForm(f => {
      const copy = { ...f, [which]: [...(f[which] || new Array(12).fill(0))] };
      copy[which][idx] = Number(value || 0);
      return copy;
    });
  };

  const onSave = async () => {
    const payload = {
      totalTeams: Number(form.totalTeams || 0),

      recoveryCount: Number(form.recoveryCount || 0),
      recoveryPct: Number(form.recoveryPct || 0),
      recoveryChange: Number(form.recoveryChange || 0),
      monthlyRecovery: toMonthlyObjects(form.monthlyRecovery),

      reworkCount: Number(form.reworkCount || 0),
      reworkPct: Number(form.reworkPct || 0),
      reworkChange: Number(form.reworkChange || 0),
      monthlyRework: toMonthlyObjects(form.monthlyRework),

      rejectionCount: Number(form.rejectionCount || 0),
      rejectionPct: Number(form.rejectionPct || 0),
      rejectionChange: Number(form.rejectionChange || 0),
      monthlyRejection: toMonthlyObjects(form.monthlyRejection)
    };

    try {
      setSaving(true);
      await dispatch(update_team_metrics(payload)).unwrap();
      await dispatch(get_team_metrics());
      setEditing(false);
    } catch (err) {
      alert('Update failed: ' + (err || 'unknown'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Team Metrics</h1>
        <div>
          <button onClick={openEdit} className="bg-indigo-600 text-white px-3 py-1 rounded mr-2">Edit Metrics</button>
        </div>
      </div>

      {loading && (
        <div className="py-8 flex justify-center"><PropagateLoader color="#6a5fdf" cssOverride={overrideStyle} /></div>
      )}
      {error && <div className="text-red-600 mb-4">{error}</div>}

      {!loading && !error && (
        <>
          <div className="flex gap-4 mb-6">
            <div className="bg-blue-50 px-4 py-3 rounded">
              <div className="text-sm text-gray-500">Total Teams</div>
              <div className="text-xl font-semibold">{totalTeams}</div>
            </div>

            <div className="bg-green-50 px-4 py-3 rounded">
              <div className="text-sm text-gray-500">Recovery (count)</div>
              <div className="text-xl font-semibold">{recoveryCount} <span className="text-sm text-gray-500">({recoveryPct}%)</span></div>
              <div className="text-xs text-gray-400">Change: {recoveryChange}</div>
            </div>

            <div className="bg-yellow-50 px-4 py-3 rounded">
              <div className="text-sm text-gray-500">Rework (count)</div>
              <div className="text-xl font-semibold">{reworkCount} <span className="text-sm text-gray-500">({reworkPct}%)</span></div>
              <div className="text-xs text-gray-400">Change: {reworkChange}</div>
            </div>

            <div className="bg-red-50 px-4 py-3 rounded">
              <div className="text-sm text-gray-500">Rejection (count)</div>
              <div className="text-xl font-semibold">{rejectionCount} <span className="text-sm text-gray-500">({rejectionPct}%)</span></div>
              <div className="text-xs text-gray-400">Change: {rejectionChange}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-medium mb-2">Monthly Recovery</h3>
              <div className="text-sm text-gray-700">{(monthlyRecovery || []).map(m => `${MONTHS[m.month - 1] || m.month}:${m.count}`).join(', ')}</div>
            </div>
            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-medium mb-2">Monthly Rework</h3>
              <div className="text-sm text-gray-700">{(monthlyRework || []).map(m => `${MONTHS[m.month - 1] || m.month}:${m.count}`).join(', ')}</div>
            </div>
            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-medium mb-2">Monthly Rejection</h3>
              <div className="text-sm text-gray-700">{(monthlyRejection || []).map(m => `${MONTHS[m.month - 1] || m.month}:${m.count}`).join(', ')}</div>
            </div>
          </div>
        </>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 bg-black/30">
  <div className="bg-white p-6 rounded shadow-lg w-[1000px] max-w-full mx-4 overflow-y-auto max-h-[80vh]">
    <h3 className="text-lg font-semibold mb-4">Edit Team Metrics</h3>

    {/* Total Teams — full width */}
    <div className="mb-4">
      <label className="block text-sm mb-1">Total Teams</label>
      <input
        type="number"
        value={form.totalTeams}
        onChange={e => setField('totalTeams', Number(e.target.value))}
        className="w-full border p-2 rounded"
      />
    </div>

    {/* Recovery row */}
    <div className="grid grid-cols-2 gap-4 mb-4">
      <div>
        <label className="block text-sm mb-1">Recovery Count</label>
        <input
          type="number"
          value={form.recoveryCount}
          onChange={e => setField('recoveryCount', Number(e.target.value))}
          className="w-full border p-2 rounded"
        />
      </div>
      <div>
        <label className="block text-sm mb-1">Recovery Pct (%)</label>
        <input
          type="number"
          step="0.1"
          value={form.recoveryPct}
          onChange={e => setField('recoveryPct', Number(e.target.value))}
          className="w-full border p-2 rounded"
        />
      </div>
    </div>

    {/* Rework row */}
    <div className="grid grid-cols-2 gap-4 mb-4">
      <div>
        <label className="block text-sm mb-1">Rework Count</label>
        <input
          type="number"
          value={form.reworkCount}
          onChange={e => setField('reworkCount', Number(e.target.value))}
          className="w-full border p-2 rounded"
        />
      </div>
      <div>
        <label className="block text-sm mb-1">Rework Pct (%)</label>
        <input
          type="number"
          step="0.1"
          value={form.reworkPct}
          onChange={e => setField('reworkPct', Number(e.target.value))}
          className="w-full border p-2 rounded"
        />
      </div>
    </div>

    {/* Rejection row */}
    <div className="grid grid-cols-2 gap-4 mb-4">
      <div>
        <label className="block text-sm mb-1">Rejection Count</label>
        <input
          type="number"
          value={form.rejectionCount}
          onChange={e => setField('rejectionCount', Number(e.target.value))}
          className="w-full border p-2 rounded"
        />
      </div>
      <div>
        <label className="block text-sm mb-1">Rejection Pct (%)</label>
        <input
          type="number"
          step="0.1"
          value={form.rejectionPct}
          onChange={e => setField('rejectionPct', Number(e.target.value))}
          className="w-full border p-2 rounded"
        />
      </div>
    </div>

    {/* Monthly Recovery */}
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium">Monthly Recovery</h4>
        <div className="text-xs text-gray-500">Enter counts for Jan → Dec</div>
      </div>
      <div className="grid grid-cols-6 gap-2">
        {MONTHS.map((m, i) => (
          <div key={`rec-${i}`}>
            <label className="text-xs mb-1 block">{m}</label>
            <input
              type="number"
              value={form.monthlyRecovery?.[i] ?? 0}
              onChange={e => setMonthly('monthlyRecovery', i, Number(e.target.value))}
              className="w-full border p-1 rounded"
            />
          </div>
        ))}
      </div>
    </div>

    {/* Monthly Rework */}
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium">Monthly Rework</h4>
        <div className="text-xs text-gray-500">Enter counts for Jan → Dec</div>
      </div>
      <div className="grid grid-cols-6 gap-2">
        {MONTHS.map((m, i) => (
          <div key={`rew-${i}`}>
            <label className="text-xs mb-1 block">{m}</label>
            <input
              type="number"
              value={form.monthlyRework?.[i] ?? 0}
              onChange={e => setMonthly('monthlyRework', i, Number(e.target.value))}
              className="w-full border p-1 rounded"
            />
          </div>
        ))}
      </div>
    </div>

    {/* Monthly Rejection */}
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium">Monthly Rejection</h4>
        <div className="text-xs text-gray-500">Enter counts for Jan → Dec</div>
      </div>
      <div className="grid grid-cols-6 gap-2">
        {MONTHS.map((m, i) => (
          <div key={`rej-${i}`}>
            <label className="text-xs mb-1 block">{m}</label>
            <input
              type="number"
              value={form.monthlyRejection?.[i] ?? 0}
              onChange={e => setMonthly('monthlyRejection', i, Number(e.target.value))}
              className="w-full border p-1 rounded"
            />
          </div>
        ))}
      </div>
    </div>

    <div className="flex justify-end gap-2">
      <button onClick={closeEdit} className="px-3 py-1 border rounded">Cancel</button>
      <button onClick={onSave} disabled={saving} className="px-3 py-1 bg-green-600 text-white rounded">
        {saving ? <PropagateLoader size={8} cssOverride={overrideStyle} /> : 'Save Metrics'}
      </button>
    </div>
  </div>
</div>
      )}
    </div>
  );
}
