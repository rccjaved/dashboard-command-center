import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  get_teams,
  create_team,
  update_team,
  delete_team,
  messageClear
} from "../../../store/Reducers/teamsReducer";
import Pagination from "../../Pagination";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../../utils/utils";

export default function Teams() {
  const dispatch = useDispatch();
  const { list, pagination, loading, error, creating, updating, deletingId, successMessage } =
    useSelector((s) => s.teams);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchValue, setSearchValue] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // team to edit
  const [form, setForm] = useState({ name: "", description: "" });

  // Fetch on mount & on controls change
  useEffect(() => {
    dispatch(get_teams({ page, perPage, searchValue }));
  }, [dispatch, page, perPage, searchValue]);

  // Success message handling
  useEffect(() => {
    if (successMessage) {
      alert(successMessage);
      dispatch(messageClear());
      setShowForm(false);
      setEditing(null);
      setForm({ name: "", description: "" });
      dispatch(get_teams({ page, perPage, searchValue }));
    }
    if (error) {
      alert(error);
      dispatch(messageClear());
    }
  }, [successMessage, error, dispatch, page, perPage, searchValue]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", description: "" });
    setShowForm(true);
  };
  const openEdit = (team) => {
    setEditing(team.id);
    setForm({ name: team.name, description: team.description || "" });
    setShowForm(true);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (editing) {
      dispatch(update_team({ id: editing, ...form }));
    } else {
      dispatch(create_team(form));
    }
  };

  const onDelete = (id) => {
    if (window.confirm("Delete this team?")) dispatch(delete_team(id));
  };

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-semibold">Teams</h1>
        <button
          onClick={openAdd}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          + Add Team
        </button>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <label>Show</label>
          <select
            value={perPage}
            onChange={(e) => setPerPage(+e.target.value)}
            className="border rounded p-1"
          >
            {[5, 10, 20].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <label>entries</label>
        </div>
        <input
          type="text"
          value={searchValue}
          onChange={(e) => { setSearchValue(e.target.value); setPage(1); }}
          placeholder="Search by name"
          className="border rounded p-2"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-8">
          <PropagateLoader color="#6a5fdf" cssOverride={overrideStyle} />
        </div>
      )}

      {/* Table */}
      {!loading && (
        <div className="shadow-lg rounded-lg overflow-x-auto">
          <table className="table-fixed w-full divide-y divide-gray-200">
            <thead className="bg-indigo-500">
              <tr>
                {[
                  { label: "ID",     width: "w-1/12" },
                  { label: "Name",   width: "w-4/12" },
                  { label: "Desc",   width: "w-5/12" },
                  { label: "Action", width: "w-2/12" }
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
              {list.length ? (
                list.map((t, idx) => (
                  <tr key={t.id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="w-1/12 px-4 py-2 text-gray-800">{t.id}</td>
                    <td className="w-4/12 px-4 py-2 text-gray-800">{t.name}</td>
                    <td className="w-5/12 px-4 py-2 text-gray-800">{t.description}</td>
                    <td className="w-2/12 px-4 py-2 flex space-x-2">
                      <button
                        onClick={() => openEdit(t)}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete(t.id)}
                        disabled={deletingId === t.id}
                        className={`text-red-600 hover:underline ${deletingId === t.id ? "opacity-50" : ""}`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-gray-500">
                    No teams found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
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

      {/* Overlay */}
      {showForm && (
        <div
          onClick={() => setShowForm(false)}
          className="fixed inset-0 bg-black opacity-30 z-30"
        />
      )}

      {/* Drawer Form */}
      {showForm && (
        <div className="fixed top-0 right-0 w-80 h-full bg-white shadow-xl p-6 z-40 overflow-auto">
          <h2 className="text-xl mb-4">
            {editing ? "Edit Team" : "Add Team"}
          </h2>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))}
                required
                className="w-full border rounded p-2"
              />
            </div>
            <div>
              <label className="block mb-1">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))}
                className="w-full border rounded p-2"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-3 py-1 border rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating || updating}
                className="px-4 py-1 bg-green-600 text-white rounded hover:bg-green-700"
              >
                {creating || updating
                  ? <PropagateLoader size={8} color="#fff" cssOverride={overrideStyle}/>
                  : editing ? "Update" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
