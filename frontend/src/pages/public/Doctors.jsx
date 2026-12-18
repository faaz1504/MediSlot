
import { useEffect, useState } from "react";
import { Link,  useSearchParams } from "react-router-dom";
import api from "../../services/api";


function Doctors() {

    const [searchParams] = useSearchParams();
    const [doctors,setDoctors] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    const [departments,setDepartments] = useState([]);
    const [search,setSearch] = useState("");
    const [appliedSearch,setAppliedSearch] = useState("");
    const [selectedDepartment,setSelectedDepartment] = useState(searchParams.get("department") || "");
    const [specialization,setSpecialization] = useState("");
    const [appliedSpecialization,setAppliedSpecialization] = useState("");
    const [sortOrder,setSortOrder] = useState("asc");

    const [currentPage,setCurrentPage] = useState(1);
    const [totalPages,setTotalPages] = useState(1);
    const [totalDoctors,setTotalDoctors] = useState(0);

    //fetch departments
    useEffect(()=>{

        const fetchDepartment = async()=>{

            try {
                
                const response = await api.get("/department/view-departments");

                setDepartments(response.data.departments);


            } catch (error) {
                
                console.error(error);

                setError(
                    error.response?.data?.message || "Failed to load doctors"
                );

            }

        };

        fetchDepartment();

    },[]);
    
    // fetch doctors
    useEffect(() =>{

        const fetchDoctors = async()=>{

            try {

                setLoading(true)
                setError("")
                
                const response = await api.get("/doctor/view-all-doctors",{
                    params:{
                        search:appliedSearch,
                        department:selectedDepartment,
                        specialization:appliedSpecialization,
                        sortBy:"name",
                        order:sortOrder,
                        page:currentPage,
                        limit:10
                    }
                });

                setDoctors(response.data.doctors || []);
                setTotalDoctors(response.data.totalDoctors || 0);
                setTotalPages(response.data.totalPages || 1)

            } catch (error) {
                
                console.error(error);

                setError(
                    error.response?.data?.message || "Failed to load doctors"
                );

            } finally {
                setLoading(false);
            }

        };

        fetchDoctors();

    },[appliedSearch,selectedDepartment,appliedSpecialization,sortOrder,currentPage]);

    // search & filter fn..
    const handleSearch = (e) =>{

        e.preventDefault();

        setCurrentPage(1)
        setAppliedSearch(search);
        setAppliedSpecialization(specialization.trim())

    }

    const handleDepartment = (e)=>{

        setSelectedDepartment(e.target.value);
        setCurrentPage(1)

    }


    if(loading){
        return <h2>Loading doctors...</h2>;
    }

    if(error){
        return <p>{error}</p>;
    }


    return(

        <div className="max-w-7xl mx-auto px-6 py-10">

            <h1 className="text-3xl font-bold mb-8">
                Find Doctors
            </h1>

                <form onSubmit={handleSearch} className="bg-white p-5 rounded-xl border mb-8">

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">

                        <input
                            type="text"
                            placeholder="Search doctor..."
                            value={search}
                            onChange={(e)=>setSearch(e.target.value)}
                            className="border rounded-lg px-4 py-3"
                        />

                        <select
                            value={selectedDepartment}
                            onChange={handleDepartment}
                            className="border rounded-lg px-4 py-3"
                        >

                            <option value="">All Departments</option>

                            {departments.map((department)=>(
                                <option key={department._id} value={department._id}>
                                    {department.name}
                                </option>
                            ))}

                        </select>

                        <input
                            type="text"
                            placeholder="Specialization..."
                            value={specialization}
                            onChange={(e)=>setSpecialization(e.target.value)}
                            className="border rounded-lg px-4 py-3"
                        />

                        <button
                            type="submit"
                            className="bg-blue-600 text-white rounded-lg py-3"
                        >
                            Search Doctors
                        </button>

                    </div>

                </form>

            <div className="flex justify-between items-center mb-6">

                <h2 className="text-xl font-bold">
                    Available Doctors ({totalDoctors})
                </h2>

                <select
                    value={sortOrder}
                    onChange={(e)=>setSortOrder(e.target.value)}
                    className="border rounded-lg px-3 py-2"
                >

                    <option value="asc">Name: A - Z</option>
                    <option value="desc">Name: Z - A</option>

                </select>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                {doctors.map((doctor)=>(

                    <div
                        key={doctor._id}
                        className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm h-full min-h-[260px] flex flex-col"
                    >

                        <h2 className="text-xl font-bold">
                            {doctor.user?.name}
                        </h2>

                        <p className="text-blue-600 mt-2">
                            {doctor.specialization}
                        </p>

                        <p className="text-gray-500 mt-1">
                            {doctor.department?.name}
                        </p>

                        <p className="mt-3">
                            {doctor.experienceYears} Years Experience
                        </p>

                        <p className="mt-2">
                            Consultation Fee: ₹{doctor.consultationFee}
                        </p>

                        <Link
                            to={`/doctors/${doctor._id}`}
                            className="block text-center bg-blue-600 text-white py-2 rounded-lg mt-auto"
                        >
                            View Profile
                        </Link>

                    </div>

                ))}

            </div>

            <div className="flex justify-center items-center gap-5 mt-10">

                <button
                    disabled={currentPage === 1}
                    onClick={()=>setCurrentPage(currentPage - 1)}
                    className="px-5 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-300"
                >
                    Previous
                </button>

                <p>
                    Page {currentPage} of {totalPages}
                </p>

                <button
                    disabled={currentPage === totalPages || totalPages === 0}
                    onClick={()=>setCurrentPage(currentPage + 1)}
                    className="px-5 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-300"
                >
                    Next
                </button>

            </div>

        </div>

    );

}

export default Doctors;
