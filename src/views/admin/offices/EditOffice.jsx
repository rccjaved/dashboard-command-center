import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    get_single_office,
    update_office,
    get_regions,
    messageClear
} from "../../../store/Reducers/officesReducer";
import { useParams, useNavigate } from "react-router-dom";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../../utils/utils";

export default function EditOffice() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();

    const {
        currentOffice,
        loadingSingle,
        updating,
        successMessage,
        errorMessage,
        regions
    } = useSelector(s => s.offices);

    const [form, setForm] = useState({
        region_id: "",
        name: "",
        address: "",
        lat: "",
        lng: ""
    });

    // Load office data
    useEffect(() => {
        dispatch(get_single_office(id));
        dispatch(get_regions());
    }, [dispatch, id]);

    // Populate form when data arrives
    useEffect(() => {
        if (currentOffice) {
            setForm({
                region_id: currentOffice.region_id,
                name: currentOffice.name,
                address: currentOffice.address || "",
                lat: currentOffice.lat || "",
                lng: currentOffice.lng || ""
            });
        }
    }, [currentOffice]);

    // Handle update success
    // Replace the success useEffect
    useEffect(() => {
        if (successMessage) {
            // alert(successMessage);
            dispatch(messageClear());
            // Redirect to the correct path
            navigate("/admin/dashboard/regional-offices");
        }
        if (errorMessage) {
            alert(errorMessage);
            dispatch(messageClear());
        }
    }, [successMessage, errorMessage, dispatch, navigate]);

    const onSubmit = e => {
        e.preventDefault();
        dispatch(update_office({ id, ...form }));
    };

    if (loadingSingle) {
        return <div className="py-8 text-center"><PropagateLoader cssOverride={overrideStyle} /></div>;
    }

    if (!currentOffice && !loadingSingle) {
        return <div className="text-center py-8">Office not found</div>;
    }

    return (
        <div className="px-4 py-6 max-w-md mx-auto">
            <h1 className="text-2xl mb-4">Edit Office #{id}</h1>
            <form onSubmit={onSubmit} className="space-y-4">
                <div>
                    <label className="block mb-1">Region ID</label>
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
                <button
                    type="submit"
                    disabled={updating}
                    className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                >
                    {updating ? (
                        <PropagateLoader size={8} cssOverride={overrideStyle} />
                    ) : (
                        "Save Changes"
                    )}
                </button>
            </form>
        </div>
    );
}