// src/views/admin/cases/Cases.jsx
import React, { useState, useEffect } from "react";
import { FaEdit } from "react-icons/fa";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../../utils/utils";
import Pagination from "../../Pagination";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  get_cases,
  create_cases,
  messageClear,
  update_case
} from "../../../store/Reducers/casesReducer";
import { get_offices } from "../../../store/Reducers/officesReducer";
import { Link } from "react-router-dom";
import moment from "moment";

const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const formatMonthly = (monthly) => {
  if (!monthly) return "—";
  let arr = monthly;
  if (typeof monthly === "string") {
    try { arr = JSON.parse(monthly); } catch (e) { return "—"; }
  }
  if (!Array.isArray(arr) || arr.length === 0) return "—";
  return arr.map(m => {
    const mm = Number(m.month) || 1;
    const name = monthNames[mm - 1] || m.month;
    return `${name}:${m.count}`;
  }).join(", ");
};

function ensureMonthlyArray(m) {
  // Normalize monthly into array of length 12 with objects { month, count }
  let arr = m;
  if (!arr) arr = [];
  if (typeof arr === "string") {
    try { arr = JSON.parse(arr); } catch { arr = []; }
  }
  if (!Array.isArray(arr)) arr = [];
  const filled = new Array(12).fill(0).map((_, i) => {
    const found = arr.find(x => Number(x.month) === i+1);
    return { month: i+1, count: Number(found?.count ?? 0) };
  });
  return filled;
}

export default function Cases() {
  const dispatch = useDispatch();
  const {
    loading,
    cases = [],
    pagination,
    kpis = {},
    error,
    creating,
    successMessage,
    errorMessage,
    updating
  } = useSelector(state => state.cases || {});
  const { list: offices = [] } = useSelector(state => state.offices || {});

  // controls
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [searchValue, setSearchValue] = useState("");

  // create case (kept minimal)
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    totalReviewed: 0,
    rt10Count: 0,
    rt10Pct: 0,
    rt60Count: 0,
    rt60Pct: 0,
    monthly: []
  });

  // edit modal state
  const [editingCaseId, setEditingCaseId] = useState(null);
  const [editForm, setEditForm] = useState({
    totalReviewed: 0,
    rt10Count: 0,
    rt10Pct: 0,
    rt10Pct2: 0,
    rt60Count: 0,
    rt60Pct: 0,
    rt60Pct2: 0,
    monthly: new Array(12).fill(0) // plain number array for the 12 months
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(get_offices());
  }, [dispatch]);

  useEffect(() => {
    dispatch(get_cases({ page, perPage, searchValue }));
  }, [page, perPage, searchValue, dispatch]);

  useEffect(() => {
    if (error) { toast.error(error); dispatch(messageClear()); }
    if (errorMessage) { toast.error(errorMessage); dispatch(messageClear()); }
    if (successMessage) {
      toast.success(successMessage);
      dispatch(get_cases({ page, perPage, searchValue }));
      dispatch(messageClear());
      setShowForm(false);
      setForm({
        totalReviewed: 0,
        rt10Count: 0,
        rt10Pct: 0,
        rt60Count: 0,
        rt60Pct: 0,
        monthly: []
      });
    }
  }, [error, errorMessage, successMessage, dispatch, page, perPage, searchValue]);

  const onFormChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const onSubmit = e => { e.preventDefault(); dispatch(create_cases(form)); };

  // open edit modal and populate fields (use model values)
  const openEdit = (item) => {
    if (!item) return;
    setEditingCaseId(item.id);

    // ensure monthly becomes [n,n,...] of length 12
    const monthlyObjArray = ensureMonthlyArray(item.monthly); // [{month, count},...]
    const monthlyNumbers = monthlyObjArray.map(m => Number(m.count || 0));

    setEditForm({
      totalReviewed: item.totalReviewed ?? 0,
      rt10Count: item.rt10Count ?? 0,
      rt10Pct: item.rt10Pct ?? 0,
      rt10Pct2: item.rt10Pct2 ?? 0,
      rt60Count: item.rt60Count ?? 0,
      rt60Pct: item.rt60Pct ?? 0,
      rt60Pct2: item.rt60Pct2 ?? 0,
      monthly: monthlyNumbers
    });
  };

  const onEditChange = (e) => {
    const { name, value } = e.target;
    // numeric fields
    if (name.startsWith("month_")) {
      const idx = Number(name.split("_")[1]);
      setEditForm(f => {
        const copy = { ...f, monthly: [...f.monthly] };
        copy.monthly[idx] = Number(value || 0);
        return copy;
      });
      return;
    }
    setEditForm(f => ({ ...f, [name]: value }));
  };

  const handleUpdate = async () => {
    if (!editingCaseId) return;

    // validate monthly -> build array of {month, count}
    const monthlyNumbers = Array.isArray(editForm.monthly) ? editForm.monthly : new Array(12).fill(0);
    if (monthlyNumbers.length !== 12) {
      toast.error("Monthly must contain 12 month values.");
      return;
    }
    const monthlyPayload = monthlyNumbers.map((count, i) => ({ month: i+1, count: Number(count || 0) }));

    const payload = {
      totalReviewed: Number(editForm.totalReviewed || 0),
      rt10Count: Number(editForm.rt10Count || 0),
      rt10Pct: Number(editForm.rt10Pct || 0),
      rt10Pct2: Number(editForm.rt10Pct2 || 0),
      rt60Count: Number(editForm.rt60Count || 0),
      rt60Pct: Number(editForm.rt60Pct || 0),
      rt60Pct2: Number(editForm.rt60Pct2 || 0),
      monthly: monthlyPayload
    };

    try {
      setSaving(true);
      await dispatch(update_case({ id: editingCaseId, payload })).unwrap();
      toast.success("Case updated");
      await dispatch(get_cases({ page, perPage, searchValue }));
      setEditingCaseId(null);
    } catch (err) {
      console.error("update_case error", err);
      toast.error(err?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingCaseId(null);
  };

  const handleDelete = (id) => {
    if (!id) return;
    if (!window.confirm("Delete this case metric?")) return;
    toast.error("Delete not implemented; add delete_case thunk + API");
  };

  return (
    <div className="p-6 relative">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-semibold">Cases (KPIs)</h1>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="bg-green-100 px-4 py-2 rounded">
          <strong>Total Reviewed:</strong> {kpis.totalReviewed ?? "—"}
        </div>
        <div className="bg-green-100 px-4 py-2 rounded">
          <strong>RT ≤ 10 (count):</strong> {kpis.rt10Count ?? "—"}
        </div>
        <div className="bg-blue-100 px-4 py-2 rounded">
          <strong>RT ≤ 60 (count):</strong> {kpis.rt60Count ?? "—"}
        </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <label>Show</label>
          <select
            value={perPage}
            onChange={e => setPerPage(+e.target.value)}
            className="border rounded p-1"
          >
            {[5, 10, 20].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
          <label>entries</label>
        </div>
        <input
          type="text"
          value={searchValue}
          onChange={e => { setSearchValue(e.target.value); setPage(1); }}
          placeholder="Search by ID"
          className="border rounded p-2"
        />
      </div>

      <div className="shadow-lg rounded-lg overflow-x-auto">
        <table className="table-fixed w-full divide-y divide-gray-200">
          <thead className="bg-indigo-500">
            <tr>
              {[
                { label: "ID", width: "w-1/12" },
                { label: "Total Reviewed", width: "w-2/12" },
                { label: "RT ≤10 (count / pct)", width: "w-2/12" },
                { label: "RT ≤60 (count / pct)", width: "w-2/12" },
                { label: "Monthly (counts)", width: "w-3/12" },
                { label: "Created At", width: "w-1/12" },
                { label: "Action", width: "w-1/12" },
              ].map(({ label, width }) => (
                <th
                  key={label}
                  className={`${width} px-4 py-2 text-left text-sm font-medium text-white uppercase`}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center">
                  <PropagateLoader color="#6a5fdf" cssOverride={overrideStyle} />
                </td>
              </tr>
            ) : cases && cases.length > 0 ? (
              cases.map((c, idx) => (
                <tr key={c.id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="w-1/12 px-4 py-2 text-gray-800">{c.id}</td>
                  <td className="w-2/12 px-4 py-2 text-gray-800">{c.totalReviewed ?? "—"}</td>
                  <td className="w-2/12 px-4 py-2 text-gray-800">
                    <div className="text-sm">
                      <div>count: {c.rt10Count ?? "—"}</div>
                      <div>pct: {c.rt10Pct != null ? `${Number(c.rt10Pct).toFixed(1)}%` : "—"}</div>
                    </div>
                  </td>
                  <td className="w-2/12 px-4 py-2 text-gray-800">
                    <div className="text-sm">
                      <div>count: {c.rt60Count ?? "—"}</div>
                      <div>pct: {c.rt60Pct != null ? `${Number(c.rt60Pct).toFixed(1)}%` : "—"}</div>
                    </div>
                  </td>
                  <td className="w-3/12 px-4 py-2 text-gray-800">
                    <div
                      className="text-sm truncate"
                      title={Array.isArray(c.monthly) ? c.monthly.map(m => `${monthNames[(m.month || 0) - 1]}:${m.count}`).join(", ") : ""}
                    >
                      {formatMonthly(c.monthly)}
                    </div>
                  </td>
                  <td className="w-1/12 px-4 py-2 text-gray-800">
                    {c.created_at ? moment(c.created_at).format("YYYY-MM-DD HH:mm") : "—"}
                  </td>
                  <td className="w-1/12 px-4 py-2 text-gray-800">
                    <div className="flex space-x-2">
                      <button onClick={() => openEdit(c)} className="hover:text-indigo-600" title="Edit">
                        <FaEdit />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-500">No cases found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="mt-4 flex justify-end">
          <Pagination
            pageNumber={page}
            setPageNumber={setPage}
            totalItem={pagination.totalCases ?? pagination.totalItems ?? 0}
            perPage={perPage}
            showItem={5}
          />
        </div>
      )}

      {/* Edit modal */}
      {editingCaseId !== null && (
        <div className="fixed inset-0 z-40 flex items-start justify-center pt-20 bg-black/30">
          <div className="bg-white p-6 rounded shadow-lg w-[780px] max-w-full overflow-auto">
            <h3 className="text-lg font-semibold mb-3">Edit Case #{editingCaseId}</h3>

            <label className="block text-sm mb-1">Total Reviewed</label>
            <input
              type="number"
              name="totalReviewed"
              value={editForm.totalReviewed}
              onChange={onEditChange}
              className="w-full border rounded p-1 mb-2"
            />

            <div className="grid grid-cols-2 gap-2 mb-4">
              <div>
                <label className="block text-sm mb-1">RT ≤10 Pct</label>
                <input type="number" step="0.1" name="rt10Pct" value={editForm.rt10Pct} onChange={onEditChange} className="w-full border rounded p-1 mb-2" />
              </div>
              <div>
                <label className="block text-sm mb-1">RT ≤60 Pct</label>
                <input type="number" step="0.1" name="rt60Pct" value={editForm.rt60Pct} onChange={onEditChange} className="w-full border rounded p-1 mb-2" />
              </div>
              <div>
                <label className="block text-sm mb-1">RT ≤10 Count</label>
                <input type="number" name="rt10Count" value={editForm.rt10Count} onChange={onEditChange} className="w-full border rounded p-1 mb-2" />
              </div>
              <div>
                <label className="block text-sm mb-1">RT ≤10 Pct2</label>
                <input type="number" step="0.1" name="rt10Pct2" value={editForm.rt10Pct2} onChange={onEditChange} className="w-full border rounded p-1 mb-2" />
              </div>
              <div>
                <label className="block text-sm mb-1">RT ≤60 Count</label>
                <input type="number" name="rt60Count" value={editForm.rt60Count} onChange={onEditChange} className="w-full border rounded p-1 mb-2" />
              </div>
              
              <div>
                <label className="block text-sm mb-1">RT ≤60 Pct2</label>
                <input type="number" step="0.1" name="rt60Pct2" value={editForm.rt60Pct2} onChange={onEditChange} className="w-full border rounded p-1 mb-2" />
              </div>
            </div>

            <div className="mb-3">
              <div className="text-sm font-medium mb-2">Monthly counts (Jan → Dec)</div>
              <div className="grid grid-cols-3 gap-2">
                {editForm.monthly.map((val, idx) => (
                  <div key={idx}>
                    <label className="block text-xs mb-1">{monthNames[idx]}</label>
                    <input
                      type="number"
                      name={`month_${idx}`}
                      value={val}
                      onChange={onEditChange}
                      className="w-full border rounded p-1 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={handleCancelEdit} className="px-3 py-1 border rounded">Cancel</button>
              <button onClick={handleUpdate} disabled={saving || updating} className="px-3 py-1 bg-green-600 text-white rounded flex items-center">
                {(saving || updating) ? <PropagateLoader size={8} cssOverride={overrideStyle} /> : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
