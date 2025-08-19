// src/views/admin/account/MyProfile.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { get_user_info, update_user, messageClear } from "../../../store/Reducers/authReducer";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../../utils/utils";
import toast from "react-hot-toast";

export default function MyProfile() {
  const dispatch = useDispatch();
  const { userInfo, loader, errorMessage, successMessage } = useSelector((s) => s.auth || {});

  // local form state
  const [form, setForm] = useState({ name: "", email: "", avatarUrl: "" , password: "" });

  useEffect(() => {
    // fetch if not present
    if (!userInfo) dispatch(get_user_info());
    // populate form when we have userInfo
    if (userInfo) {
      setForm({
        name: userInfo.name || "",
        email: userInfo.email || "",
        avatarUrl: userInfo.avatarUrl || userInfo.avatar || "",
        password: ""
      });
    }
  }, [dispatch, userInfo]);

  useEffect(() => {
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
    }
  }, [errorMessage, successMessage, dispatch]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    // trimmed payload; only send password if user typed it
    const payload = { name: form.name.trim(), email: form.email.trim(), avatarUrl: form.avatarUrl.trim() };
    if (form.password) payload.password = form.password;
    dispatch(update_user(payload));
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">My Profile</h1>

      {loader && (
        <div className="py-8 flex justify-center">
          <PropagateLoader color="#6a5fdf" cssOverride={overrideStyle} />
        </div>
      )}

      {!loader && (
        <div className="max-w-lg bg-white shadow rounded p-6">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input name="name" value={form.name} onChange={onChange} required
                     className="mt-1 block w-full border rounded p-2" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input name="email" value={form.email} onChange={onChange} type="email" required
                     className="mt-1 block w-full border rounded p-2" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Avatar URL</label>
              <input name="avatarUrl" value={form.avatarUrl} onChange={onChange}
                     className="mt-1 block w-full border rounded p-2" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">New Password (optional)</label>
              <input name="password" value={form.password} onChange={onChange} type="password"
                     placeholder="Type to change password" className="mt-1 block w-full border rounded p-2" />
            </div>

            <div className="flex items-center space-x-2 justify-end">
              <button type="button" onClick={() => {
                // reset to store values
                if (userInfo) setForm({ name: userInfo.name || "", email: userInfo.email || "", avatarUrl: userInfo.avatarUrl || "", password: "" });
              }} className="px-3 py-1 border rounded">Reset</button>
              <button type="submit" className="px-4 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
