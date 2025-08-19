// src/views/admin/rejections/RejectionReasons.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchRejectionReasons,
  fetchReason,
  createReason,
  updateReason,
  deleteReason,
  messageClear,
  clearCurrentReason
} from "../../../store/Reducers/rejectionReasonsReducer";
import Pagination from "../../Pagination";
import { FaEdit, FaTrash } from "react-icons/fa";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../../utils/utils";
import { Link, useNavigate, useParams } from "react-router-dom";

export function RejectionReasonsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list, pagination, loading, error, deletingId, successMessage } =
    useSelector(s => s.rejectionReasons);

  const [page, setPage]       = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch]   = useState("");

  useEffect(() => {
    dispatch(fetchRejectionReasons({ page, perPage, search }));
  }, [dispatch, page, perPage, search]);


  useEffect(() => {
    if (successMessage) {
      alert(successMessage);
      dispatch(messageClear());
      dispatch(fetchRejectionReasons({ page, perPage, search }));
    }
  }, [successMessage, dispatch, page, perPage, search]);

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-semibold">Rejection Reasons</h1>
        <button
          onClick={() => navigate("/admin/dashboard/rejections/reasons/new")}
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >+ New Reason</button>
      </div>

      {/* Filters */}
      <div className="flex justify-between items-center mb-4">
        <div>
          Show
          <select
            className="ml-1 border rounded p-1"
            value={perPage}
            onChange={e => setPerPage(+e.target.value)}
          >
            {[5,10,20].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
          entries
        </div>
        <input
          className="border rounded p-2"
          placeholder="Search by name"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <PropagateLoader color="#6a5fdf" cssOverride={overrideStyle}/>
        </div>
      ) : error ? (
        <div className="text-red-600">{error}</div>
      ) : (
        <div className="shadow-lg rounded overflow-x-auto">
          <table className="w-full table-fixed divide-y divide-gray-200">
            <thead className="bg-indigo-500 text-white">
              <tr>
                <th className="w-1/12 px-4 py-2">ID</th>
                <th className="w-4/12 px-4 py-2">Name</th>
                <th className="w-3/12 px-4 py-2">Category</th>
                <th className="w-4/12 px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {list.length ? list.map(r => (
                <tr key={r.id}>
                  <td className="px-4 py-2">{r.id}</td>
                  <td className="px-4 py-2">{r.name}</td>
                  <td className="px-4 py-2">{r.category}</td>
                  <td className="px-4 py-2 flex space-x-4">
                    <Link
                      to={`/admin/dashboard/rejections/reasons/${r.id}/edit`}
                      className="hover:text-indigo-600"
                    ><FaEdit/></Link>
                    <button
                      onClick={() => dispatch(deleteReason(r.id))}
                      disabled={deletingId === r.id}
                      className={deletingId === r.id ? "opacity-50" : ""}
                    >
                      <FaTrash/>
                    </button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="p-6 text-center">No reasons found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {pagination && (
        <div className="mt-4 flex justify-end">
          <Pagination
            pageNumber={page}
            setPageNumber={setPage}
            totalItem={pagination.totalItems}
            perPage={perPage}
            showItem={5}
          />
        </div>
      )}
    </div>
  );
}

export function EditRejectionReason() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current, loading, error, creating, updating, successMessage } =
    useSelector(s => s.rejectionReasons);

  const [form, setForm] = useState({ name: "", category: "Policy" });

  // load when editing
  // only load when id is a non‐numeric “real” param

  useEffect(() => {
    if (id === "new") {
      dispatch(clearCurrentReason());
      setForm({ name: "", category: "Policy" });
    }
    
    return () => {
      dispatch(clearCurrentReason());
    };
  }, [dispatch, id]);


  useEffect(() => {
    if (id && id !== "new") {
      dispatch(fetchReason(id));
    }
  }, [dispatch, id]);


  // sync when data arrives
  useEffect(() => {
    if (current) setForm({ name: current.name, category: current.category });
  }, [current]);

  // redirect after success
  useEffect(() => {
    if (successMessage) {
      alert(successMessage);
      dispatch(messageClear());
      navigate("/admin/dashboard/rejections/reasons");
    }
  }, [successMessage, dispatch, navigate]);

  const onSubmit = e => {
  e.preventDefault();
  if (id) {
    // we have an ID → update
    dispatch(updateReason({ id, ...form }));
  } else {
    // no ID → create
    dispatch(createReason(form));
  }
};

  if (loading) return <div>Loading…</div>;
  if (error)   return <div className="text-red-600">{error}</div>;

  return (
    <div className="px-4 py-6 max-w-md mx-auto">
      <h1 className="text-2xl mb-4">
        {id === "new" ? "New" : `Edit`} Rejection Reason
      </h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block mb-1">Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="w-full border rounded p-2"
          />
        </div>
        <div>
          <label className="block mb-1">Category</label>
          <select
            value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            className="w-full border rounded p-2"
          >
            <option value="Policy">Policy</option>
            <option value="Medical">Medical</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={creating || updating}
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >
          {(creating || updating) ? "Saving…" : "Save"}
        </button>
      </form>
    </div>
  );
}
