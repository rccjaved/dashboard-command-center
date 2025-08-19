// src/views/admin/dashboard/CurrentRequests.jsx
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  get_current_requests,
  update_current_requests,
  clearCurrentError
} from '../../../store/Reducers/currentRequestsReducer';
import { PropagateLoader } from 'react-spinners';
import { overrideStyle } from '../../../utils/utils';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function monthlyMap(monthlyArr) {
  const map = new Array(12).fill(0);
  if (!monthlyArr) return map;
  if (typeof monthlyArr === 'string') {
    try { monthlyArr = JSON.parse(monthlyArr); } catch { return map; }
  }
  if (!Array.isArray(monthlyArr)) return map;
  monthlyArr.forEach(m => {
    // support both {month,count} objects and simple numbers (rare)
    if (typeof m === 'object' && m !== null && ('month' in m)) {
      const mi = Number(m.month) - 1;
      if (mi >= 0 && mi < 12) map[mi] = Number(m.count ?? 0);
    } else if (typeof m === 'number') {
      // if array of raw numbers assume index order
      // we can't determine index here, so ignore
    }
  });
  return map;
}

export default function CurrentRequests() {
  const dispatch = useDispatch();
  const { totalCurrent: totalFromStore = 0, byLevel = [], loading = false, error = null } = useSelector(s => s.currentRequests || {});

  // Local editable state for totalCurrent
  const [currentTotal, setCurrentTotal] = useState(Number(totalFromStore || 0));
  const [editingTotal, setEditingTotal] = useState(false);
  const [savingTotal, setSavingTotal] = useState(false);

  // edit modal state for a level
  const [editingIndex, setEditingIndex] = useState(null); // index in byLevel
  const [form, setForm] = useState({ level: 0, count: 0, monthly: new Array(12).fill(0) });
  const [savingLevel, setSavingLevel] = useState(false);

  useEffect(() => {
    dispatch(get_current_requests());
  }, [dispatch]);

  // keep local currentTotal synced with store when store updates (unless user is actively editing)
  useEffect(() => {
    if (!editingTotal) {
      setCurrentTotal(Number(totalFromStore || 0));
    }
  }, [totalFromStore, editingTotal]);

  useEffect(() => {
    if (error) {
      alert(error);
      dispatch(clearCurrentError());
    }
  }, [error, dispatch]);

  const openEdit = (lvl, idx) => {
    setEditingIndex(idx);
    setForm({
      level: Number(lvl.level || 0),
      count: Number(lvl.count || 0),
      monthly: monthlyMap(lvl.monthly)
    });
  };

  const closeEdit = () => {
    setEditingIndex(null);
    setForm({ level: 0, count: 0, monthly: new Array(12).fill(0) });
  };

  const setMonthlyValue = (monthIndex, value) => {
    setForm(f => {
      const copy = { ...f, monthly: [...f.monthly] };
      copy.monthly[monthIndex] = Number(value || 0);
      return copy;
    });
  };

  // helper to convert monthly array -> [{month,count}, ...]
  const monthlyToObjects = (arr) => (arr || []).map((c, idx) => ({ month: idx + 1, count: Number(c || 0) }));

  // Save handler when editing a level: we include currentTotal (local state) in payload
  const onSaveLevel = async () => {
    const newByLevel = byLevel.map((b, i) => {
      if (i !== editingIndex) return b;
      return {
        level: Number(form.level),
        count: Number(form.count),
        monthly: monthlyToObjects(form.monthly)
      };
    });

    // use currentTotal state as the authoritative total (allows manual override)
    const payloadTotal = Number(currentTotal || 0);

    try {
      setSavingLevel(true);
      await dispatch(update_current_requests({ totalCurrent: payloadTotal, byLevel: newByLevel })).unwrap();
      await dispatch(get_current_requests());
      closeEdit();
    } catch (err) {
      alert('Save failed: ' + (err || 'unknown'));
    } finally {
      setSavingLevel(false);
    }
  };

  // Inline save for total (edits only the total but keeps byLevel unchanged)
  const onSaveTotal = async () => {
    try {
      setSavingTotal(true);
      // send current byLevel unchanged, but include currentTotal (allow manual override)
      const byLevelObjects = byLevel.map(b => ({
        level: Number(b.level),
        count: Number(b.count || 0),
        monthly: Array.isArray(b.monthly) ? b.monthly : monthlyToObjects(monthlyMap(b.monthly))
      }));
      await dispatch(update_current_requests({ totalCurrent: Number(currentTotal || 0), byLevel: byLevelObjects })).unwrap();
      await dispatch(get_current_requests());
      setEditingTotal(false);
    } catch (err) {
      alert('Save total failed: ' + (err || 'unknown'));
    } finally {
      setSavingTotal(false);
    }
  };

  // Recalculate total from byLevel counts and set it locally (does not persist until Save)
  const recalcTotalFromLevels = () => {
    const sum = byLevel.reduce((s, bl) => s + Number(bl.count || 0), 0);
    setCurrentTotal(sum);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Current Requests</h1>

      {loading ? (
        <div className="flex justify-center py-8">
          <PropagateLoader color="#6a5fdf" cssOverride={overrideStyle} />
        </div>
      ) : (
        <>
          <div className="mb-4 flex items-center gap-4">
            <div className="inline-block bg-indigo-600 text-white px-4 py-2 rounded">
              <div className="text-sm">Total Current</div>
              <div className="text-xl font-bold">{totalFromStore}</div>
            </div>

            {/* Inline editor for Total Current */}
            <div className="flex items-center gap-2">
              <input
                type="number"
                className="border rounded p-2 w-40"
                value={currentTotal}
                onChange={e => { setEditingTotal(true); setCurrentTotal(Number(e.target.value || 0)); }}
              />
              {!editingTotal ? (
                <button
                  onClick={() => { setEditingTotal(true); }}
                  className="px-3 py-1 bg-blue-500 text-white rounded"
                >Edit Total</button>
              ) : (
                <>
                  <button
                    onClick={onSaveTotal}
                    disabled={savingTotal}
                    className="px-3 py-1 bg-green-600 text-white rounded"
                  >
                    {savingTotal ? <PropagateLoader size={8} cssOverride={overrideStyle} /> : 'Save Total'}
                  </button>
                  <button
                    onClick={() => { setEditingTotal(false); setCurrentTotal(Number(totalFromStore || 0)); }}
                    className="px-3 py-1 border rounded"
                  >
                    Cancel
                  </button>
                </>
              )}

              <button
                onClick={recalcTotalFromLevels}
                className="px-3 py-1 border rounded text-sm"
                title="Recalculate total from level counts"
              >
                Recalc
              </button>
            </div>
          </div>

          <div className="overflow-x-auto shadow rounded-lg">
            <table className="table-fixed w-full divide-y divide-gray-200">
              <thead className="bg-indigo-500">
                <tr>
                  <th className="w-1/12 px-3 py-2 text-left text-sm font-medium text-white uppercase">Level</th>
                  <th className="w-1/12 px-3 py-2 text-left text-sm font-medium text-white uppercase">Count</th>
                  {MONTHS.map(m => (
                    <th key={m} className="px-2 py-2 text-left text-sm font-medium text-white uppercase">{m}</th>
                  ))}
                  <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">Action</th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-100">
                {byLevel && byLevel.length > 0 ? (
                  byLevel.map((lvl, idx) => {
                    const monthly = monthlyMap(lvl.monthly);
                    return (
                      <tr key={lvl.level ?? idx} className="odd:bg-white even:bg-gray-50">
                        <td className="px-3 py-2 text-sm text-gray-800">Level {lvl.level}</td>
                        <td className="px-3 py-2 text-sm text-gray-800">{lvl.count}</td>
                        {monthly.map((c, i) => (
                          <td key={i} className="px-2 py-2 text-sm text-gray-800">{c}</td>
                        ))}
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2">
                            <button onClick={() => openEdit(lvl, idx)} className="text-blue-600 hover:text-blue-800">Edit</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={15} className="px-4 py-6 text-center text-gray-500">No data</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Edit modal for a level */}
      {editingIndex !== null && (
        <div className="fixed inset-0 z-40 flex items-start justify-center pt-16 bg-black/30">
          <div className="bg-white p-6 rounded shadow-lg w-[720px] max-w-full mx-4">
            <h3 className="text-lg font-semibold mb-3">Edit Level {form.level}</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm mb-1">Level</label>
                <input type="number" value={form.level} onChange={e => setForm(f => ({ ...f, level: Number(e.target.value) }))} className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-sm mb-1">Count</label>
                <input type="number" value={form.count} onChange={e => setForm(f => ({ ...f, count: Number(e.target.value) }))} className="w-full border p-2 rounded" />
              </div>
              <div className="text-sm text-gray-500">
                <div>Tip: updating monthly counts will not auto-update Count unless you manually set Count or use Recalc.</div>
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
              <button onClick={onSaveLevel} disabled={savingLevel} className="px-3 py-1 bg-green-600 text-white rounded">
                {savingLevel ? <PropagateLoader size={8} cssOverride={overrideStyle} /> : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
