import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { user_detail, messageClear } from '../../../store/Reducers/userReducer';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const UserDetails = () => {
  const dispatch = useDispatch();
  const { Id } = useParams();

  // Access the user data through the 'user' property
  const { loader, user, errorMessage, successMessage } = useSelector(
    (state) => state.user
  );

  useEffect(() => {
    dispatch(messageClear());
    dispatch(user_detail(Id));
  }, [dispatch, Id]);


  useEffect(() => {
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [errorMessage, dispatch]);


  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
    }
  }, [successMessage, dispatch]);


  if (loader) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="text-lg">Loading…</span>
      </div>
    );
  }

  // Check if user exists
  if (!user || Object.keys(user).length === 0) {
    return (
      <div className="p-6">
        <p className="text-gray-600">No user data to display.</p>
      </div>
    );
  }

  const {
    email,
    phone,
    role_id,
    status,
  } = user; // Use 'user' here instead of 'userDetail'

  return (
    <div className="px-4 lg:px-8 pt-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">
          User Details
        </h1>

        <Link
          to="/admin/dashboard/users"
          className="bg-blue-500 hover:shadow-blue-500/50 hover:shadow-lg text-white rounded-sm px-7 py-2"
        >
          Back to Users
        </Link>
      </div>

      <div className="bg-white shadow-md rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-xl font-medium text-gray-700">Email</h2>
          <p className="mt-1 text-gray-900">{email || '—'}</p>
        </div>

        <div>
          <h2 className="text-xl font-medium text-gray-700">Phone</h2>
          <p className="mt-1 text-gray-900">{phone || '—'}</p>
        </div>

        <div>
          <h2 className="text-xl font-medium text-gray-700">Role</h2>
          <p className="mt-1 text-gray-900">
            {role_id === 1 && 'Admin'}
            {role_id === 2 && 'User'}
    
          </p>
        </div>

        <div>
          <h2 className="text-xl font-medium text-gray-700">Status</h2>
          <p className="mt-1 text-gray-900">{status }
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserDetails;