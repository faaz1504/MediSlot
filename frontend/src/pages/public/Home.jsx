
import { useEffect, useState } from "react";
import api from "../../services/api";
import {Link}  from "react-router-dom"

function Home() {
    
    const [doctors,setDoctors] = useState([]);
    const [departments,setDepartments] = useState([]);
    const [loading,setLoading] = useState(true);
    const [searching,setSearching] = useState(false);
    const [error,setError] = useState("");

    const [search,setSearch] = useState("");
    const [totalDoctors,setTotalDoctors] = useState(0);
    const [selectedDepartment,setSelectedDepartment] = useState("");

    // fetch data's
    useEffect(() =>{

        const fetchHomeData = async() =>{

            try {
                
                const [doctorResponse , departmentResponse] = await Promise.all([

                    api.get("/doctor/view-all-doctors", {
                        params:{
                            page:1,
                            limit:4
                        }
                    }),

                    api.get("/department/view-departments")

                ]);

                setDoctors(doctorResponse.data.doctors);
                setTotalDoctors(doctorResponse.data.totalDoctors);
                setDepartments(departmentResponse.data.departments);

            } catch (error) {
                console.error("Home API Error:", error);
                setError(error.response?.data?.message || "failed to load data");

            } finally{
                setLoading(false);
            }

        };

        fetchHomeData();

    }, []);

    // search doctors...
    const handleSearch = async(e) =>{

        e.preventDefault();

        try {
            
            setSearching(true);
            setError("");

            const response = await api.get("/doctor/view-all-doctors",{

                params:{
                    search:search.trim(),
                    department:selectedDepartment,
                    page:1,
                    limit:4
                }
            });

            setDoctors(response.data.doctors);
            setTotalDoctors(response.data.totalDoctors);

        } catch (error) {
            
            console.error(error);
            
            setError(error.response?.data?.message || "failed to load doctors");
        
        } finally {

            setSearching(false);

        }

    }


    if(loading){
        return (
            <div className="min-h-screen flex items-center justify-center">
                <h2 className="text-xl font-semibold text-blue-600">
                    Loading MediSlot...
                </h2>
            </div>
        );
    }


    return (

        <div className="min-h-screen bg-slate-50">

            {/* Hero and Search Section */}

            <section className="bg-blue-50 py-16 px-6">

                <div className="max-w-7xl mx-auto">

                    <p className="text-blue-600 font-semibold mb-3">
                        YOUR HEALTH, OUR PRIORITY
                    </p>

                    <h1 className="text-4xl font-bold text-slate-800 max-w-2xl">
                        Find the Right Doctor for Your Healthcare Needs
                    </h1>

                    <p className="text-slate-600 mt-4 max-w-xl">
                        Discover experienced doctors and find the right
                        specialist for your healthcare needs.
                    </p>

                    {/* Search Form */}

                    <form
                        onSubmit={handleSearch}
                        className="mt-8 bg-white max-w-3xl p-5 rounded-xl shadow-sm border border-slate-200"
                    >

                        <label className="block font-semibold text-slate-700 mb-3">
                            Search Doctors
                        </label>

                        <div className="flex flex-col sm:flex-row gap-3">

                            <input
                                type="text"
                                placeholder="Doctor name, specialization or department..."
                                value={search}
                                onChange={(e)=>setSearch(e.target.value)}
                                className="flex-1 border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <select
                                value={selectedDepartment}
                                onChange={(e)=>setSelectedDepartment(e.target.value)}
                                className="border border-gray-300 rounded-lg px-4 py-3"
                            >

                                <option value="">All Departments</option>

                                {departments.map((department)=>(
                                    <option key={department._id} value={department._id}>
                                        {department.name}
                                </option>
                                ))}

                            </select>

                            <button
                                type="submit"
                                disabled={searching}
                                className="bg-blue-600 text-white px-7 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60"
                            >
                                {searching ? "Searching..." : "Search"}
                            </button>

                        </div>

                    </form>

                </div>

            </section>


            <main className="max-w-7xl mx-auto px-6 py-12">

                {/* Error Message */}

                {error && (
                    <div className="bg-red-50 text-red-600 border border-red-200 p-4 rounded-lg mb-8">
                        {error}
                    </div>
                )}


                {/* Departments Section */}

                <section className="mb-14">

                    <div className="mb-6">

                        <h2 className="text-2xl font-bold text-slate-800">
                            Medical Departments
                        </h2>

                        <p className="text-slate-500 mt-2">
                            Explore our available medical specialties.
                        </p>

                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">

                        {departments.map((department)=>(

                            <div
                                key={department._id}
                                className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition"
                            >

                                <h3 className="font-semibold text-blue-700">
                                    {department.name}
                                </h3>

                                <p className="text-sm text-slate-500 mt-2">
                                    {department.description || "Medical department"}
                                </p>

                            </div>

                        ))}

                    </div>

                </section>


                {/* Featured Doctors Section */}

                <section>

                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">

                        <div>

                            <h2 className="text-2xl font-bold text-slate-800">
                                {search.trim() ? "Search Results" : "Featured Doctors"}
                            </h2>

                            <p className="text-slate-500 mt-2">
                                {search.trim()
                                    ? `Doctors matching "${search}"`
                                    : "Meet our experienced medical professionals."
                                }
                            </p>

                        </div>

                        <p className="text-sm text-slate-500">
                            {searching
                                ? "Searching..."
                                : `${doctors.length} displayed out of ${totalDoctors} doctors`
                            }
                        </p>

                    </div>


                    {/* Doctor Cards */}

                    {doctors.length === 0 && !searching ? (

                        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">

                            <h3 className="text-lg font-semibold text-slate-800">
                                No Doctors Found
                            </h3>

                            <p className="text-slate-500 mt-2">
                                Try searching with another name or specialization.
                            </p>

                        </div>

                    ) : (

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                            {doctors.map((doctor)=>(

                                <div
                                    key={doctor._id}
                                    className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition"
                                >

                                    <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xl font-bold mb-4">

                                        {doctor.user?.name?.charAt(0)?.toUpperCase() || "D"}

                                    </div>

                                    <h3 className="text-lg font-bold text-slate-800">
                                        {doctor.user?.name}
                                    </h3>

                                    <p className="text-blue-600 font-medium mt-1">
                                        {doctor.specialization}
                                    </p>

                                    <p className="text-sm text-slate-500 mt-1">
                                        {doctor.department?.name}
                                    </p>

                                    <div className="border-t border-slate-100 mt-5 pt-4 space-y-3">

                                        <p className="text-sm text-slate-600">
                                            Experience:
                                            <span className="font-semibold text-slate-800 ml-1">
                                                {doctor.experienceYears} Years
                                            </span>
                                        </p>

                                        <p className="text-sm text-slate-600">
                                            Consultation Fee:
                                            <span className="font-semibold text-slate-800 ml-1">
                                                ₹{doctor.consultationFee}
                                            </span>
                                        </p>

                                        <Link 
                                            to={`/doctors/${doctor._id}`}
                                            className="block text-center bg-blue-600 text-white py-2.5 rounded-lg mt-5 hover:bg-blue-700"
                                            >

                                               View Profile
                                        
                                        </Link>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>

        </div>

    );
}

export default Home;
