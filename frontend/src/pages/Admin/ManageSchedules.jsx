import * as Yup from "yup"
import api from "../../services/api";
import { useEffect, useState } from "react";
import { Formik, Form, Field, FieldArray, ErrorMessage } from "formik";
import { Search, Plus, Edit, Power, RefreshCw, X } from "lucide-react";

const sessionSchema = Yup.object({
    startingTime: Yup.string().required("Start time is required"),
    endTime: Yup.string()
        .required("End time is required")
        .test("valid-time", "End time must be later than start time", function(value) {
            const { startingTime } = this.parent;

            if (!startingTime || !value) {
                return true;
            }

            return value > startingTime;
        }),
    slotDuration: Yup.string().required("Slot duration is required")
});

const  createScheduleSchema = Yup.object({
    doctor: Yup.string().required("Please select a doctor"),
    dayOfWeek: Yup.string().required("Please select a day"),
    sessions: Yup.array()
        .of(sessionSchema)
        .min(1, "At least one session is required")
});

const editScheduleSchema = Yup.object({
    dayOfWeek: Yup.string().required("Please select a day"),
    sessions: Yup.array()
        .of(sessionSchema)
        .min(1, "At least one session is required")
});

const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

function ManageSchedules(){

    const [schedules, setSchedules] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState(null);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const fetchData= async ()=>{
        setLoading(true);

        try {
            
            const [scheduleResponse, doctorResponse] = await Promise.all([
                api.get("/schedule/all-schedules-admin"),
                api.get("/doctor/view-doctors-admin")
            ]);

            setSchedules(scheduleResponse.data.schedules || []);
            setDoctors(doctorResponse.data.doctors || []);

        } catch (error) {
            console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to load schedules");
        
        } finally {
            setLoading(false);
        }

    };

    useEffect(()=>{
        fetchData();
    },[]);

    const activeDoctors = doctors.filter((doctor) => {
        return doctor.status === true &&
            doctor.user?.status !== false &&
            doctor.department?.status !== false;
    });

    //search schedule..
    const filteredSchedules = schedules.filter((schedule) =>{
         const doctorName = schedule.doctor?.user?.name || "";
        const departmentName = schedule.doctor?.department?.name || "";
        const day = schedule.dayOfWeek || "";

        return `${doctorName} ${departmentName} ${day}`
        .toLowerCase()
        .includes(search.toLowerCase())
    });

    const availableCount = schedules.filter((schedule) =>schedule.isAvailable === true).length;

    const handleCreateSchedule = async (values ,{resetForm}) =>{
         setSuccessMessage("");
        setErrorMessage("");

        const existingSchedule = schedules.find((schedule) => {
        const doctorId = schedule.doctor?._id || schedule.doctor;

        return doctorId === values.doctor &&
            schedule.dayOfWeek === values.dayOfWeek;
    });

    if(existingSchedule){
        setErrorMessage("Schedule already exists for this doctor on this day. Please edit the existing schedule.");
        return;
    }

        try {
            
            await api.post("/schedule/create-schedule",{
                 doctor: values.doctor,
                dayOfWeek: values.dayOfWeek,
                sessions: values.sessions.map((session) => ({
                    startingTime: session.startingTime,
                    endTime: session.endTime,
                    slotDuration: session.slotDuration
                })),
                isAvailable: true
            });

             setSuccessMessage("Schedule created successfully");
            resetForm();
            setShowForm(false);
            await fetchData();

        } catch (error) {
            console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to create schedule");
        }
    };

    const handleEditSchedule = async (values) =>{
         setSuccessMessage("");
        setErrorMessage("");

        try {
            
            await api.patch(`/schedule/update-schedule/${editingSchedule._id}`,{
                 dayOfWeek: values.dayOfWeek,
                sessions: values.sessions.map((session) => ({
                    startingTime: session.startingTime,
                    endTime: session.endTime,
                    slotDuration: session.slotDuration
                }))
            });

            setSuccessMessage("Schedule updated successfully");
            setEditingSchedule(null);
            await fetchData();

        } catch (error) {
              console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to update schedule");
        }
    };

    const handleScheduleStatus = async (scheduleId) =>{
        setSuccessMessage("");
        setErrorMessage("");

        try {
            
            await api.patch(`/schedule/update-schedule-status/${scheduleId}`);

             setSuccessMessage("Schedule availability updated successfully");
            await fetchData();


        } catch (error) {
            console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to update schedule status")
        }
    };

      const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500";
      const labelClass = "block text-sm font-medium text-gray-700 mb-1";
      const errorClass = "text-sm text-red-500 mt-1";                         

    return(

        <>

            <div className="p-6 space-y-6">

            {/* Page heading */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-semibold text-gray-800">
                        Manage Schedules
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Create and manage doctors' weekly availability
                    </p>
                </div>

                <div className="flex gap-2">

                    <button
                        type="button"
                        onClick={fetchData}
                        className="flex items-center gap-2 border border-gray-300 rounded-lg px-4 py-2 text-sm hover:bg-gray-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setShowForm(!showForm);
                            setSuccessMessage("");
                            setErrorMessage("");
                        }}
                        className="flex items-center gap-2 bg-blue-600 text-white rounded-lg px-4 py-2 text-sm hover:bg-blue-700"
                    >
                        {showForm ? <X size={16} /> : <Plus size={16} />}
                        {showForm ? "Close Form" : "Add Schedule"}
                    </button>

                </div>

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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-sm text-gray-500">Total Schedules</p>
                    <h2 className="text-2xl font-semibold text-gray-800 mt-2">
                        {schedules.length}
                    </h2>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-sm text-gray-500">Available Schedules</p>
                    <h2 className="text-2xl font-semibold text-green-600 mt-2">
                        {availableCount}
                    </h2>
                </div>

            </div>

            {/* Create Schedule Form */}
            {showForm && (
                <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">

                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">
                            Create Schedule
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            Select a doctor, day and working sessions.
                        </p>
                    </div>

                    <Formik
                        initialValues={{
                            doctor: "",
                            dayOfWeek: "",
                            sessions: [
                                {
                                    startingTime: "",
                                    endTime: "",
                                    slotDuration: "20"
                                }
                            ]
                        }}
                        validationSchema={createScheduleSchema}
                        onSubmit={handleCreateSchedule}
                    >
                        {({ isSubmitting, values, errors }) => (
                            <Form className="space-y-5">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                    <div>
                                        <label className={labelClass}>
                                            Select Doctor
                                        </label>

                                        <Field
                                            as="select"
                                            name="doctor"
                                            className={inputClass}
                                        >
                                            <option value="">Select doctor</option>

                                            {activeDoctors.map((doctor) => (
                                                <option key={doctor._id} value={doctor._id}>
                                                    {doctor.user?.name} - {doctor.department?.name}
                                                </option>
                                            ))}
                                        </Field>

                                        <ErrorMessage
                                            name="doctor"
                                            component="div"
                                            className={errorClass}
                                        />

                                        {activeDoctors.length === 0 && (
                                            <p className="text-sm text-orange-600 mt-2">
                                                No active doctors are available.
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Day of Week
                                        </label>

                                        <Field
                                            as="select"
                                            name="dayOfWeek"
                                            className={inputClass}
                                        >
                                            <option value="">Select day</option>

                                            {days.map((day) => (
                                                <option key={day} value={day}>
                                                    {day}
                                                </option>
                                            ))}
                                        </Field>

                                        <ErrorMessage
                                            name="dayOfWeek"
                                            component="div"
                                            className={errorClass}
                                        />
                                    </div>

                                </div>

                                {/* Sessions */}
                                <div className="border-t border-gray-200 pt-5">

                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-medium text-gray-800">
                                            Working Sessions
                                        </h3>
                                    </div>

                                    <FieldArray name="sessions">
                                        {({ push, remove }) => (
                                            <div className="space-y-4">

                                                {values.sessions.map((session, index) => (
                                                    <div
                                                        key={index}
                                                        className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end bg-gray-50 rounded-lg p-4"
                                                    >

                                                        <div>
                                                            <label className={labelClass}>
                                                                Starting Time
                                                            </label>

                                                            <Field
                                                                type="time"
                                                                name={`sessions.${index}.startingTime`}
                                                                className={inputClass}
                                                            />

                                                            <ErrorMessage
                                                                name={`sessions.${index}.startingTime`}
                                                                component="div"
                                                                className={errorClass}
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className={labelClass}>
                                                                Ending Time
                                                            </label>

                                                            <Field
                                                                type="time"
                                                                name={`sessions.${index}.endTime`}
                                                                className={inputClass}
                                                            />

                                                            <ErrorMessage
                                                                name={`sessions.${index}.endTime`}
                                                                component="div"
                                                                className={errorClass}
                                                            />

                                                            <ErrorMessage
                                                                name={`sessions.${index}.endTime`}
                                                                component="div"
                                                                className={errorClass}
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className={labelClass}>
                                                                Slot Duration
                                                            </label>

                                                            <Field
                                                                as="select"
                                                                name={`sessions.${index}.slotDuration`}
                                                                className={inputClass}
                                                            >
                                                                <option value="10">10 minutes</option>
                                                                <option value="15">15 minutes</option>
                                                                <option value="20">20 minutes</option>
                                                                <option value="30">30 minutes</option>
                                                                <option value="45">45 minutes</option>
                                                                <option value="60">60 minutes</option>
                                                            </Field>

                                                            <ErrorMessage
                                                                name={`sessions.${index}.slotDuration`}
                                                                component="div"
                                                                className={errorClass}
                                                            />
                                                        </div>

                                                        <div>
                                                            <button
                                                                type="button"
                                                                disabled={values.sessions.length === 1}
                                                                onClick={() => remove(index)}
                                                                className="w-full border border-red-200 text-red-600 rounded-lg px-3 py-2 hover:bg-red-50 disabled:opacity-40"
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>

                                                    </div>
                                                ))}

                                                {typeof errors.sessions === "string" && (
                                                    <p className={errorClass}>
                                                        {errors.sessions}
                                                    </p>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => push({
                                                        startingTime: "",
                                                        endTime: "",
                                                        slotDuration: "20"
                                                    })}
                                                    className="flex items-center gap-2 text-blue-600 text-sm font-medium hover:text-blue-700"
                                                >
                                                    <Plus size={16} />
                                                    Add Another Session
                                                </button>

                                            </div>
                                        )}
                                    </FieldArray>

                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting || activeDoctors.length === 0}
                                    className="bg-blue-600 text-white rounded-lg px-5 py-2.5 text-sm hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {isSubmitting ? "Creating..." : "Create Schedule"}
                                </button>

                            </Form>
                        )}
                    </Formik>

                </div>
            )}

            {/* Schedule List */}
            <div className="bg-white border border-gray-200 rounded-xl p-5">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">

                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">
                            All Schedules
                        </h2>

                        <p className="text-sm text-gray-500">
                            {schedules.length} schedules found
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search doctor or day..."
                            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                </div>

                {loading ? (
                    <p className="text-center py-8 text-gray-500">
                        Loading schedules...
                    </p>
                ) : filteredSchedules.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">
                        No schedules found
                    </p>
                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm text-left">

                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-3">Doctor</th>
                                    <th className="p-3">Department</th>
                                    <th className="p-3">Day</th>
                                    <th className="p-3">Sessions</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredSchedules.map((schedule) => (

                                    <tr key={schedule._id} className="border-t border-gray-100">

                                        <td className="p-3">
                                            <p className="font-medium text-gray-800">
                                                {schedule.doctor?.user?.name || "Doctor unavailable"}
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {schedule.doctor?.user?.email || ""}
                                            </p>
                                        </td>

                                        <td className="p-3 text-gray-600">
                                            {schedule.doctor?.department?.name || "—"}
                                        </td>

                                        <td className="p-3 text-gray-600 font-medium">
                                            {schedule.dayOfWeek}
                                        </td>

                                        <td className="p-3">
                                            <div className="space-y-1">
                                                {schedule.sessions?.map((session, index) => (
                                                    <p key={index} className="text-gray-600 text-xs">
                                                        {session.startingTime} - {session.endTime}
                                                        <span className="text-gray-400">
                                                            {" "}({session.slotDuration} min)
                                                        </span>
                                                    </p>
                                                ))}
                                            </div>
                                        </td>

                                        <td className="p-3">
                                            <span className={`px-2.5 py-1 rounded-full text-xs ${
                                                schedule.isAvailable
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                            }`}>
                                                {schedule.isAvailable ? "Available" : "Unavailable"}
                                            </span>
                                        </td>

                                        <td className="p-3">
                                            <div className="flex items-center gap-2">

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingSchedule(schedule);
                                                        setSuccessMessage("");
                                                        setErrorMessage("");
                                                    }}
                                                    title="Edit schedule"
                                                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                                                >
                                                    <Edit size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleScheduleStatus(schedule._id)}
                                                    title="Toggle availability"
                                                    className={`p-2 rounded-lg ${
                                                        schedule.isAvailable
                                                            ? "text-red-600 hover:bg-red-50"
                                                            : "text-green-600 hover:bg-green-50"
                                                    }`}
                                                >
                                                    <Power size={17} />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* Edit Schedule */}
            {editingSchedule && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

                    <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">

                        <div className="flex items-center justify-between mb-5">

                            <div>
                                <h2 className="text-lg font-semibold text-gray-800">
                                    Edit Schedule
                                </h2>

                                <p className="text-sm text-gray-500">
                                    {editingSchedule.doctor?.user?.name} – {editingSchedule.dayOfWeek}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditingSchedule(null)}
                                className="p-2 rounded-lg hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <Formik
                            initialValues={{
                                dayOfWeek: editingSchedule.dayOfWeek || "",
                                sessions: editingSchedule.sessions?.map((session) => ({
                                    startingTime: session.startingTime || "",
                                    endTime: session.endTime || "",
                                    slotDuration: String(session.slotDuration || "20")
                                })) || []
                            }}
                            validationSchema={editScheduleSchema}
                            onSubmit={handleEditSchedule}
                            enableReinitialize
                        >
                            {({ isSubmitting, values, errors }) => (
                                <Form className="space-y-5">

                                    <div>
                                        <label className={labelClass}>
                                            Day of Week
                                        </label>

                                        <Field
                                            as="select"
                                            name="dayOfWeek"
                                            className={inputClass}
                                        >
                                            <option value="">Select day</option>

                                            {days.map((day) => (
                                                <option key={day} value={day}>
                                                    {day}
                                                </option>
                                            ))}
                                        </Field>

                                        <ErrorMessage
                                            name="dayOfWeek"
                                            component="div"
                                            className={errorClass}
                                        />
                                    </div>

                                    <FieldArray name="sessions">
                                        {({ push, remove }) => (
                                            <div className="space-y-4">

                                                {values.sessions.map((session, index) => (
                                                    <div
                                                        key={index}
                                                        className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end bg-gray-50 rounded-lg p-4"
                                                    >

                                                        <div>
                                                            <label className={labelClass}>
                                                                Starting Time
                                                            </label>

                                                            <Field
                                                                type="time"
                                                                name={`sessions.${index}.startingTime`}
                                                                className={inputClass}
                                                            />

                                                            <ErrorMessage
                                                                name={`sessions.${index}.startingTime`}
                                                                component="div"
                                                                className={errorClass}
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className={labelClass}>
                                                                Ending Time
                                                            </label>

                                                            <Field
                                                                type="time"
                                                                name={`sessions.${index}.endTime`}
                                                                className={inputClass}
                                                            />

                                                            <ErrorMessage
                                                                name={`sessions.${index}.endTime`}
                                                                component="div"
                                                                className={errorClass}
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className={labelClass}>
                                                                Slot Duration
                                                            </label>

                                                            <Field
                                                                as="select"
                                                                name={`sessions.${index}.slotDuration`}
                                                                className={inputClass}
                                                            >
                                                                <option value="10">10 minutes</option>
                                                                <option value="15">15 minutes</option>
                                                                <option value="20">20 minutes</option>
                                                                <option value="30">30 minutes</option>
                                                                <option value="45">45 minutes</option>
                                                                <option value="60">60 minutes</option>
                                                            </Field>

                                                            <ErrorMessage
                                                                name={`sessions.${index}.slotDuration`}
                                                                component="div"
                                                                className={errorClass}
                                                            />
                                                        </div>

                                                        <div>
                                                            <button
                                                                type="button"
                                                                disabled={values.sessions.length === 1}
                                                                onClick={() => remove(index)}
                                                                className="w-full border border-red-200 text-red-600 rounded-lg px-3 py-2 hover:bg-red-50 disabled:opacity-40"
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>

                                                    </div>
                                                ))}

                                                {typeof errors.sessions === "string" && (
                                                    <p className={errorClass}>
                                                        {errors.sessions}
                                                    </p>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => push({
                                                        startingTime: "",
                                                        endTime: "",
                                                        slotDuration: "20"
                                                    })}
                                                    className="flex items-center gap-2 text-blue-600 text-sm font-medium"
                                                >
                                                    <Plus size={16} />
                                                    Add Another Session
                                                </button>

                                            </div>
                                        )}
                                    </FieldArray>

                                    <div className="flex justify-end gap-3 pt-2">

                                        <button
                                            type="button"
                                            onClick={() => setEditingSchedule(null)}
                                            className="border border-gray-300 rounded-lg px-4 py-2 text-sm hover:bg-gray-50"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="bg-blue-600 text-white rounded-lg px-5 py-2 text-sm hover:bg-blue-700 disabled:opacity-50"
                                        >
                                            {isSubmitting ? "Saving..." : "Save Changes"}
                                        </button>

                                    </div>

                                </Form>
                            )}
                        </Formik>

                    </div>

                </div>
            )}

        </div>

        </>

    )

}

export default ManageSchedules;