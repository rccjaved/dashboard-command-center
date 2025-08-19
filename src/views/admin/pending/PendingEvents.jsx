// src/views/admin/pending/PendingReport.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  get_pending_report,
  update_pending_report,
  clearPendingError
} from '../../../store/Reducers/pendingEventsReducer';
import { PropagateLoader } from 'react-spinners';
import { overrideStyle } from '../../../utils/utils';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fillMonthly(monthlyArr) {
  const map = new Array(12).fill(0);
  if (!monthlyArr) return map;
  let arr = monthlyArr;
  if (typeof arr === 'string') {
    try { arr = JSON.parse(arr); } catch { return map; }
  }
  if (!Array.isArray(arr)) return map;
  arr.forEach(item => {
    const mi = Number(item.month) - 1;
    if (mi >= 0 && mi < 12) map[mi] = Number(item.count || 0);
  });
  return map;
}

// convert [n,n...] => [{month:1,count:n}, ...]
function toMonthlyObjects(arr) {
  return (arr || []).map((c, i) => ({ month: i + 1, count: Number(c || 0) }));
}

export default function PendingReport() {
  const dispatch = useDispatch();
  const { loading, error, totalPending, firstTime, monthlyFirstTime, repeat, monthlyRepeat } =
    useSelector(s => s.pendingEvents || {});

  // edit modal state
  // editing can be 'first' | 'repeat' | 'total' | null
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ total: 0, monthly: new Array(12).fill(0) });
  const [saving, setSaving] = useState(false);

  useEffect(() => { dispatch(get_pending_report()); }, [dispatch]);

  useEffect(() => {
    if (error) {
      alert(error);
      dispatch(clearPendingError());
    }
  }, [error, dispatch]);

  const openEdit = (type) => {
    if (type === 'first') {
      setForm({ total: Number(firstTime || 0), monthly: fillMonthly(monthlyFirstTime) });
    } else if (type === 'repeat') {
      setForm({ total: Number(repeat || 0), monthly: fillMonthly(monthlyRepeat) });
    } else if (type === 'total') {
      setForm({ total: Number(totalPending || 0), monthly: new Array(12).fill(0) });
    }
    setEditing(type);
  };

  const closeEdit = () => {
    setEditing(null);
    setForm({ total: 0, monthly: new Array(12).fill(0) });
  };

  const setMonthlyValue = (idx, value) => {
    setForm(f => {
      const copy = { ...f, monthly: [...f.monthly] };
      copy.monthly[idx] = Number(value || 0);
      return copy;
    });
  };

  const onSave = async () => {
    // Build payload with current server values first
    const payload = {
      totalPending: Number(totalPending || 0),
      firstTime: Number(firstTime || 0),
      monthlyFirstTime: Array.isArray(monthlyFirstTime)
        ? monthlyFirstTime
        : fillMonthly(monthlyFirstTime).map((c, i) => ({ month: i + 1, count: c })),
      repeat: Number(repeat || 0),
      monthlyRepeat: Array.isArray(monthlyRepeat)
        ? monthlyRepeat
        : fillMonthly(monthlyRepeat).map((c, i) => ({ month: i + 1, count: c }))
    };

    if (editing === 'first') {
      payload.firstTime = Number(form.total || 0);
      payload.monthlyFirstTime = toMonthlyObjects(form.monthly);
      // keep behavior: recalc totalPending as sum of first+repeat
      payload.totalPending = Number(payload.firstTime) + Number(payload.repeat);
    } else if (editing === 'repeat') {
      payload.repeat = Number(form.total || 0);
      payload.monthlyRepeat = toMonthlyObjects(form.monthly);
      // recalc totalPending
      payload.totalPending = Number(payload.firstTime) + Number(payload.repeat);
    } else if (editing === 'total') {
      // user explicitly set totalPending — do not change first/repeat
      payload.totalPending = Number(form.total || 0);
    }

    try {
      setSaving(true);
      // dispatch and unwrap to catch errors
      await dispatch(update_pending_report(payload)).unwrap();
      // refresh server data
      await dispatch(get_pending_report());
      closeEdit();
    } catch (err) {
      alert('Save failed: ' + (err || 'unknown'));
    } finally {
      setSaving(false);
    }
  };

  const firstMonthly = fillMonthly(monthlyFirstTime);
  const repeatMonthly = fillMonthly(monthlyRepeat);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Pending Report</h1>

      {loading && !saving ? (
        <div className="flex justify-center py-8">
          <PropagateLoader color="#6a5fdf" cssOverride={overrideStyle} />
        </div>
      ) : (
        <>
          <div className="flex gap-4 mb-6">
            <div className="bg-indigo-600 text-white px-4 py-3 rounded">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm">Total Pending</div>
                  <div className="text-xl font-semibold">{totalPending}</div>
                </div>
                <button onClick={() => openEdit('total')} className="ml-4 bg-blue-500 text-white px-2 py-1 rounded text-sm">Edit</button>
              </div>
            </div>

            <div className="bg-green-50 px-4 py-3 rounded w-1/3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm">First Time</div>
                  <div className="text-xl font-semibold">{firstTime}</div>
                </div>
                <button onClick={() => openEdit('first')} className="ml-4 bg-blue-500 text-white px-2 py-1 rounded text-sm">Edit</button>
              </div>
            </div>

            <div className="bg-yellow-50 px-4 py-3 rounded w-1/3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm">Repeat</div>
                  <div className="text-xl font-semibold">{repeat}</div>
                </div>
                <button onClick={() => openEdit('repeat')} className="ml-4 bg-blue-500 text-white px-2 py-1 rounded text-sm">Edit</button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto shadow rounded-lg">
            <table className="table-fixed w-full divide-y divide-gray-200">
              <thead className="bg-indigo-500">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">Type</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">Total</th>
                  {MONTHS.map(m => (
                    <th key={m} className="px-3 py-2 text-left text-sm font-medium text-white uppercase">{m}</th>
                  ))}
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-100">
                <tr className="bg-white">
                  <td className="px-4 py-2 text-sm text-gray-800">First Time</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{firstTime}</td>
                  {firstMonthly.map((c, i) => <td key={i} className="px-3 py-2 text-sm text-gray-800">{c}</td>)}
                </tr>

                <tr className="bg-gray-50">
                  <td className="px-4 py-2 text-sm text-gray-800">Repeat</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{repeat}</td>
                  {repeatMonthly.map((c, i) => <td key={i} className="px-3 py-2 text-sm text-gray-800">{c}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-40 flex items-start justify-center pt-16 bg-black/30">
          <div className="bg-white p-6 rounded shadow-lg w-[720px] max-w-full mx-4">
            <h3 className="text-lg font-semibold mb-3">
              {editing === 'total' ? 'Edit Total Pending' : editing === 'first' ? 'Edit First Time' : 'Edit Repeat'}
            </h3>

            {/* When editing total, only show total input */}
            {editing === 'total' ? (
              <>
                <div className="mb-4">
                  <label className="block text-sm mb-1">Total Pending</label>
                  <input
                    type="number"
                    value={form.total}
                    onChange={e => setForm(f => ({ ...f, total: Number(e.target.value) }))}
                    className="w-full border p-2 rounded"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={closeEdit} className="px-3 py-1 border rounded">Cancel</button>
                  <button onClick={onSave} disabled={saving} className="px-3 py-1 bg-green-600 text-white rounded">
                    {saving ? <PropagateLoader size={8} cssOverride={overrideStyle} /> : 'Save'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm mb-1">Total</label>
                    <input type="number" value={form.total} onChange={e => setForm(f => ({ ...f, total: Number(e.target.value) }))} className="w-full border p-2 rounded" />
                  </div>
                  <div className="md:col-span-2 text-sm text-gray-500">
                    Tip: Update monthly values below. Saving will update the selected metric and recalculate totalPending = firstTime + repeat.
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  {MONTHS.map((m, i) => (
                    <div key={m}>
                      <label className="block text-xs mb-1">{m}</label>
                      <input type="number" value={form.monthly[i] ?? 0} onChange={e => setMonthlyValue(i, e.target.value)} className="w-full border p-1 rounded text-sm" />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2">
                  <button onClick={closeEdit} className="px-3 py-1 border rounded">Cancel</button>
                  <button onClick={onSave} disabled={saving} className="px-3 py-1 bg-green-600 text-white rounded">
                    {saving ? <PropagateLoader size={8} cssOverride={overrideStyle} /> : 'Save'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
