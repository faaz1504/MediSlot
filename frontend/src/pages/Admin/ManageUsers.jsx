import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../../services/api";

function ManageUsers() {

    const {user:adminUser} = useSelector((state) => state.auth);

    const [users,setUsers] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    //filter users state..
    const [search,setSearch] = useState("");
    const [roleFilter,setRoleFilter] = useState("all");
    const [statusFilter,setStatusFilter] = useState("all");

    //user actions state..
    const [updatingId,setUpdatingId] = useState(null);
    const [actionError,setActionError] = useState("");
    const [actionSuccess,setActionSuccess] = useState("");

    //fetch all users..
    useEffect(() => {

        const fetchUsers = async() => {

            try {

                const response = await api.get("/user/all");

                setUsers(response.data.users || []);

            } catch(error) {
                console.error(error);

                setError(
                    error.response?.data?.message || "Failed to load users"
                );

            } finally {
                setLoading(false);
            }

        };

        fetchUsers();

    },[]);

    //filter users..
    const filteredUsers = users.filter((user) => {

        const searchValue = search.toLowerCase();

        const matchesSearch =
            user.name?.toLowerCase().includes(searchValue) ||
            user.email?.toLowerCase().includes(searchValue);

        const matchesRole =
            roleFilter === "all" || user.role === roleFilter;

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && user.status === true) ||
            (statusFilter === "inactive" && user.status === false);

        return matchesSearch && matchesRole && matchesStatus;

    });

    //update user role..
    const handleUpdateRole = async(userId,newRole) => {

        const selectedUser = users.find((item) => item._id === userId);

        if(!selectedUser || selectedUser.role === newRole){
            return;
        }

        if(userId === adminUser?._id){
            setActionError("You cannot change your own admin role.");
            return;
        }

        const confirmUpdate = window.confirm(
            `Are you sure you want to change ${selectedUser.name}'s role to ${newRole}?`
        );

        if(!confirmUpdate){
            return;
        }

        try {

            setUpdatingId(userId);
            setActionError("");
            setActionSuccess("");

            const response = await api.patch(
                `/user/update-role/${userId}`,
                {
                    role:newRole
                }
            );

            setUsers((previousUsers) =>
                previousUsers.map((item) =>
                    item._id === userId
                        ? {...item,...response.data.user}
                        : item
                )
            );

            setActionSuccess(
                response.data.message || "User role updated successfully"
            );

        } catch(error) {
            console.error(error);

            setActionError(
                error.response?.data?.message || "Failed to update user role"
            );

        } finally {
            setUpdatingId(null);
        }

    };

    //update user status..
    const handleUpdateStatus = async(userId) => {

        const selectedUser = users.find((item) => item._id === userId);

        if(!selectedUser){
            return;
        }

        if(userId === adminUser?._id){
            setActionError("You cannot change your own account status.");
            return;
        }

        const action = selectedUser.status ? "deactivate" : "activate";

        const confirmUpdate = window.confirm(
            `Are you sure you want to ${action} ${selectedUser.name}'s account?`
        );

        if(!confirmUpdate){
            return;
        }

        try {

            setUpdatingId(userId);
            setActionError("");
            setActionSuccess("");

            const response = await api.patch(
                `/user/update-status/${userId}`
            );

            setUsers((previousUsers) =>
                previousUsers.map((item) =>
                    item._id === userId
                        ? {
                            ...item,
                            ...response.data.user,
                            status: response.data.user?.status ?? !item.status
                        }
                        : item
                )
            );

            setActionSuccess(
                response.data.message || "User status updated successfully"
            );

        } catch(error) {
            console.error(error);

            setActionError(
                error.response?.data?.message || "Failed to update user status"
            );

        } finally {
            setUpdatingId(null);
        }

    };

    if(loading){
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <h2 className="text-xl font-semibold text-blue-600">
                    Loading users...
                </h2>
            </div>
        );
    }

    return(

        <div className="min-h-screen bg-slate-50 py-12 px-6">

            <div className="max-w-6xl mx-auto">

                {/* Page Heading */}

                <div className="mb-8">

                    <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                        MediSlot / Manage Users
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        Manage Users
                    </h1>

                    <p className="text-slate-500 mt-2">
                        View and manage registered users and their account access.
                    </p>

                </div>

                {/* Error */}

                {error && (

                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
                        {error}
                    </div>

                )}

                {!error && (

                    <>

                        {/* User Statistics */}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                                <p className="text-sm text-slate-500">
                                    Total Users
                                </p>

                                <h2 className="text-3xl font-bold text-blue-600 mt-3">
                                    {users.length}
                                </h2>

                            </div>

                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                                <p className="text-sm text-slate-500">
                                    Patients
                                </p>

                                <h2 className="text-3xl font-bold text-teal-600 mt-3">
                                    {users.filter((item) => item.role === "patient").length}
                                </h2>

                            </div>

                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                                <p className="text-sm text-slate-500">
                                    Doctors
                                </p>

                                <h2 className="text-3xl font-bold text-green-600 mt-3">
                                    {users.filter((item) => item.role === "doctor").length}
                                </h2>

                            </div>

                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                                <p className="text-sm text-slate-500">
                                    Admins
                                </p>

                                <h2 className="text-3xl font-bold text-purple-600 mt-3">
                                    {users.filter((item) => item.role === "admin").length}
                                </h2>

                            </div>

                        </div>

                        {/* Action Messages */}

                        {actionError && (

                            <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-5">
                                {actionError}
                            </div>

                        )}

                        {actionSuccess && (

                            <div className="bg-green-50 text-green-600 p-4 rounded-xl mb-5">
                                {actionSuccess}
                            </div>

                        )}

                        {/* Search and Filters */}

                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 mb-6">

                            <h2 className="text-xl font-bold text-slate-800 mb-5">
                                All Users
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                                <div>

                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Search Users
                                    </label>

                                    <input
                                        type="text"
                                        placeholder="Search by name or email"
                                        value={search}
                                        onChange={(e)=>setSearch(e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                    />

                                </div>

                                <div>

                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Filter by Role
                                    </label>

                                    <select
                                        value={roleFilter}
                                        onChange={(e)=>setRoleFilter(e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="all">All Roles</option>
                                        <option value="patient">Patient</option>
                                        <option value="doctor">Doctor</option>
                                        <option value="admin">Admin</option>
                                    </select>

                                </div>

                                <div>

                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Filter by Status
                                    </label>

                                    <select
                                        value={statusFilter}
                                        onChange={(e)=>setStatusFilter(e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="all">All Status</option>
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>

                                </div>

                            </div>

                            <p className="text-sm text-slate-500 mt-4">
                                Showing {filteredUsers.length} of {users.length} users
                            </p>

                        </div>

                        {/* Users List */}

                        {filteredUsers.length === 0 ? (

                            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

                                <h2 className="text-xl font-bold text-slate-800">
                                    No Users Found
                                </h2>

                                <p className="text-slate-500 mt-2">
                                    No users match your search or selected filters.
                                </p>

                            </div>

                        ) : (

                            <div className="space-y-5">

                                {filteredUsers.map((item)=>(

                                    <div
                                        key={item._id}
                                        className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6"
                                    >

                                        {/* User Information */}

                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">

                                            <div>

                                                <h3 className="text-lg font-bold text-slate-800">
                                                    {item.name}
                                                </h3>

                                                <p className="text-sm text-slate-500 mt-1">
                                                    {item.email}
                                                </p>

                                                <p className="text-sm text-slate-500 mt-1">
                                                    {item.phone || "Phone not provided"}
                                                </p>

                                            </div>

                                            <div className="flex flex-wrap gap-2">

                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                                                    item.role === "admin"
                                                        ? "bg-purple-50 text-purple-600"
                                                        : item.role === "doctor"
                                                        ? "bg-blue-50 text-blue-600"
                                                        : "bg-teal-50 text-teal-600"
                                                }`}>
                                                    {item.role}
                                                </span>

                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    item.status
                                                        ? "bg-green-50 text-green-600"
                                                        : "bg-red-50 text-red-600"
                                                }`}>
                                                    {item.status ? "Active" : "Inactive"}
                                                </span>

                                            </div>

                                        </div>

                                        <div className="border-t border-slate-100 mt-5 pt-5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">

                                            {/* Update Role */}

                                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">

                                                <label className="text-sm font-medium text-slate-600">
                                                    Change Role
                                                </label>

                                                <select
                                                    value={item.role}
                                                    onChange={(e)=>handleUpdateRole(item._id,e.target.value)}
                                                    disabled={
                                                        updatingId !== null ||
                                                        item._id === adminUser?._id
                                                    }
                                                    className="border border-slate-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                                                >
                                                    <option value="patient">Patient</option>
                                                    <option value="doctor">Doctor</option>
                                                    <option value="admin">Admin</option>
                                                </select>

                                            </div>

                                            {/* Update Status */}

                                            <button
                                                type="button"
                                                onClick={()=>handleUpdateStatus(item._id)}
                                                disabled={
                                                    updatingId !== null ||
                                                    item._id === adminUser?._id
                                                }
                                                className={`px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-50 ${
                                                    item.status
                                                        ? "bg-red-50 text-red-600 hover:bg-red-100"
                                                        : "bg-green-50 text-green-600 hover:bg-green-100"
                                                }`}
                                            >
                                                {updatingId === item._id
                                                    ? "Updating..."
                                                    : item.status
                                                    ? "Deactivate User"
                                                    : "Activate User"}
                                            </button>

                                        </div>

                                        {item._id === adminUser?._id && (

                                            <p className="text-xs text-slate-400 mt-3">
                                                Your own admin role and account status cannot be changed here.
                                            </p>

                                        )}

                                    </div>

                                ))}

                            </div>

                        )}

                    </>

                )}

            </div>

        </div>

    )

}
export default ManageUsers;