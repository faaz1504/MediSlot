import { useEffect, useState } from "react";
import api from "../../services/api";
import { Search, Eye, CheckCircle, XCircle, RefreshCw, X } from "lucide-react";

function ManageAppointments(){

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    //fetch all appointments
    const fetchAppointments = async () =>{
         setLoading(true);
        setErrorMessage("");

        try {
            
            const response = await api.get("/appointment/view-appointments-admin");

            setAppointments(response.data.appointment || []);


        } catch (error) {
             console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to load appointments")
        } finally {
            setLoading(false);
        }
        
    };

    useEffect(()=>{
        fetchAppointments();

    },[]);

    //filter appointments
    const filteredAppointments = appointments.filter((appointment) => {

        const patientName = appointment.patient?.name || "";
        const patientEmail = appointment.patient?.email || "";
        const doctorName = appointment.doctor?.user?.name || "";
        const department = appointment.doctor?.department?.name || "";

        const matchesSearch = `${patientName} ${patientEmail} ${doctorName} ${department}`
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus = statusFilter === "all" ||
            appointment.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const totalAppointments = appointments.length;

    const pendingAppointments = appointments.filter(
        (appointment)=>appointment.status === "pending"
    ).length;

    const confirmedAppointments = appointments.filter(
        (appointment)=>appointment.status === "confirmed"
    ).length;

    const completedAppointments = appointments.filter(
        (appointment)=>appointment.status === "completed"
    ).length;

    const cancelledAppointments = appointments.filter(
        (appointment)=>appointment.status === "cancelled"
    ).length;


    const handleViewDetails = async (appointmentId) =>{

        setErrorMessage("");

        try {
            
             const response = await api.get(`/appointment/appointment/${appointmentId}`);

            setSelectedAppointment(response.data.appointment);

        } catch (error) {
            console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to load appointment details");
        }

    };


    const handleUpdateStatus = async (appointmentId , status) =>{
         setSuccessMessage("");
        setErrorMessage("");

        try {
            
            await api.patch(`/appointment/update-appointment-status/${appointmentId}`, {
                status
            });

            setSuccessMessage(
                status === "confirmed"
                    ? "Appointment confirmed successfully"
                    : "Appointment marked as completed"
            );

            setSelectedAppointment(null);
            await fetchAppointments();


        } catch (error) {
             console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to update appointment status");
        }

    };

    // cancel appointment..
     const handleCancelAppointment = async (appointmentId) => {

        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmCancel) return;

        setSuccessMessage("");
        setErrorMessage("");

        try {

            await api.patch(`/appointment/cancel-appointment/${appointmentId}`);

            setSuccessMessage("Appointment cancelled successfully");

            setSelectedAppointment(null);
            await fetchAppointments();

        } catch (error) {
            console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to cancel appointment");
        }
    };


        const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };


    const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500";

    return (

        <>

            <div className="p-6 space-y-6">

            {/* Page heading */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-semibold text-gray-800">
                        Manage Appointments
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        View and manage all hospital appointments
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchAppointments}
                    className="flex items-center gap-2 border border-gray-300 rounded-lg px-4 py-2 text-sm hover:bg-gray-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {/* Success and error messages */}
            {successMessage && (
                <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 text-sm">
                    {successMessage}
                </div>
            )}

            {errorMessage && (
                <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-sm">
                    {errorMessage}
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">

                <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-sm text-gray-500">Total</p>
                    <h2 className="text-2xl font-semibold text-gray-800 mt-2">
                        {totalAppointments}
                    </h2>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-sm text-gray-500">Pending</p>
                    <h2 className="text-2xl font-semibold text-yellow-600 mt-2">
                        {pendingAppointments}
                    </h2>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-sm text-gray-500">Confirmed</p>
                    <h2 className="text-2xl font-semibold text-blue-600 mt-2">
                        {confirmedAppointments}
                    </h2>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-sm text-gray-500">Completed</p>
                    <h2 className="text-2xl font-semibold text-green-600 mt-2">
                        {completedAppointments}
                    </h2>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-sm text-gray-500">Cancelled</p>
                    <h2 className="text-2xl font-semibold text-red-600 mt-2">
                        {cancelledAppointments}
                    </h2>
                </div>

            </div>

            {/* Appointment list */}
            <div className="bg-white border border-gray-200 rounded-xl p-5">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">

                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">
                            All Appointments
                        </h2>

                        <p className="text-sm text-gray-500">
                            {filteredAppointments.length} appointments found
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">

                        <div className="relative w-full sm:w-64">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search patient or doctor..."
                                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className={inputClass}
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>

                    </div>

                </div>

                {loading ? (
                    <p className="text-center py-8 text-gray-500">
                        Loading appointments...
                    </p>
                ) : filteredAppointments.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">
                        No appointments found
                    </p>
                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">

                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-3">Patient</th>
                                    <th className="p-3">Doctor</th>
                                    <th className="p-3">Department</th>
                                    <th className="p-3">Date</th>
                                    <th className="p-3">Time</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredAppointments.map((appointment) => (

                                    <tr key={appointment._id} className="border-t border-gray-100">

                                        <td className="p-3">
                                            <p className="font-medium text-gray-800">
                                                {appointment.patient?.name || "Patient unavailable"}
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {appointment.patient?.email || ""}
                                            </p>
                                        </td>

                                        <td className="p-3 text-gray-600">
                                            {appointment.doctor?.user?.name || "Doctor unavailable"}
                                        </td>

                                        <td className="p-3 text-gray-600">
                                            {appointment.doctor?.department?.name || "—"}
                                        </td>

                                        <td className="p-3 text-gray-600">
                                            {formatDate(appointment.appointmentDate)}
                                        </td>

                                        <td className="p-3 text-gray-600">
                                            {appointment.startingTime} - {appointment.endTime}
                                        </td>

                                        <td className="p-3">
                                            <span className={`px-2.5 py-1 rounded-full text-xs ${
                                                appointment.status === "pending"
                                                    ? "bg-yellow-100 text-yellow-700"
                                                    : appointment.status === "confirmed"
                                                    ? "bg-blue-100 text-blue-700"
                                                    : appointment.status === "completed"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                            }`}>
                                                {appointment.status}
                                            </span>
                                        </td>

                                        <td className="p-3">
                                            <div className="flex items-center gap-2">

                                                <button
                                                    type="button"
                                                    onClick={() => handleViewDetails(appointment._id)}
                                                    title="View details"
                                                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {appointment.status === "pending" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleUpdateStatus(appointment._id, "confirmed")}
                                                        title="Confirm appointment"
                                                        className="p-2 rounded-lg text-green-600 hover:bg-green-50"
                                                    >
                                                        <CheckCircle size={17} />
                                                    </button>
                                                )}

                                                {appointment.status === "confirmed" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleUpdateStatus(appointment._id, "completed")}
                                                        title="Mark as completed"
                                                        className="p-2 rounded-lg text-green-600 hover:bg-green-50"
                                                    >
                                                        <CheckCircle size={17} />
                                                    </button>
                                                )}

                                                {(appointment.status === "pending" || appointment.status === "confirmed") && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCancelAppointment(appointment._id)}
                                                        title="Cancel appointment"
                                                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                                    >
                                                        <XCircle size={17} />
                                                    </button>
                                                )}

                                            </div>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* Appointment details modal */}
            {selectedAppointment && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

                    <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">

                        <div className="flex items-center justify-between mb-5">

                            <div>
                                <h2 className="text-lg font-semibold text-gray-800">
                                    Appointment Details
                                </h2>

                                <p className="text-xs text-gray-500 mt-1">
                                    ID: {selectedAppointment._id}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedAppointment(null)}
                                className="p-2 rounded-lg hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                            <div>
                                <h3 className="font-medium text-gray-800 mb-3">
                                    Patient Information
                                </h3>

                                <p className="text-sm text-gray-600">
                                    Name: {selectedAppointment.patient?.name || "—"}
                                </p>

                                <p className="text-sm text-gray-600 mt-2">
                                    Email: {selectedAppointment.patient?.email || "—"}
                                </p>

                                <p className="text-sm text-gray-600 mt-2">
                                    Phone: {selectedAppointment.patient?.phone || "—"}
                                </p>
                            </div>

                            <div>
                                <h3 className="font-medium text-gray-800 mb-3">
                                    Doctor Information
                                </h3>

                                <p className="text-sm text-gray-600">
                                    Name: {selectedAppointment.doctor?.user?.name || "—"}
                                </p>

                                <p className="text-sm text-gray-600 mt-2">
                                    Department: {selectedAppointment.doctor?.department?.name || "—"}
                                </p>

                                <p className="text-sm text-gray-600 mt-2">
                                    Specialization: {selectedAppointment.doctor?.specialization || "—"}
                                </p>

                                <p className="text-sm text-gray-600 mt-2">
                                    Consultation Fee: ₹{selectedAppointment.doctor?.consultationFee ?? "—"}
                                </p>
                            </div>

                        </div>

                        <div className="border-t border-gray-200 mt-5 pt-5">

                            <h3 className="font-medium text-gray-800 mb-3">
                                Appointment Information
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                <p className="text-sm text-gray-600">
                                    Date: {formatDate(selectedAppointment.appointmentDate)}
                                </p>

                                <p className="text-sm text-gray-600">
                                    Day: {selectedAppointment.schedule?.dayOfWeek || "—"}
                                </p>

                                <p className="text-sm text-gray-600">
                                    Starting Time: {selectedAppointment.startingTime}
                                </p>

                                <p className="text-sm text-gray-600">
                                    Ending Time: {selectedAppointment.endTime}
                                </p>

                                <p className="text-sm text-gray-600">
                                    Status: {selectedAppointment.status}
                                </p>

                            </div>

                            <div className="mt-4">
                                <p className="text-sm font-medium text-gray-700">
                                    Reason for appointment
                                </p>

                                <p className="text-sm text-gray-600 mt-1">
                                    {selectedAppointment.reason || "—"}
                                </p>
                            </div>

                        </div>

                        {(selectedAppointment.status === "pending" || selectedAppointment.status === "confirmed") && (
                            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 mt-5 pt-5">

                                {selectedAppointment.status === "pending" && (
                                    <button
                                        type="button"
                                        onClick={() => handleUpdateStatus(selectedAppointment._id, "confirmed")}
                                        className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm hover:bg-blue-700"
                                    >
                                        Confirm Appointment
                                    </button>
                                )}

                                {selectedAppointment.status === "confirmed" && (
                                    <button
                                        type="button"
                                        onClick={() => handleUpdateStatus(selectedAppointment._id, "completed")}
                                        className="bg-green-600 text-white rounded-lg px-4 py-2 text-sm hover:bg-green-700"
                                    >
                                        Mark Completed
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => handleCancelAppointment(selectedAppointment._id)}
                                    className="bg-red-600 text-white rounded-lg px-4 py-2 text-sm hover:bg-red-700"
                                >
                                    Cancel Appointment
                                </button>

                            </div>
                        )}

                    </div>

                </div>
            )}

        </div>

        </>

    )

}

export default ManageAppointments;