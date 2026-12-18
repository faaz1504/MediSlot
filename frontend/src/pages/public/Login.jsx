import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { login } from "../../redux/slices/authSlice";
import * as Yup from "yup";
import {useFormik} from "formik";

// validating schema fromik.
const loginValidationSchema = Yup.object({
    email:Yup.string()
             .email("enter a valid email")
             .required("email is required"),

    password:Yup.string()
                .required("password is required")
});

function Login() {

    const navigate = useNavigate();
    const dispatch = useDispatch();

   
    const [loading,setLoading] = useState(false);
    const [error,setError] = useState("");

    //login fn..
    const formik = useFormik({

        initialValues:{
            email:"",
            password:""
        },

        validationSchema:loginValidationSchema,

        onSubmit:async (values) =>{

            try {
                
                setLoading(true)
                setError("")

                const response = await api.post("/user/login",{
                    email:values.email,
                    password:values.password
                })

                dispatch(login(response.data.user));

                const dashboardPaths = {
                     patient:"/patient/dashboard",
                     doctor:"/doctor/dashboard",
                     admin:"/admin/dashboard"
                };

                navigate(dashboardPaths[response.data.user.role] || "/")

            } catch (error) {
                console.error(error);

                setError(error.response?.data?.message || "Login failed");

            } finally {
                setLoading(false);
            }

        }

    });

    return(

        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-10">

            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200">

                <h1 className="text-3xl font-bold text-slate-800 text-center">
                    Welcome Back
                </h1>

                <p className="text-gray-500 text-center mt-2 mb-8">
                    Login to your MediSlot account
                </p>

                {error && (

                    <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-5">
                        {error}
                    </div>

                )}

                <form onSubmit={formik.handleSubmit}>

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
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                            {formik.touched.email && formik.errors.email && (

                            <p className="text-red-500 text-sm mt-1">
                                {formik.errors.email}
                            </p>

                        )}


                    </div>

                    <div className="mb-6">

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
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                             {formik.touched.password && formik.errors.password && (

                            <p className="text-red-500 text-sm mt-1">
                                {formik.errors.password}
                            </p>

                        )}

                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="text-center text-sm text-gray-500 mt-6">

                    Don't have an account?

                    <Link to="/register" className="text-blue-600 font-semibold ml-1">
                        Register
                    </Link>

                </p>

            </div>

        </div>

    )

}
export default Login;