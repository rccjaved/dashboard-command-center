// src/layout/Header.jsx
import React, { useState, useRef, useEffect } from 'react';
import { FaList, FaSearch, FaUser, FaCog, FaSignOutAlt, FaBell } from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

// <-- CORRECTED IMPORTS: adjust only if your files are in a different folder under src
import { logout as logoutAction } from '../store/Reducers/authReducer';
import api from '../api/api';

const Header = ({ showSidebar, setShowSidebar }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const { userInfo = {} } = useSelector((state) => state.auth || {});

  const [showDropdown, setShowDropdown] = useState(false);

  const mapRoleIdToRole = (role_id) => {
    switch (role_id) {
      case 1: return 'Admin';
      case 2: return 'User';
      default: return 'Guest';
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      setShowDropdown(false);

      // OPTIONAL: If you have a server-side logout endpoint, call it
      // try { await api.post('/dashboard/auth/logout', {}, { withCredentials: true }); } catch(e){}

      // Dispatch redux logout action
      dispatch(logoutAction());

      // Clear tokens and API header
      try { localStorage.removeItem('accessToken'); } catch (e) {}
      try { delete api.defaults.headers.common['Authorization']; } catch (e) {}

      // Navigate to login page
      navigate('/admin/login');
    } catch (err) {
      console.error('Sign out error', err);
    }
  };

  return (
    <div className='fixed top-0 left-0 w-full py-4 px-4 lg:px-7 z-40 bg-gradient-to-r from-indigo-800 to-indigo-900 shadow-lg'>
      <div className='ml-0 lg:ml-[260px] rounded-xl h-[70px] flex justify-between items-center px-5 transition-all'>
        <div className='flex items-center space-x-4'>
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className='flex lg:hidden w-12 h-12 rounded-xl bg-indigo-700 hover:bg-indigo-600 shadow-md hover:shadow-indigo-500/40 justify-center items-center cursor-pointer transition-all duration-300'
            aria-label="Toggle sidebar"
          >
            <FaList className='text-white text-lg' />
          </button>

          <div className='hidden md:flex items-center'>
            <div className='bg-indigo-700 rounded-xl py-1 px-3 flex items-center'>
              <span className='text-white font-bold text-xl mr-2'>Admin</span>
              <span className='bg-emerald-500 text-xs font-semibold px-2 py-1 rounded-lg'>PRO</span>
            </div>
          </div>
        </div>

        <div className='hidden md:flex flex-1 max-w-lg mx-8'>
          <div className='relative w-full'>
            <input
              className='w-full pl-12 pr-4 py-3 outline-none border-0 bg-indigo-700/60 hover:bg-indigo-700 focus:bg-white rounded-xl text-white focus:text-gray-800 placeholder-indigo-200 transition-all duration-300'
              type="text"
              name='search'
              placeholder='Search...'
            />
            <FaSearch className='absolute left-4 top-3.5 text-indigo-300' />
          </div>
        </div>

        <div className='flex items-center space-x-6'>
          <button className='relative p-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 transition-all duration-300' aria-label="Notifications">
            <FaBell className='text-indigo-200 text-xl' />
            <span className='absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center'>3</span>
          </button>

          <div className='relative' ref={dropdownRef}>
            <div
              className='flex items-center space-x-3 cursor-pointer group'
              onClick={() => setShowDropdown(!showDropdown)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' ? setShowDropdown(!showDropdown) : null)}
            >
              <div className='flex flex-col items-end'>
                <h2 className='text-md font-bold text-white'>{userInfo?.name || 'Unknown'}</h2>
                <span className='text-xs font-medium text-indigo-200 group-hover:text-white transition-colors'>
                  {mapRoleIdToRole(userInfo?.role_id)}
                </span>
              </div>
              <div className='relative'>
                <div className='w-12 h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 p-0.5'>
                  <img
                    className='w-full h-full rounded-xl object-cover'
                    src={userInfo?.avatarUrl || "http://localhost:3000/images/admin.jpg"}
                    alt="User profile"
                  />
                </div>
                <div className='absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-indigo-800' />
              </div>
            </div>

            {showDropdown && (
              <div className='absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-2xl overflow-hidden z-50 transition-all duration-300 transform origin-top-right'>
                <div className='p-4 border-b border-gray-100 bg-gradient-to-r from-indigo-600 to-indigo-700'>
                  <div className='flex items-center space-x-3'>
                    <div className='w-12 h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 p-0.5'>
                      <img
                        className='w-full h-full rounded-xl object-cover'
                        src={userInfo?.avatarUrl || "http://localhost:3000/images/admin.jpg"}
                        alt="User profile"
                      />
                    </div>
                    <div>
                      <h3 className='font-bold text-white'>{userInfo?.name || 'Unknown'}</h3>
                      <p className='text-xs text-indigo-200'>{userInfo?.email || ''}</p>
                    </div>
                  </div>
                </div>

                <div className='py-2'>
                   <button
                      className='flex items-center w-full px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors duration-300'
   onClick={() => { setShowDropdown(false); navigate('/admin/dashboard/profile'); }} >   <FaUser className='text-gray-500 mr-3' />   <span>My Profile</span> </button>

                  <button
                    className='flex items-center w-full px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors duration-300'
                    onClick={() => setShowDropdown(false)}
                  >
                    <FaCog className='text-gray-500 mr-3' />
                    <span>Account Settings</span>
                  </button>
                </div>

                <div className='py-2 border-t border-gray-100'>
                  <button
                    className='flex items-center w-full px-6 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors duration-300'
                    onClick={handleSignOut}
                  >
                    <FaSignOutAlt className='text-gray-500 mr-3' />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
