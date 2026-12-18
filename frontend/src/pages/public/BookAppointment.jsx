import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "../../services/api";


//validation schema
const appointmentValidationSchema = Yup.object({
    reason: Yup.string()
        .trim()
        .required("Please provide a reason for appointment")
});

function BookAppointment() {

    const {id} = useParams();

    //doctor states..
    const [doctor,setDoctor] = useState(null);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    //appointment states..
    const [selectedDate,setSelectedDate] = useState("");
    const [availableSlots,setAvailableSlots] = useState([]);
    const [selectedSlot,setSelectedSlot] = useState(null);
    const [selectedSchedule,setSelectedSchedule] = useState("");

    const [slotsLoading,setSlotsLoading] = useState(false);
    const [slotsError,setSlotsError] = useState("");
    const [slotsMessage,setSlotsMessage] = useState("");

    const [bookingError,setBookingError] = useState("");
    const [bookingSuccess,setBookingSuccess] = useState("");

    //doctor fetch..
    useEffect(() => {

        const fetchDoctor = async() => {

            try {

                const response = await api.get(`/doctor/view-doctor-profile/${id}`);

                setDoctor(response.data.doctor);

            } catch(error) {
                console.error(error);

                setError(
                    error.response?.data?.message || "Failed to load doctor details"
                );

            } finally {
                setLoading(false);
            }

        };

        fetchDoctor();

    },[id]);

    //available slots fetch..
    useEffect(() => {

        if(!selectedDate) {
            setAvailableSlots([]);
            setSelectedSlot(null);
            setSelectedSchedule("");
            setSlotsLoading(false);
            setSlotsError("");
            setSlotsMessage("");
            return;
        }

        let isActive = true;

        const fetchAvailableSlots = async() => {

            try {

                setSlotsLoading(true);
                setSlotsError("");
                setSlotsMessage("");
                setAvailableSlots([]);
                setSelectedSlot(null);
                setSelectedSchedule("");

                const response = await api.get(
                    `/appointment/available-slots/${id}`,
                    {
                        params: {
                            date: selectedDate
                        }
                    }
                );

                if(isActive) {

                    const slots = response.data.availableSlots || [];

                    setAvailableSlots(slots);
                    setSelectedSchedule(response.data.schedule || "");

                    if(slots.length === 0) {
                        setSlotsMessage(
                            response.data.message === "Available slots fetched successfully"
                                ? "No available slots for this date."
                                : response.data.message || "No available slots for this date."
                        );
                    }

                }

            } catch(error) {
                console.error(error);

                if(isActive) {
                    setSlotsError(
                        error.response?.data?.message || "Failed to load available slots"
                    );
                }

            } finally {
                if(isActive) {
                    setSlotsLoading(false);
                }
            }

        };

        fetchAvailableSlots();

        return () => {
            isActive = false;
        };

    },[id,selectedDate]);

    //appointment form..
    const appointmentFormik = useFormik({

        initialValues: {
            reason: ""
        },

        validationSchema: appointmentValidationSchema,

        onSubmit: async(values,{resetForm}) => {

            try {

                setBookingError("");
                setBookingSuccess("");

                const response = await api.post("/appointment/book-appointment",{

                    doctor: id,
                    schedule: selectedSchedule,
                    appointmentDate: selectedDate,
                    startingTime: selectedSlot.startingTime,
                    reason: values.reason.trim()

                });

                setBookingSuccess(
                    response.data.message || "Appointment booked successfully"
                );

                setAvailableSlots((prev) =>
                    prev.filter((slot) =>
                        slot.startingTime !== selectedSlot.startingTime
                    )
                );

                setSelectedSlot(null);

                resetForm();

            } catch(error) {
                console.error(error);

                setBookingError(
                    error.response?.data?.message || "Appointment booking failed"
                );

            }

        }

    });

    //current date..
    const currentDate = new Date();

    const today = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2,"0")}-${String(currentDate.getDate()).padStart(2,"0")}`;

    if(loading) {
        return <div className="text-center p-10">Loading appointments...</div>;
    }

    if(error || !doctor) {
        return <div className="text-center p-10 text-red-500">{error || "Doctor not found"}</div>;
    }

    return(

        <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4 sm:px-6">

            <div className="max-w-4xl mx-auto">

                <div className="mb-8">

                    <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                        MediSlot / Book Appointment
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        Book Your Appointment
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Select your preferred date and time to book an appointment.
                    </p>

                </div>

                {/* Doctor Information */}

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">

                    <h2 className="text-xl font-bold text-slate-800">
                        {doctor.user?.name}
                    </h2>

                    <p className="text-slate-500 mt-1">
                        {doctor.specialization} - {doctor.department?.name}
                    </p>

                    <p className="text-blue-600 font-bold mt-3">
                        Consultation Fee: ₹{doctor.consultationFee}
                    </p>

                </div>

                {/* Appointment Booking */}

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

                    <h2 className="text-xl font-bold text-slate-800 mb-6">
                        Select Appointment Details
                    </h2>

                    {/* Date Selection */}

                    <div className="mb-6">

                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Select Appointment Date
                        </label>

                        <input
                            type="date"
                            min={today}
                            value={selectedDate}
                            onChange={(e) => {
                                setSelectedDate(e.target.value);
                                setBookingError("");
                                setBookingSuccess("");
                            }}
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                    </div>

                    {/* Available Slots */}

                    {selectedDate && (

                        <div className="mb-6">

                            <h3 className="font-semibold text-slate-800 mb-4">
                                Available Time Slots
                            </h3>

                            {slotsLoading ? (

                                <p className="text-blue-600 text-sm">
                                    Loading available slots...
                                </p>

                            ) : slotsError ? (

                                <p className="text-red-500 text-sm">
                                    {slotsError}
                                </p>

                            ) : availableSlots.length === 0 ? (

                                <p className="text-slate-500 text-sm">
                                    {slotsMessage || "No available slots for this date."}
                                </p>

                            ) : (

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

                                    {availableSlots.map((slot,index) => (

                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => {
                                                setSelectedSlot(slot);
                                                setBookingError("");
                                                setBookingSuccess("");
                                            }}
                                            className={`border rounded-lg p-3 min-h-[48px] flex items-center justify-center text-center text-sm font-medium transition-colors ${
                                                selectedSlot?.startingTime === slot.startingTime &&
                                                selectedSlot?.endTime === slot.endTime
                                                    ? "bg-blue-600 text-white border-blue-600"
                                                    : "bg-white text-slate-700 border-slate-200 hover:border-blue-500 hover:text-blue-600"
                                            }`}
                                        >
                                            {slot.startingTime} - {slot.endTime}
                                        </button>

                                    ))}

                                </div>

                            )}

                        </div>

                    )}

                    {/* Selected Slot and Reason */}

                    {selectedSlot && (

                        <form onSubmit={appointmentFormik.handleSubmit}>

                            <div className="bg-blue-50 rounded-xl p-4 mb-6">

                                <p className="text-sm text-blue-700 mt-2">
                                    Appointment Date: {selectedDate}
                                </p>

                                <p className="text-lg font-bold text-blue-800 mt-1">
                                    {selectedSlot.startingTime} - {selectedSlot.endTime}
                                </p>

                            </div>

                            <div className="mb-6">

                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Reason for Appointment
                                </label>

                                <textarea
                                    name="reason"
                                    rows="4"
                                    placeholder="Describe your reason for visiting..."
                                    value={appointmentFormik.values.reason}
                                    onChange={appointmentFormik.handleChange}
                                    onBlur={appointmentFormik.handleBlur}
                                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />

                                {appointmentFormik.touched.reason && appointmentFormik.errors.reason && (

                                    <p className="text-red-500 text-sm mt-1">
                                        {appointmentFormik.errors.reason}
                                    </p>

                                )}

                            </div>

                            {bookingError && (

                                <p className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
                                    {bookingError}
                                </p>

                            )}

                            <button
                                type="submit"
                                disabled={
                                    appointmentFormik.isSubmitting ||
                                    !selectedSchedule
                                }
                                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
                            >
                                {appointmentFormik.isSubmitting
                                    ? "Booking..."
                                    : "Confirm Appointment"}
                            </button>

                        </form>

                    )}

                    {bookingSuccess && (

                        <div className="bg-green-50 text-green-600 p-4 rounded-lg mt-5">

                            {bookingSuccess}

                            <p className="text-sm mt-2">
                                Your appointment has been booked successfully.
                            </p>

                        </div>

                    )}

                </div>

                <div className="mt-6">

                    <Link
                        to={`/doctors/${id}`}
                        className="text-blue-600 font-semibold hover:text-blue-700"
                    >
                        ← Back to Doctor Profile
                    </Link>

                </div>

            </div>

        </div>

    );

}
export default BookAppointment;