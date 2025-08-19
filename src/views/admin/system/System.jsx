// src/views/admin/system/System.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { get_medicalcareunit, update_medicalcareunit } from "../../../store/Reducers/systemEventsReducer";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../../utils/utils";

export default function System() {
  const dispatch = useDispatch();
  const {
    medical = { ascPercentage: '0.0', breakdown: [] },
    medicalLoading = false,
    medicalError = null
  } = useSelector(s => s.systemEvents || {});

  const [editingIndex, setEditingIndex] = useState(null); // index or 'new'
  const [ascPct, setAscPct] = useState(medical?.ascPercentage ?? '0.0');
  const [breakdownLocal, setBreakdownLocal] = useState(medical?.breakdown ?? []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(get_medicalcareunit());
  }, [dispatch]);

  // keep local state synced when medical changes (e.g. after fetch)
  useEffect(() => {
    setAscPct(medical?.ascPercentage ?? '0.0');
    setBreakdownLocal(Array.isArray(medical?.breakdown) ? medical.breakdown : []);
  }, [medical]);

  const openEdit = (item, idx) => {
    setEditingIndex(idx);
  };

  const openNew = () => {
    setBreakdownLocal(prev => [...prev, { category: '', pct: 0 }]);
    setEditingIndex((breakdownLocal?.length ?? 0)); // edit the newly added last item
  };

  const handleDeleteClick = async (idx) => {
    if (!window.confirm('Delete this breakdown item?')) return;
    const newArr = breakdownLocal.filter((_, i) => i !== idx);
    setBreakdownLocal(newArr);
    // persist immediately (or you can add "Save" button instead)
    await saveToServer({ ascPercentage: ascPct, breakdown: newArr });
  };

  const handleSaveEdit = async () => {
    // persist current local state
    await saveToServer({ ascPercentage: ascPct, breakdown: breakdownLocal });
    setEditingIndex(null);
  };

  // helper to persist
  const saveToServer = async (payload) => {
    try {
      setSaving(true);
      await dispatch(update_medicalcareunit(payload)).unwrap();
      // refresh from server to be safe
      await dispatch(get_medicalcareunit());
    } catch (err) {
      alert('Save failed: ' + (err || 'unknown'));
    } finally {
      setSaving(false);
    }
  };

  // UI handlers
  const setCategory = (idx, value) => {
    const copy = [...breakdownLocal];
    copy[idx] = { ...(copy[idx] || {}), category: value };
    setBreakdownLocal(copy);
  };
  const setPct = (idx, value) => {
    const copy = [...breakdownLocal];
    copy[idx] = { ...(copy[idx] || {}), pct: Number(value || 0) };
    setBreakdownLocal(copy);
  };

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Medical Care Unit</h1>

      <div className="flex items-center gap-4 mb-6">
        <div className="bg-indigo-50 p-4 rounded">
          <div className="text-sm text-gray-500">ASC %</div>
          <div className="text-xl font-semibold">{medical.ascPercentage}%</div>
        </div>

        <div className="ml-auto">
          <button onClick={() => saveToServer({ ascPercentage: ascPct, breakdown: breakdownLocal })} className="bg-green-600 text-white px-3 py-1 rounded mr-2">
            {saving ? <PropagateLoader size={8} cssOverride={overrideStyle} /> : 'Save All'}
          </button>
          <button onClick={openNew} className="bg-indigo-600 text-white px-3 py-1 rounded">
            <FaPlus className="inline mr-2" /> Add Item
          </button>
        </div>
      </div>

      {medicalLoading && (
        <div className="flex justify-center py-8">
          <PropagateLoader color="#6a5fdf" cssOverride={overrideStyle} />
        </div>
      )}

      {medicalError && <div className="text-red-600 mb-4">{medicalError}</div>}

      {!medicalLoading && (
        <div className="shadow-lg rounded-lg overflow-x-auto">
          <table className="table-fixed w-full divide-y divide-gray-200">
            <thead className="bg-indigo-500">
              <tr>
                <th className="w-1/12 px-4 py-2 text-left text-sm font-medium text-white uppercase">#</th>
                <th className="w-6/12 px-4 py-2 text-left text-sm font-medium text-white uppercase">Category</th>
                <th className="w-2/12 px-4 py-2 text-left text-sm font-medium text-white uppercase">%</th>
                <th className="w-3/12 px-4 py-2 text-left text-sm font-medium text-white uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {breakdownLocal.length > 0 ? breakdownLocal.map((b, idx) => (
                <tr key={`${b.category}-${idx}`} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-4 py-2">{idx + 1}</td>
                  <td className="px-4 py-2">
                    {editingIndex === idx ? (
                      <input value={b.category} onChange={e => setCategory(idx, e.target.value)} className="w-full border p-1" />
                    ) : (
                      b.category || '—'
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingIndex === idx ? (
                      <input type="number" value={b.pct} onChange={e => setPct(idx, e.target.value)} className="w-24 border p-1" />
                    ) : (
                      b.pct
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-3">
                      {editingIndex === idx ? (
                        <>
                          <button onClick={handleSaveEdit} className="text-green-600 hover:text-green-800">Save</button>
                          <button onClick={() => setEditingIndex(null)} className="text-gray-600 hover:text-gray-800">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => openEdit(b, idx)} className="text-blue-600 hover:text-blue-800" title="Edit"><FaEdit /></button>
                          {/* <button onClick={() => handleDeleteClick(idx)} className="text-red-600 hover:text-red-800" title="Delete"><FaTrash /></button> */}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">No breakdown data</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* small area to edit ASC % */}
      <div className="mt-4">
        <label className="block text-sm mb-1">ASC %</label>
        <input type="text" value={ascPct} onChange={e => setAscPct(e.target.value)} className="w-24 border p-1" />
      </div>
    </div>
  );
}
