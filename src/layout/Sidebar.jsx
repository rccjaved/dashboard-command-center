// src/layout/Sidebar.jsx
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getNav } from '../navigation/index';
import { useDispatch, useSelector } from "react-redux";
import { BiLogOutCircle } from "react-icons/bi";
import { FaChevronRight } from "react-icons/fa";

const Sidebar = ({ showSidebar, setShowSidebar }) => {
  const dispatch = useDispatch();
  const { role } = useSelector(state => state.auth);
  const { pathname } = useLocation();
  const [allNav, setAllNav] = useState([]);
  const [expandedGroups, setExpandedGroups] = useState({});

  useEffect(() => {
    const navs = getNav(role);
    setAllNav(navs);

    // Initialize expanded groups
    const groups = {};
    navs.forEach(nav => {
      if (nav.group) {
        groups[nav.group] = pathname.includes(nav.group.toLowerCase().replace(' ', '-'));
      }
    });
    setExpandedGroups(groups);
  }, [role, pathname]);

  // Group navigation items
  const groupedNav = allNav.reduce((acc, item) => {
    const group = item.group || 'General';
    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group].push(item);
    return acc;
  }, {});

  const toggleGroup = (group) => {
    setExpandedGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  return (
    <>
      <div
        onClick={() => setShowSidebar(false)}
        className={`fixed duration-200 ${!showSidebar ? 'invisible' : 'visible'} w-screen h-screen bg-black/20 backdrop-blur-sm top-0 left-0 z-40`}
      ></div>

      <div className={`w-[260px] fixed bg-gradient-to-b from-indigo-900 to-indigo-950 z-50 top-0 h-screen shadow-[0_0_25px_0_rgba(0,0,0,0.3)] transition-all duration-300 ${showSidebar ? 'left-0' : '-left-[260px] lg:left-0'}`}>
        {/* Sidebar Header */}
        <div className='h-[70px] flex justify-center items-center border-b border-indigo-800'>
          <div className='flex flex-col items-center'>
            <div className='bg-indigo-800/50 rounded-xl p-2'>
              <h1 className='text-2xl font-bold text-white tracking-tight'>Command Center</h1>
            </div>
            <div className='text-xs text-indigo-300 mt-1'>Administration Panel</div>
          </div>
        </div>

        {/* Navigation */}
        <div className='px-3 py-5 h-[calc(100vh-140px)] overflow-y-auto custom-scrollbar'>
          {Object.entries(groupedNav).map(([group, items], i) => (
            <div key={i} className='mb-6'>
              <div
                className='flex justify-between items-center mb-2 px-3 py-2 text-indigo-300 hover:text-white cursor-pointer transition-colors'
                onClick={() => toggleGroup(group)}
              >
                <div className='flex items-center'>
                  <span className='font-semibold text-sm uppercase tracking-wider'>{group}</span>
                </div>
                <FaChevronRight
                  className={`text-xs transition-transform duration-300 ${expandedGroups[group] ? 'transform rotate-90' : ''}`}
                />
              </div>

              {expandedGroups[group] && (
                <ul>
                  {items.map((n, j) => (
                    <li key={j} className='mb-1'>
                      <Link
                        to={n.path}
                        className={`${pathname === n.path
                          ? 'bg-indigo-600 text-white shadow-lg'
                          : 'text-indigo-200 hover:bg-indigo-800/50 hover:text-white'} 
                          flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300`}
                        onClick={() => setShowSidebar(false)}
                      >
                        <span className='text-lg text-indigo-300'>{n.icon}</span>
                        <span className='font-medium'>{n.title}</span>
                        {n.badge && (
                          <span className='ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full'>
                            {n.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className='absolute bottom-0 w-full border-t border-indigo-800 bg-indigo-950/80 p-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='w-10 h-10 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 p-0.5'>
                <img
                  className='w-full h-full rounded-xl object-cover'
                  src="http://localhost:3000/images/admin.jpg"
                  alt="User profile"
                />
              </div>
              <div>
                <h3 className='text-sm font-semibold text-white'>Admin User</h3>
                <p className='text-xs text-indigo-300'>Administrator</p>
              </div>
            </div>
            <button className='text-indigo-300 hover:text-white transition-colors'>
              <BiLogOutCircle className='text-xl' />
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #4f46e5;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #6366f1;
        }
      `}</style>
    </>
  );
};

export default Sidebar;