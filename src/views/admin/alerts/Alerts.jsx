// src/views/admin/alerts/Alerts.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaEdit, FaTrash } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { get_alerts, update_alerts } from "../../../store/Reducers/alertReducer";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../../utils/utils";

export default function Alerts() {
  const dispatch = useDispatch();
  const { list = [], totalAlerts = 0, loading = false, error = null } = useSelector(state => state.alert || {});

  // editing state
  const [editingIndex, setEditingIndex] = useState(null);
  const [editItem, setEditItem] = useState({ title: '', message: '', severityName: '', count: 0, time: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(get_alerts()); // loads aggregate (expects API to return { alerts: [...], pagination? } or if your API returns breakdown directly adjust)
  }, [dispatch]);

  useEffect(() => {
    // if your get_alerts returns payload like { alerts: [...], pagination } and your reducer stores state.list = payload.alerts,
    // the list used above is fine. If your reducer stores breakdown differently, adapt this component.
  }, [list]);

  const handleEditClick = (item, idx) => {
    setEditingIndex(idx);
    setEditItem({
      title: item.title || '',
      message: item.message || '',
      severityName: item.severityName || '',
      count: Number(item.count || 0),
      time: item.time || ''
    });
  };

  const handleDeleteClick = async (idx) => {
    if (!window.confirm('Delete this alert item?')) return;
    const newBreakdown = [...list];
    newBreakdown.splice(idx, 1);
    const newTotal = newBreakdown.reduce((s, b) => s + (Number(b.count || 0)), 0);

    try {
      setSaving(true);
      await dispatch(update_alerts({ totalAlerts: newTotal, breakdown: newBreakdown })).unwrap();
      await dispatch(get_alerts());
    } catch (err) {
      alert('Delete failed: ' + (err || 'unknown'));
    } finally {
      setSaving(false);
      setEditingIndex(null);
    }
  };

  const handleSave = async () => {
    const idx = editingIndex;
    if (idx === null || idx === undefined) return;

    const newBreakdown = [...list];
    newBreakdown[idx] = {
      title: String(editItem.title || ''),
      message: String(editItem.message || ''),
      severityName: String(editItem.severityName || ''),
      count: Number(editItem.count || 0),
      time: String(editItem.time || '')
    };
    const newTotal = newBreakdown.reduce((s, b) => s + (Number(b.count || 0)), 0);

    try {
      setSaving(true);
      await dispatch(update_alerts({ totalAlerts: newTotal, breakdown: newBreakdown })).unwrap();
      await dispatch(get_alerts());
      setEditingIndex(null);
    } catch (err) {
      alert('Save failed: ' + (err || 'unknown'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Alerts</h1>
        <div className="bg-red-100 px-4 py-2 rounded">
          <strong>Total Alerts:</strong> {totalAlerts}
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
                <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">#</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">Title</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">Message</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">Severity</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">Count</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">Time</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-white uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {list.length > 0 ? (
                list.map((b, idx) => (
                  <tr key={`${b.title}-${idx}`} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-4 py-2">{idx + 1}</td>
                    <td className="px-4 py-2">{b.title}</td>
                    <td className="px-4 py-2">{b.message}</td>
                    <td className="px-4 py-2">{b.severityName}</td>
                    <td className="px-4 py-2">{b.count}</td>
                    <td className="px-4 py-2">{b.time}</td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-3">
                        <button onClick={() => handleEditClick(b, idx)} className="text-blue-600 hover:text-blue-800" title="Edit">
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(idx)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                          disabled={saving}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-gray-500">No alerts found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {editingIndex !== null && (
        <div className="fixed inset-0 z-40 flex items-start justify-center pt-20 bg-black/30">
          <div className="bg-white p-6 rounded shadow-lg w-11/12 max-w-2xl">
            <h3 className="text-lg font-semibold mb-3">Edit Alert</h3>

            <div className="grid grid-cols-1 gap-3">
              <label className="text-sm">Title</label>
              <input className="w-full border p-2 rounded" value={editItem.title} onChange={e => setEditItem({...editItem, title: e.target.value})} />

              <label className="text-sm">Message</label>
              <textarea className="w-full border p-2 rounded" value={editItem.message} onChange={e => setEditItem({...editItem, message: e.target.value})} rows={3} />

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm">Severity</label>
                  <input className="w-full border p-2 rounded" value={editItem.severityName} onChange={e => setEditItem({...editItem, severityName: e.target.value})} />
                </div>
                <div>
                  <label className="text-sm">Count</label>
                  <input type="number" className="w-full border p-2 rounded" value={editItem.count} onChange={e => setEditItem({...editItem, count: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="text-sm">Time</label>
                  <input className="w-full border p-2 rounded" value={editItem.time} onChange={e => setEditItem({...editItem, time: e.target.value})} />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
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
