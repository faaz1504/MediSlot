
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Departments() {

    const [departments,setDepartments] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    // fetch departments
    useEffect(()=>{

        const fetchDepartments = async()=>{

            try {
                
                const response = await api.get("/department/view-departments");

                setDepartments(response.data.departments);

            } catch (error) {
                
                console.error(error);

                setError(
                    error.response?.data?.message || "Failed to load departments"
                );

            } finally {
                setLoading(false);
            }

        };

        fetchDepartments();

    },[]);


    if(loading){
        return <h2>Loading departments...</h2>;
    }

    if(error){
        return <p>{error}</p>;
    }


    return(

        <div className="max-w-7xl mx-auto px-6 py-10">

            <h1 className="text-3xl font-bold mb-3">
                Medical Departments
            </h1>

            <p className="text-gray-500 mb-8">
                Explore our medical departments and find the right specialist.
            </p>

            {departments.length === 0 ? (

                <p>No departments available.</p>

            ) : (

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    {departments.map((department)=>(

                        <div
                            key={department._id}
                            className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
                        >

                            <h2 className="text-xl font-bold">
                                {department.name}
                            </h2>

                            <p className="text-gray-500 mt-3">
                                {department.description}
                            </p>

                            <Link
                                to={`/doctors?department=${department._id}`}
                                className="block text-center bg-blue-600 text-white py-2 rounded-lg mt-5"
                            >
                                View Doctors
                            </Link>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}

export default Departments;
