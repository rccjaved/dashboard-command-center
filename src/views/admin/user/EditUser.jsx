import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { update_user, user_detail, messageClear } from '../../../store/Reducers/userReducer';
import toast from 'react-hot-toast';
import { PropagateLoader } from 'react-spinners';
import { overrideStyle } from '../../../utils/utils';

const EditUser = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { Id } = useParams();
    const { user, successMessage, errorMessage, updating, loader } = useSelector(state => state.user);
    const [loading, setLoading] = useState(true);
    const [state, setState] = useState({
        name: '', // Added name field
        email: '',
        phone: '',
        status: '',
    });

    useEffect(() => {
        dispatch(user_detail(Id));
    }, [Id, dispatch]);

    useEffect(() => {
        if (user && user.id == Id) {
            setState({
                name: user.name, // Populate name
                email: user.email,
                phone: user.phone,
                status: user.status,
            });
            setLoading(false);
        }
    }, [user, Id]);

    useEffect(() => {
        if (successMessage) {
            toast.success(successMessage);
            dispatch(messageClear());
            navigate('/admin/dashboard/users');
        }
        if (errorMessage) {
            toast.error(errorMessage);
            dispatch(messageClear());
        }
    }, [successMessage, errorMessage, dispatch, navigate]);

    const handleChange = e => {
        const { name, value } = e.target;
        setState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = e => {
        e.preventDefault();
        dispatch(update_user({ Id, data: state }));
    };

    return (
        <div className="px-2 lg:px-7 pt-5">
            <div className="w-full p-4 bg-[#6a5fdf] rounded-md">
                <div className="flex justify-between items-center pb-4">
                    <h1 className="text-[#d0d2d6] text-xl font-semibold">Edit User</h1>
                    <Link to="/admin/dashboard/users" className="bg-blue-500 hover:shadow-blue-500/50 hover:shadow-lg text-white rounded-sm px-7 py-2">
                        All Users
                    </Link>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="flex flex-col mb-3 md:flex-row gap-4 text-[#d0d2d6]">
                        <div className="flex flex-col w-full gap-1">
                            <label htmlFor="name"> Name</label>
                            <input
                                name="name"
                                type="text"
                                value={state.name}
                                onChange={handleChange}
                                className="px-4 py-2 bg-white border border-slate-700 rounded-md text-[#6a5fdf] focus:border-indigo-500 outline-none"
                            />
                        </div>
                        <div className="flex flex-col w-full gap-1">
                            <label htmlFor="city">Email</label>
                            <input
                                name="email"
                                type="email"
                                value={state.email}
                                onChange={handleChange}
                                className="px-4 py-2 bg-white border border-slate-700 rounded-md text-[#6a5fdf] focus:border-indigo-500 outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col mb-3 md:flex-row gap-4 text-[#d0d2d6]">
                        <div className="flex flex-col w-full gap-1">
                            <label htmlFor="phone">Phone</label>
                            <input
                                name="phone"
                                type="tel"
                                value={state.phone}
                                onChange={handleChange}
                                className="px-4 py-2 bg-white border border-slate-700 rounded-md text-[#6a5fdf] focus:border-indigo-500 outline-none"
                            />
                        </div>

                        <div className="flex flex-col w-full gap-1">
                            <label htmlFor="status">Status</label>
                            <select
                                name="status"
                                value={state.status}
                                onChange={handleChange}
                                className="px-4 py-2 bg-white border border-slate-700 rounded-md text-[#6a5fdf] focus:border-indigo-500 outline-none"
                            >
                                {/* Fixed: Use string literals */}
                                <option value="active">Active</option>
                                <option value="inactive">InActive</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={updating}
                        className="bg-blue-500 w-[280px] py-2 rounded-md text-white hover:shadow-lg mb-3"
                    >
                        {updating ? <PropagateLoader color="#fff" cssOverride={overrideStyle} /> : 'Update User'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default EditUser;