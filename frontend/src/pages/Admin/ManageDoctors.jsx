import { useEffect, useState } from "react";
import * as Yup from "yup"
import api from "../../services/api";
import { RefreshCw,Search, Plus, Power , Edit , X } from "lucide-react";
import { ErrorMessage, Field, Formik ,Form} from "formik";

const doctorSchema = Yup.object({
    accountType:Yup.string().required(),
    user:Yup.string().when("accountType",{
        is:"existing",
        then:(schema) => schema.required("Please select a doctor account")
    }),

    name:Yup.string().when("accountType",{
        is:"new",
        then:(schema) => schema.required("Name is required")
    }),

    email:Yup.string().when("accountType",{
        is:"new",
        then:(schema) => schema.email("Enter a valid email").required("Email is required")
    }),

    phone: Yup.string().when("accountType", {
        is: "new",
        then: (schema) => schema.matches(/^\d{10}$/, {
            message: "Enter a valid 10-digit phone number",
            excludeEmptyString: true
        })
    }),

    password:Yup.string().when("accountType",{
        is:"new",
        then:(schema) => schema.min(6, "Password must be at least 6 characters").required("Password is required")
    }),

    department: Yup.string().required("Department is required"),
    specialization: Yup.string().required("Specialization is required"),
    qualification: Yup.string().required("Qualification is required"),
    experienceYears: Yup.number()
        .transform((value, originalValue) => originalValue === "" ? undefined : value)
        .typeError("Enter valid experience")
        .min(0, "Experience cannot be negative")
        .required("Experience is required"),
    consultationFee: Yup.number()
        .transform((value, originalValue) => originalValue === "" ? undefined : value)
        .typeError("Enter a valid consultation fee")
        .min(0, "Fee cannot be negative")
        .required("Consultation fee is required"),
    bio: Yup.string()


});

    const editDoctorSchema = Yup.object({
    department: Yup.string().required("Department is required"),
    specialization: Yup.string().required("Specialization is required"),
    qualification: Yup.string().required("Qualification is required"),
    experienceYears: Yup.number()
        .transform((value, originalValue) => originalValue === "" ? undefined : value)
        .typeError("Enter valid experience")
        .min(0, "Experience cannot be negative")
        .required("Experience is required"),
    consultationFee: Yup.number()
        .transform((value, originalValue) => originalValue === "" ? undefined : value)
        .typeError("Enter a valid consultation fee")
        .min(0, "Fee cannot be negative")
        .required("Consultation fee is required"),
    bio: Yup.string()
});

function ManageDoctors(){

    const [doctors,setDoctors] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const fetchData = async () =>{
        setLoading(true)
        setErrorMessage("");

        try {
            
            const [doctorResponse, departmentResponse, userResponse] = await Promise.all([
                api.get("doctor/view-doctors-admin"),
                api.get("department/view-departments"),
                api.get("user/all")
            ]);

            setDoctors(doctorResponse.data.doctors || []);
            setDepartments(departmentResponse.data.departments || []);
            setUsers(userResponse.data.users || []);

        } catch (error) {
            console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to load doctors");
        
        } finally {
            setLoading(false);
        }

    };

    useEffect(() =>{
        fetchData();
    },[]);

    // find doctor role users..
    const doctorUserIds = new Set(
        doctors.map((doctor) => doctor.user?._id || doctor.user)
    );

     const availableDoctorUsers = users.filter((user) => {
        return user.role === "doctor" &&
            user.status === true &&
            !doctorUserIds.has(user._id);
    });

    const filteredDoctors = doctors.filter((doctor) =>{
        const doctorName = doctor.user?.name || "";
        const doctorEmail = doctor.user?.email || "";
        const specialization = doctor.specialization || "";

        return `${doctorName} ${doctorEmail} ${specialization}`
                .toLowerCase()
                .includes(search.toLowerCase());
    
    });

    const handleCreateDoctor = async (values, {resetForm}) =>{
        setSuccessMessage("");
        setErrorMessage("")

        let doctorUserId = values.user;
        let newUserCreated = false;

        try {
            //create new user 
            if(values.accountType === "new"){
                const userResponse = await api.post("/user/create",{
                    name:values.name,
                    email:values.email,
                    phone:values.phone,
                    password:values.password
                })

                doctorUserId = userResponse.data.user?._id;
                
                if(!doctorUserId){
                    throw new Error("User was created, but the user ID was not returned");
                }
                newUserCreated = true;

                //change new user role..
                try {
                    
                    await api.patch(`/user/update-role/${doctorUserId}`,{
                        role:"doctor"
                    });

                } catch (error) {
                     setErrorMessage(
                        "The user account was created, but assigning the doctor role failed. Please check Manage Users."
                    );

                    await fetchData();
                    return;
                }
            }

            // create Dr profile for that user
            try {
                
                  await api.post("/doctor/create-doctor", {
                    user: doctorUserId,
                    department: values.department,
                    specialization: values.specialization,
                    qualification: values.qualification,
                    experienceYears: Number(values.experienceYears),
                    consultationFee: Number(values.consultationFee),
                    bio: values.bio
                });


            } catch (error) {
                 if (newUserCreated) {
                    setErrorMessage(
                        "The user account and doctor role were created, but the Doctor profile could not be created. Refresh the page and try adding the profile from Existing doctor account."
                    );
                    await fetchData();
                    return;
                }
                throw error;

            }

            setSuccessMessage("Doctor profile created successfully");
            resetForm();
            setShowForm(false);
            await fetchData();

        

        } catch (error) {
            console.error(error);
            setErrorMessage(error.response?.data?.message || error.message || "Failed to create doctor");
        }

    };
    
    const handleEditDoctor = async (values) =>{
        setSuccessMessage("")
        setErrorMessage("")

        try {
            
            await api.put(`/doctor/update-doctors/${editingDoctor._id}`,{
                department: values.department,
                specialization: values.specialization,
                qualification: values.qualification,
                experienceYears: Number(values.experienceYears),
                consultationFee: Number(values.consultationFee),
                bio: values.bio
            });


            setSuccessMessage("Doctor profile updated successfully");
            setEditingDoctor(null);
            await fetchData();

        } catch (error) {
            console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to update doctor");
        }
    }

    const handleDoctorStatus = async (doctorId) =>{
         setSuccessMessage("");
        setErrorMessage("");

        try {
            
            await api.patch(`/doctor/update-doctor-status/${doctorId}`);
            setSuccessMessage("Doctor status updated successfully");
            await fetchData();

        } catch (error) {
            console.error(error);
            setErrorMessage(error.response?.data?.message || "Failed to update doctor status");
        }
    };

      const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500";
    const labelClass = "block text-sm font-medium text-gray-700 mb-1";
    const errorClass = "text-sm text-red-500 mt-1";




    return(

        <div className="p-6 space-y-6">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-800">Manage Doctors</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Create, update and manage doctor profiles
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
                        {showForm ? "Close Form" : "Add Doctor"}
                    </button>
                </div>
            </div>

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

            {showForm && (
                <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Create Doctor</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Select an existing doctor account or create a new account.
                        </p>
                    </div>

                    <Formik
                        initialValues={{
                            accountType: "existing",
                            user: "",
                            name: "",
                            email: "",
                            phone: "",
                            password: "",
                            department: "",
                            specialization: "",
                            qualification: "",
                            experienceYears: "",
                            consultationFee: "",
                            bio: ""
                        }}
                        validationSchema={doctorSchema}
                        onSubmit={handleCreateDoctor}
                    >
                        {({ isSubmitting, values, setFieldValue }) => (
                            <Form className="space-y-5">

                                <div className="flex flex-wrap gap-5">
                                    <label className="flex items-center gap-2 text-sm">
                                        <input
                                            type="radio"
                                            name="accountType"
                                            checked={values.accountType === "existing"}
                                            onChange={() => {
                                                setFieldValue("accountType", "existing");
                                                setFieldValue("user", "");
                                            }}
                                        />
                                        Use existing doctor account
                                    </label>

                                    <label className="flex items-center gap-2 text-sm">
                                        <input
                                            type="radio"
                                            name="accountType"
                                            checked={values.accountType === "new"}
                                            onChange={() => {
                                                setFieldValue("accountType", "new");
                                                setFieldValue("user", "");
                                            }}
                                        />
                                        Create new doctor account
                                    </label>
                                </div>

                                {values.accountType === "existing" ? (
                                    <div>
                                        <label className={labelClass}>Select Doctor Account</label>
                                        <Field as="select" name="user" className={inputClass}>
                                            <option value="">Select an account</option>
                                            {availableDoctorUsers.map((user) => (
                                                <option key={user._id} value={user._id}>
                                                    {user.name} - {user.email}
                                                </option>
                                            ))}
                                        </Field>
                                        <ErrorMessage name="user" component="div" className={errorClass} />

                                        {availableDoctorUsers.length === 0 && (
                                            <p className="text-sm text-orange-600 mt-2">
                                                No doctor accounts without profiles were found. Change a user's role to doctor in Manage Users, or create a new account.
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>Name</label>
                                            <Field name="name" className={inputClass} placeholder="Doctor name" />
                                            <ErrorMessage name="name" component="div" className={errorClass} />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Email</label>
                                            <Field name="email" type="email" className={inputClass} placeholder="doctor@example.com" />
                                            <ErrorMessage name="email" component="div" className={errorClass} />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Phone</label>
                                            <Field name="phone" className={inputClass} placeholder="10-digit phone number" />
                                            <ErrorMessage name="phone" component="div" className={errorClass} />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Password</label>
                                            <Field name="password" type="password" className={inputClass} placeholder="Password" />
                                            <ErrorMessage name="password" component="div" className={errorClass} />
                                        </div>
                                    </div>
                                )}

                                <div className="border-t border-gray-200 pt-5">
                                    <h3 className="font-medium text-gray-800 mb-4">Doctor Profile Details</h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>Department</label>
                                            <Field as="select" name="department" className={inputClass}>
                                                <option value="">Select department</option>
                                                {departments.map((department) => (
                                                    <option key={department._id} value={department._id}>
                                                        {department.name}
                                                    </option>
                                                ))}
                                            </Field>
                                            <ErrorMessage name="department" component="div" className={errorClass} />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Specialization</label>
                                            <Field name="specialization" className={inputClass} placeholder="e.g. Cardiologist" />
                                            <ErrorMessage name="specialization" component="div" className={errorClass} />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Qualification</label>
                                            <Field name="qualification" className={inputClass} placeholder="e.g. MBBS, MD" />
                                            <ErrorMessage name="qualification" component="div" className={errorClass} />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Experience (years)</label>
                                            <Field name="experienceYears" type="number" min="0" className={inputClass} placeholder="e.g. 5" />
                                            <ErrorMessage name="experienceYears" component="div" className={errorClass} />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Consultation Fee</label>
                                            <Field name="consultationFee" type="number" min="0" className={inputClass} placeholder="e.g. 500" />
                                            <ErrorMessage name="consultationFee" component="div" className={errorClass} />
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className={labelClass}>Bio</label>
                                            <Field
                                                as="textarea"
                                                name="bio"
                                                rows="3"
                                                className={inputClass}
                                                placeholder="Short description about the doctor"
                                            />
                                            <ErrorMessage name="bio" component="div" className={errorClass} />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="bg-blue-600 text-white rounded-lg px-5 py-2.5 text-sm hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {isSubmitting ? "Creating..." : "Create Doctor"}
                                </button>
                            </Form>
                        )}
                    </Formik>
                </div>
            )}

            <div className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">Doctor List</h2>
                        <p className="text-sm text-gray-500">
                            {doctors.length} doctor profiles
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search doctors..."
                            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                {loading ? (
                    <p className="text-center py-8 text-gray-500">Loading doctors...</p>
                ) : filteredDoctors.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">No doctors found</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-3">Doctor</th>
                                    <th className="p-3">Department</th>
                                    <th className="p-3">Specialization</th>
                                    <th className="p-3">Experience</th>
                                    <th className="p-3">Fee</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredDoctors.map((doctor) => {
                                    const isActive =
                                        doctor.status === true &&
                                        doctor.user?.status !== false &&
                                        doctor.department?.status !== false;

                                    return (
                                        <tr key={doctor._id} className="border-t border-gray-100">
                                            <td className="p-3">
                                                <p className="font-medium text-gray-800">
                                                    {doctor.user?.name || "Name unavailable"}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {doctor.user?.email || ""}
                                                </p>
                                            </td>

                                            <td className="p-3 text-gray-600">
                                                {doctor.department?.name || "—"}
                                            </td>

                                            <td className="p-3 text-gray-600">
                                                {doctor.specialization}
                                            </td>

                                            <td className="p-3 text-gray-600">
                                                {doctor.experienceYears} years
                                            </td>

                                            <td className="p-3 text-gray-600">
                                                ₹{doctor.consultationFee}
                                            </td>

                                            <td className="p-3">
                                                <span className={`px-2.5 py-1 rounded-full text-xs ${
                                                    isActive
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}>
                                                    {isActive ? "Active" : "Inactive"}
                                                </span>
                                            </td>

                                            <td className="p-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingDoctor(doctor);
                                                            setSuccessMessage("");
                                                            setErrorMessage("");
                                                        }}
                                                        title="Edit doctor"
                                                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                                                    >
                                                        <Edit size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDoctorStatus(doctor._id)}
                                                        title={doctor.status ? "Deactivate doctor profile" : "Activate doctor profile"}
                                                        className={`p-2 rounded-lg ${
                                                            doctor.status
                                                                ? "text-red-600 hover:bg-red-50"
                                                                : "text-green-600 hover:bg-green-50"
                                                        }`}
                                                    >
                                                        <Power size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {editingDoctor && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-800">Edit Doctor</h2>
                                <p className="text-sm text-gray-500">
                                    {editingDoctor.user?.name}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditingDoctor(null)}
                                className="p-2 rounded-lg hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <Formik
                            initialValues={{
                                department: editingDoctor.department?._id || "",
                                specialization: editingDoctor.specialization || "",
                                qualification: editingDoctor.qualification || "",
                                experienceYears: editingDoctor.experienceYears ?? "",
                                consultationFee: editingDoctor.consultationFee ?? "",
                                bio: editingDoctor.bio || ""
                            }}
                            validationSchema={editDoctorSchema}
                            onSubmit={handleEditDoctor}
                            enableReinitialize
                        >
                            {({ isSubmitting }) => (
                                <Form className="space-y-4">
                                    <div>
                                        <label className={labelClass}>Department</label>
                                        <Field as="select" name="department" className={inputClass}>
                                            <option value="">Select department</option>
                                            {departments.map((department) => (
                                                <option key={department._id} value={department._id}>
                                                    {department.name}
                                                </option>
                                            ))}
                                        </Field>
                                        <ErrorMessage name="department" component="div" className={errorClass} />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Specialization</label>
                                        <Field name="specialization" className={inputClass} />
                                        <ErrorMessage name="specialization" component="div" className={errorClass} />
                                    </div>

                                    <div>
                                        <label className={labelClass}>Qualification</label>
                                        <Field name="qualification" className={inputClass} />
                                        <ErrorMessage name="qualification" component="div" className={errorClass} />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>Experience (years)</label>
                                            <Field name="experienceYears" type="number" min="0" className={inputClass} />
                                            <ErrorMessage name="experienceYears" component="div" className={errorClass} />
                                        </div>

                                        <div>
                                            <label className={labelClass}>Consultation Fee</label>
                                            <Field name="consultationFee" type="number" min="0" className={inputClass} />
                                            <ErrorMessage name="consultationFee" component="div" className={errorClass} />
                                        </div>
                                    </div>

                                    <div>
                                        <label className={labelClass}>Bio</label>
                                        <Field as="textarea" name="bio" rows="3" className={inputClass} />
                                        <ErrorMessage name="bio" component="div" className={errorClass} />
                                    </div>

                                    <div className="flex justify-end gap-3 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setEditingDoctor(null)}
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

    )

}

export default ManageDoctors;