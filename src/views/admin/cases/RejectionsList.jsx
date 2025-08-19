// src/views/admin/cases/RejectionsList.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { get_all_rejections, update_case_rejections } from "../../../store/Reducers/caseRejectionsReducer";
import { PropagateLoader } from "react-spinners";
import Pagination from "../../Pagination";
import { overrideStyle } from "../../../utils/utils";
import { useNavigate } from "react-router-dom";

export default function RejectionsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { list = [], totalRejected = 0, loading, error } = useSelector(state => state.caseRejections);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);

  // editing state
  const [editingIndex, setEditingIndex] = useState(null);
  const [editItem, setEditItem] = useState({ category: '', count: 0, pct: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(get_all_rejections());
  }, [dispatch]);

  const handleEdit = (category, idx) => {
    if (idx == null) return;
    const item = list[idx];
    setEditingIndex(idx);
    setEditItem({ category: item.category || '', count: Number(item.count || 0), pct: Number(item.pct || 0) });
  };

  const handleDelete = async (idx) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      const newBreakdown = [...list];
      newBreakdown.splice(idx, 1);
      const newTotal = newBreakdown.reduce((s, b) => s + (Number(b.count || 0)), 0);

      setSaving(true);
      await dispatch(update_case_rejections({ totalRejected: newTotal, breakdown: newBreakdown })).unwrap();
      await dispatch(get_all_rejections());
    } catch (err) {
      alert('Delete failed: ' + (err || 'unknown'));
    } finally {
      setSaving(false);
      setEditingIndex(null);
    }
  };

  const handleSave = async () => {
    if (editingIndex == null) return;
    const idx = editingIndex;
    const newBreakdown = [...list];
    newBreakdown[idx] = {
      category: String(editItem.category || ''),
      count: Number(editItem.count || 0),
      pct: Number(editItem.pct || 0)
    };
    const newTotal = newBreakdown.reduce((s, b) => s + (Number(b.count || 0)), 0);

    try {
      setSaving(true);
      await dispatch(update_case_rejections({ totalRejected: newTotal, breakdown: newBreakdown })).unwrap();
      await dispatch(get_all_rejections());
      setEditingIndex(null);
    } catch (err) {
      alert('Save failed: ' + (err || 'unknown'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Case Rejections</h1>

      <div className="flex gap-4 mb-6">
        <div className="bg-red-100 px-4 py-2 rounded">
          <strong>Total Rejected:</strong> {totalRejected}
        </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <label>Show</label>
          <select value={perPage} onChange={e => setPerPage(+e.target.value)} className="border rounded p-1">
            {[5, 10, 20].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
          <label>entries</label>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <PropagateLoader color="#6a5fdf" cssOverride={overrideStyle} />
        </div>
      )}

      {error && <div className="text-red-600 mb-4">{error}</div>}

      {!loading && !error && (
        <div className="shadow-lg rounded-lg overflow-x-auto">
          <table className="table-fixed w-full divide-y divide-gray-200">
            <thead className="bg-indigo-500">
              <tr>
                <th className="w-1/12 px-4 py-2 text-left text-sm font-medium text-white uppercase">#</th>
                <th className="w-5/12 px-4 py-2 text-left text-sm font-medium text-white uppercase">Category</th>
                <th className="w-2/12 px-4 py-2 text-left text-sm font-medium text-white uppercase">Count</th>
                <th className="w-2/12 px-4 py-2 text-left text-sm font-medium text-white uppercase">%</th>
                <th className="w-2/12 px-4 py-2 text-left text-sm font-medium text-white uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {list.length > 0 ? (
                list.map((b, idx) => (
                  <tr key={b.category || idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-4 py-2">{idx + 1}</td>
                    <td className="px-4 py-2">{b.category}</td>
                    <td className="px-4 py-2">{b.count}</td>
                    <td className="px-4 py-2">{b.pct}</td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-3">
                        <button onClick={() => handleEdit(b.category, idx)} className="text-blue-600 hover:underline text-sm">Edit</button>
                        {/* <button onClick={() => handleDelete(idx)} disabled={saving} className="text-red-600 hover:underline text-sm">Delete</button> */}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500">No data</td>
                </tr>
              )}
            </tbody>

            <tfoot className="bg-gray-50">
              <tr>
                <td className="px-4 py-3 font-semibold" colSpan={2}>Total Rejected</td>
                <td className="px-4 py-3 font-semibold">{totalRejected ?? 0}</td>
                <td className="px-4 py-3" />
                <td className="px-4 py-3" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Edit modal */}
      {editingIndex !== null && (
        <div className="fixed inset-0 z-40 flex items-start justify-center pt-20 bg-black/30">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h3 className="text-lg font-semibold mb-2">Edit Rejection Category</h3>

            <label className="block text-sm mb-1">Category</label>
            <input className="w-full border rounded p-1 mb-2" value={editItem.category} onChange={e => setEditItem({ ...editItem, category: e.target.value })} />

            <label className="block text-sm mb-1">Count</label>
            <input type="number" className="w-full border rounded p-1 mb-2" value={editItem.count} onChange={e => setEditItem({ ...editItem, count: Number(e.target.value) })} />

            <label className="block text-sm mb-1">Pct</label>
            <input type="number" className="w-full border rounded p-1 mb-2" value={editItem.pct} onChange={e => setEditItem({ ...editItem, pct: Number(e.target.value) })} />

            <div className="flex justify-end gap-2 mt-3">
              <button onClick={() => setEditingIndex(null)} className="px-3 py-1 border rounded">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="px-3 py-1 bg-green-600 text-white rounded">
                {saving ? <PropagateLoader size={8} cssOverride={overrideStyle} /> : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
