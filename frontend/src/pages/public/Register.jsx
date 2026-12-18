import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link } from "react-router-dom";
import api from "../../services/api";

//validation schema
const registerValidationSchema = Yup.object({
    name: Yup.string()
        .trim()
        .required("Name is required"),

    email: Yup.string()
        .email("Enter a valid email address")
        .required("Email is required"),

    phone: Yup.string()
        .matches(/^[0-9]{10}$/, {
            message: "Enter a valid 10-digit phone number",
            excludeEmptyString: true
        }),

    password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),

    confirmPassword: Yup.string()
        .oneOf([Yup.ref("password")], "Passwords do not match")
        .required("Confirm your password")
});

function Register() {

    const [loading,setLoading] = useState(false);
    const [error,setError] = useState("");
    const [success,setSuccess] = useState("");

    //formik
    const formik = useFormik({
        initialValues: {
            name: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: ""
        },

        validationSchema: registerValidationSchema,

        onSubmit: async(values, { resetForm }) => {

            try {

                setLoading(true);
                setError("");
                setSuccess("");

                const response = await api.post("/user/create",{
                    name: values.name,
                    email: values.email,
                    password: values.password,
                    phone: values.phone
                });

                setSuccess(response.data.message);

                resetForm();

            } catch (error) {
                console.error(error);

                setError(
                    error.response?.data?.message || "Registration failed"
                )
            } finally {
                setLoading(false);
            }
        }
    });

    return(

        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-10">

            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200">

                <h1 className="text-3xl font-bold text-slate-800 text-center">
                    Create Account
                </h1>

                <p className="text-gray-500 text-center mt-2 mb-8">
                    Register to your MediSlot account
                </p>

                {error && (

                    <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-5">
                        {error}
                    </div>

                )}

                {success && (

                    <div className="bg-green-50 text-green-600 p-3 rounded-lg mb-5">
                        {success}
                    </div>

                )}

                <form onSubmit={formik.handleSubmit}>

                    <div className="mb-5">

                        <label className="block text-sm font-medium mb-2">
                            Full Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        {formik.touched.name && formik.errors.name && (

                            <p className="text-red-500 text-sm mt-1">
                                {formik.errors.name}
                            </p>

                        )}

                    </div>

                    <div className="mb-5">

                        <label className="block text-sm font-medium mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formik.values.email}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        {formik.touched.email && formik.errors.email && (

                            <p className="text-red-500 text-sm mt-1">
                                {formik.errors.email}
                            </p>

                        )}

                    </div>

                    <div className="mb-5">

                        <label className="block text-sm font-medium mb-2">
                            Phone Number
                        </label>

                        <input
                            type="tel"
                            name="phone"
                            placeholder="Enter your phone number"
                            value={formik.values.phone}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        {formik.touched.phone && formik.errors.phone && (

                            <p className="text-red-500 text-sm mt-1">
                                {formik.errors.phone}
                            </p>

                        )}

                    </div>

                    <div className="mb-5">

                        <label className="block text-sm font-medium mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formik.values.password}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        {formik.touched.password && formik.errors.password && (

                            <p className="text-red-500 text-sm mt-1">
                                {formik.errors.password}
                            </p>

                        )}

                    </div>

                    <div className="mb-6">

                        <label className="block text-sm font-medium mb-2">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm your password"
                            value={formik.values.confirmPassword}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        {formik.touched.confirmPassword && formik.errors.confirmPassword && (

                            <p className="text-red-500 text-sm mt-1">
                                {formik.errors.confirmPassword}
                            </p>

                        )}

                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
                    >
                        {loading ? "Registering..." : "Register"}
                    </button>

                </form>

                <p className="text-center text-sm text-gray-500 mt-6">

                    Already have an account?

                    <Link to="/login" className="text-blue-600 font-semibold ml-1">
                        Login
                    </Link>

                </p>

            </div>

        </div>

    )

}
export default Register;