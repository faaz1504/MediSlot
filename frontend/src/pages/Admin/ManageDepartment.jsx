import { useEffect, useState } from "react";
import * as Yup from "yup"
import api from "../../services/api";
import { useFormik } from "formik";

const departmentValidationSchema = Yup.object({

        name:Yup.string()
                .trim()
                .required("Department name is required"),

        description:Yup.string()
                        .trim()
                        .required("Department description is required")

    });

function ManageDepartment (){ 

     const [departments,setDepartments] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    //department from state..
    const [editingDepartment,setEditingDepartment] = useState(null);
    const [formError,setFormError] = useState("");
    const [success,setSuccess] = useState("");
    
    const [updatingStatusId,setUpdatingStatusId] = useState(null);

    useEffect(() =>{

        const fetchDepartment = async() => {

            try {

                const response = await api.get("/department/view-departmentsadmin");

                setDepartments(response.data.departments || []);

            } catch(error) {
                console.error(error);

                setError(
                    error.response?.data?.message || "Failed to load departments"
                );

            } finally {
                setLoading(false);
            }

        };

        fetchDepartment();

    },[]);

    //form
    const departmentFormik = useFormik({

        initialValues:{
            name:"",
            description:""
        },

        validationSchema:departmentValidationSchema,

        onSubmit: async(values,{resetForm}) =>{

            try {
                
                setFormError("");
                setError("");

                let response;

                if(editingDepartment){

                    response = await api.patch(
                        `/department/update-department/${editingDepartment._id}`,
                        {
                            name:values.name.trim(),
                            description:values.description.trim()
                        }
                    );

                    setDepartments((previousDepartments) =>
                    previousDepartments.map((department) =>
                    department._id === editingDepartment._id
                    ? response.data.department
                    : department
                )
            );
                setSuccess(response.data.message || "Department updated successfully")

                }else{
                    
                    response = await api.post(
                        "/department/create-departments",
                        {
                            name:values.name.trim(),
                            description:values.description.trim()
                        }
                    );

                    setDepartments((previousDepartments)=>[
                        response.data.department,
                        ...previousDepartments
                    ]);

                    setSuccess(response.data.message || "Department created successfully")

                }

                setEditingDepartment(null);
                resetForm();

            } catch (error) {
                 console.error(error);

                setFormError(
                    error.response?.data?.message || "Department operation failed"
                );
            }

        }

    });

    //department edit..
    const handleEdit = (department)=>{
        setEditingDepartment(department);
        setFormError("");
        setSuccess("");

        departmentFormik.setValues({
            name:department.name || "",
            description:department.description || ""
        });

    };

    //cancel edit..
    const handleCancelEdit =()=>{
        setEditingDepartment(null);
        setFormError("");
        setSuccess("");

        departmentFormik.resetForm();
    };

    //update dep status..
    const handleUpdateStatus = async(departmentId) =>{

        try {
            
            setUpdatingStatusId(departmentId);
            setFormError("");
            setSuccess("");
            console.log("Department ID:", departmentId);
            const response = await api.patch(`/department/update-status/${departmentId}`);

            setDepartments((previousDepartments) =>
                    previousDepartments.map((department) =>
                    department._id === departmentId
                    ? response.data.department
                    : department
                )
            );

             setSuccess(
                response.data.message || "Department status updated successfully"
            );

        } catch (error) {
             console.error("Status Update Error:", error);

    console.log("Status Code:", error.response?.status);

    console.log(
        "Backend Response:",
        JSON.stringify(error.response?.data, null, 2)
    );
            setFormError(
                error.response?.data?.message || "Failed to update department status"
            );

        } finally {
            setUpdatingStatusId(null);
        }

    };

    if(loading){
        return(
            <div className="min-h-screen flex item-center justify-center bg-slate-50">
                <h2 className="text-xl font-semibold text-blue-600">
                        Loading departments...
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
                        MediSlot / Manage Departments
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        Manage Departments
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Create, update and manage hospital departments.
                    </p>

                </div>

                {/* Fetch Error */}

                {error && (

                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
                        {error}
                    </div>

                )}

                {/* Department Count */}

                {!error && (

                    <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">

                        <p className="text-sm text-slate-500">
                            Total Departments
                        </p>

                        <h2 className="text-3xl font-bold text-blue-600 mt-2">
                            {departments.length}
                        </h2>

                    </div>

                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Department Form */}

                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 h-fit">

                        <h2 className="text-xl font-bold text-slate-800 mb-6">
                            {editingDepartment ? "Edit Department" : "Add Department"}
                        </h2>

                        {formError && (

                            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-5">
                                {formError}
                            </div>

                        )}

                        {success && (

                            <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm mb-5">
                                {success}
                            </div>

                        )}

                        <form onSubmit={departmentFormik.handleSubmit}>

                            <div className="mb-5">

                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Department Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter department name"
                                    value={departmentFormik.values.name}
                                    onChange={departmentFormik.handleChange}
                                    onBlur={departmentFormik.handleBlur}
                                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />

                                {departmentFormik.touched.name && departmentFormik.errors.name && (

                                    <p className="text-red-500 text-sm mt-1">
                                        {departmentFormik.errors.name}
                                    </p>

                                )}

                            </div>

                            <div className="mb-6">

                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    rows="4"
                                    placeholder="Enter department description"
                                    value={departmentFormik.values.description}
                                    onChange={departmentFormik.handleChange}
                                    onBlur={departmentFormik.handleBlur}
                                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />

                                {departmentFormik.touched.description && departmentFormik.errors.description && (

                                    <p className="text-red-500 text-sm mt-1">
                                        {departmentFormik.errors.description}
                                    </p>

                                )}

                            </div>

                            <button
                                type="submit"
                                disabled={departmentFormik.isSubmitting}
                                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
                            >
                                {departmentFormik.isSubmitting
                                    ? "Saving..."
                                    : editingDepartment
                                    ? "Update Department"
                                    : "Create Department"}
                            </button>

                            {editingDepartment && (

                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="w-full mt-3 border border-slate-300 text-slate-600 py-3 rounded-lg font-semibold hover:bg-slate-50"
                                >
                                    Cancel Edit
                                </button>

                            )}

                        </form>

                    </div>

                    {/* Department List */}

                    <div className="lg:col-span-2">

                        <div className="flex justify-between items-center mb-5">

                            <h2 className="text-xl font-bold text-slate-800">
                                All Departments
                            </h2>

                        </div>

                        {departments.length === 0 ? (

                            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

                                <h3 className="text-xl font-bold text-slate-800">
                                    No Departments Found
                                </h3>

                                <p className="text-slate-500 mt-2">
                                    Create your first department using the form.
                                </p>

                            </div>

                        ) : (

                            <div className="space-y-4">

                                {departments.map((department)=>(

                                    <div
                                        key={department._id}
                                        className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6"
                                    >

                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">

                                            <div>

                                                <h3 className="text-lg font-bold text-slate-800">
                                                    {department.name}
                                                </h3>

                                                <p className="text-sm text-slate-500 mt-2 leading-6">
                                                    {department.description || "No description available"}
                                                </p>

                                            </div>

                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold w-fit ${
                                                department.status
                                                    ? "bg-green-50 text-green-600"
                                                    : "bg-red-50 text-red-600"
                                            }`}>
                                                {department.status ? "Active" : "Inactive"}
                                            </span>

                                        </div>

                                        <div className="border-t border-slate-100 mt-5 pt-4 flex flex-wrap justify-end gap-3">

                                            <button
                                                type="button"
                                                onClick={() => handleEdit(department)}
                                                className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-semibold text-sm hover:bg-blue-100"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleUpdateStatus(department._id)}
                                                disabled={updatingStatusId !== null}
                                                className={`px-4 py-2 rounded-lg font-semibold text-sm disabled:opacity-50 ${
                                                    department.status
                                                        ? "bg-red-50 text-red-600 hover:bg-red-100"
                                                        : "bg-green-50 text-green-600 hover:bg-green-100"
                                                }`}
                                            >
                                                {updatingStatusId === department._id
                                                    ? "Updating..."
                                                    : department.status
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </button>

                                        </div>

                                    </div>

                                ))}

                            </div>

                        )}

                    </div>

                </div>

            </div>

        </div>

    )

}

export default ManageDepartment;