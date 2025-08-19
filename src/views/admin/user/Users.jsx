import React, { useEffect, useState } from 'react';
import { FaEye, FaEdit } from "react-icons/fa";
import { Link } from 'react-router-dom';
import Pagination from '../../Pagination';
import { useDispatch, useSelector } from 'react-redux';
import { get_user, messageClear } from '../../../store/Reducers/userReducer';
import toast from 'react-hot-toast';

const Users = () => {
    const dispatch = useDispatch();
    const [currentPage, setCurrentPage] = useState(1);
    const [searchValue, setSearchValue] = useState('');
    const [perPage, setPerPage] = useState(5);
    const { myUsers, totalUser, loader, successMessage, errorMessage } = useSelector(state => state.user);

    // Determine badge color based on status string
    const getStatusClass = (status) => {
        const s = String(status).toLowerCase();
        return s === 'active' ? 'bg-green-500' : 'bg-red-500';
    };

    useEffect(() => {
        const obj = { perPage, page: currentPage, searchValue };
        dispatch(get_user(obj));
    }, [searchValue, currentPage, perPage, dispatch]);

    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage);
            dispatch(messageClear());
        }
        if (errorMessage) {
            toast.error(errorMessage);
            dispatch(messageClear());
        }
    }, [successMessage, errorMessage, dispatch]);

    return (
        <div className='px-2 lg:px-7 pt-5'>
            <div className="flex items-center justify-between mb-3">
                <h1 className="text-[20px] font-bold">Users</h1>
            </div>

            <div className='w-full p-4 bg-[#6a5fdf] rounded-md'>
                <div className='flex justify-between items-center mb-4'>
                    <select 
                        onChange={(e) => setPerPage(parseInt(e.target.value))} 
                        className='px-4 py-2 focus:border-indigo-500 outline-none bg-[#6a5fdf] border border-slate-700 rounded-md text-[#d0d2d6]'
                        value={perPage}
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                    </select>
                    <input 
                        onChange={e => setSearchValue(e.target.value)} 
                        value={searchValue} 
                        className='px-4 py-2 focus:border-indigo-500 outline-none bg-[#6a5fdf] border border-slate-700 rounded-md text-[#d0d2d6]' 
                        type="text" 
                        placeholder='Search Users...' 
                    />
                </div>

                <div className='relative overflow-x-auto'>
                    <table className='w-full text-sm text-left text-[#d0d2d6]'>
                        <thead className='text-sm uppercase border-b border-slate-700'>
                            <tr>
                                <th className='py-3 px-4'>ID</th>
                                <th className='py-3 px-4'>Email</th>
                                <th className='py-3 px-4'>Phone</th>
                                <th className='py-3 px-4'>Status</th>
                                <th className='py-3 px-4'>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loader ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-4">Loading users...</td>
                                </tr>
                            ) : myUsers.length > 0 ? (
                                myUsers.map(u => (
                                    <tr key={u.id} className='border-b border-slate-700'>
                                        <td className='py-3 px-4'>{u.id}</td>
                                        <td className='py-3 px-4'>{u.email || <span className="italic text-gray-400">No Email</span>}</td>
                                        <td className='py-3 px-4'>{u.phone || <span className="italic text-gray-400">No Phone</span>}</td>
                                        <td className='py-3 px-4'>
                                            <span className={`px-2 py-1 rounded text-white ${getStatusClass(u.status)}`}>
                                                {String(u.status).charAt(0).toUpperCase() + String(u.status).slice(1)}
                                            </span>
                                        </td>
                                        <td className='py-3 px-4'>
                                            <div className='flex gap-4'>
                                                <Link to={`/admin/dashboard/users/view/${u.id}`} className='p-2 bg-purple-500 rounded hover:shadow-lg'>
                                                    <FaEye />
                                                </Link>
                                                <Link to={`/admin/dashboard/users/edit/${u.id}`} className='p-2 bg-blue-500 rounded hover:shadow-lg'>
                                                    <FaEdit />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="text-center py-4">No users found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {myUsers.length > 0 && (
                    <div className='w-full flex justify-end mt-4'>
                        <Pagination
                            pageNumber={currentPage}
                            setPageNumber={setCurrentPage}
                            totalItem={totalUser}
                            perPage={perPage}
                            showItem={5}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default Users;
