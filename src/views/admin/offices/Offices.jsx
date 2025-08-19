import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  get_office,
  create_office,
  update_office,
  delete_office,
  messageClear,
  get_regions
} from "../../../store/Reducers/officesReducer";
import Pagination from "../../Pagination";
import { FaEdit, FaTrash } from "react-icons/fa";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../../utils/utils";
import { Link } from "react-router-dom";

export default function Offices() {
  const dispatch = useDispatch();
  const {
    list,
    regions ,
    pagination,
    loading,
    error,
    creating,
    updating,
    deletingId,
    successMessage
  } = useSelector(s => s.offices);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchValue, setSearchValue] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    region_id: "",
    name: "",
    address: "",
    lat: "",
    lng: ""
  });

  useEffect(() => {
    dispatch(get_office({ page, perPage, searchValue }));
    dispatch(get_regions());
  }, [dispatch, page, perPage, searchValue]);

  useEffect(() => {
    if (successMessage) {
      alert(successMessage);
      dispatch(messageClear());
      setShowForm(false);
      setEditing(null);
      setForm({ region_id: "", name: "", address: "", lat: "", lng: "" });
      dispatch(get_office({ page, perPage, searchValue }));
    }
    if (error) {
      alert(error);
      dispatch(messageClear());
    }
  }, [successMessage, error, dispatch, page, perPage, searchValue]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('refresh') === 'true') {
      // Remove refresh param
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);

      // Refresh data
      dispatch(get_office({ page, perPage, searchValue }));
    }
  }, [dispatch, page, perPage, searchValue]);

  const openAdd = () => {
    setEditing(null);
    setForm({ region_id: "", name: "", address: "", lat: "", lng: "" });
    setShowForm(true);
  };
  const openEdit = (o) => {
    setEditing(o.id);
    setForm({
      region_id: o.region.id,
      name: o.name,
      address: o.address,
      lat: o.lat,
      lng: o.lng
    });
    setShowForm(true);
  };

  const onSubmit = e => {
    e.preventDefault();
    if (editing) {
      dispatch(update_office({ id: editing, ...form }));
    } else {
      dispatch(create_office(form));
    }
  };

  const onDelete = id => {
    if (window.confirm("Delete this office?")) {
      dispatch(delete_office(id));
    }
  };

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-semibold">Offices</h1>
        <button
          onClick={openAdd}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          + Add Office
        </button>
      </div>

      {/* Controls */}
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
          placeholder="Search offices"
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
                  { label: "ID", width: "w-1/12" },
                  { label: "Name", width: "w-3/12" },
                  { label: "Address", width: "w-3/12" },
                  { label: "Region", width: "w-2/12" },
                  { label: "Action", width: "w-3/12" }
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
              {list.length > 0 ? (
                list.map((o, idx) => (
                  <tr key={o.id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-4 py-2 text-gray-800">{o.id}</td>
                    <td className="px-4 py-2 text-gray-800">{o.name}</td>
                    <td className="px-4 py-2 text-gray-800">{o.address}</td>
                    <td className="px-4 py-2 text-gray-800">{o.region ? o.region.name : 'N/A'}</td>
                    <td className="px-4 py-2 flex space-x-4">
                      {/* <button
                        onClick={() => openEdit(o)}
                        className="hover:text-indigo-600"
                      >
                        <FaEdit />
                      </button> */}

                      <Link to={`/admin/dashboard/offices/office-edit/${o.id}`} className="hover:text-indigo-600"><FaEdit /></Link>
                      <button
                        onClick={() => onDelete(o.id)}
                        disabled={deletingId === o.id}
                        className={deletingId === o.id ? "opacity-50" : ""}
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                    No offices found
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
        <div className="fixed top-0 right-0 w-96 h-full bg-white shadow-xl p-6 z-40 overflow-auto">
          <h2 className="text-xl mb-4">{editing ? "Edit Office" : "Add Office"}</h2>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block mb-1">Region </label>
              <select
                name="region_id"
                value={form.region_id}
                onChange={e => setForm(f => ({
                  ...f,
                  region_id: e.target.value
                }))}
                required
                className="w-full border rounded p-2"
              >
                <option value="">Select a region</option>
                {regions.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
                className="w-full border rounded p-2"
              />
            </div>
            <div>
              <label className="block mb-1">Address</label>
              <input
                type="text"
                name="address"
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full border rounded p-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-1">Lat</label>
                <input
                  type="number"
                  step="0.0000001"
                  name="lat"
                  value={form.lat}
                  onChange={e => setForm({ ...form, lat: e.target.value })}
                  className="w-full border rounded p-2"
                />
              </div>
              <div>
                <label className="block mb-1">Lng</label>
                <input
                  type="number"
                  step="0.0000001"
                  name="lng"
                  value={form.lng}
                  onChange={e => setForm({ ...form, lng: e.target.value })}
                  className="w-full border rounded p-2"
                />
              </div>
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
                  ? <PropagateLoader size={8} color="#fff" cssOverride={overrideStyle} />
                  : editing ? "Update" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
