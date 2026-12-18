import { useEffect, useState } from "react";
import api from "../../services/api";

function AdminDashboard() {

    const [stats,setStats] = useState(null);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    //fetch dashboard statistics..
    useEffect(() => {

        const fetchDashboardStats = async() => {

            try {

                const response = await api.get("/dashboard/dashboard-stat");

                setStats(response.data.stats);

            } catch(error) {
                console.error(error);

                setError(
                    error.response?.data?.message || "Failed to load dashboard statistics"
                );

            } finally {
                setLoading(false);
            }

        };

        fetchDashboardStats();

    },[]);

    if(loading){
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <h2 className="text-xl font-semibold text-blue-600">
                    Loading admin dashboard...
                </h2>
            </div>
        );
    }

    const dashboardCards = [

        {
            title:"Total Patients",
            value:stats?.patient?.total || 0,
            color:"text-blue-600"
        },

            {
                title:"Total Doctors",
                value:stats?.doctors?.total || 0,
                color:"text-teal-600"
            },

        {
            title:"Active Doctors",
            value:stats?.doctors?.active || 0,
            color:"text-green-600"
        },

                {
                    title:"Total Departments",
                    value:stats?.departments?.total || 0,
                    color:"text-purple-600"
                },

        {
            title:"Active Departments",
            value:stats?.departments?.active || 0,
            color:"text-green-600"
        },

    {
        title:"Total Appointments",
        value:stats?.appointments?.total || 0,
        color:"text-blue-600"
    },

        {
            title:"Today's Appointments",
            value:stats?.appointments?.today || 0,
            color:"text-orange-600"
        }

    ];

    return(

        <div className="min-h-screen bg-slate-50 py-12 px-6">

                <div className="max-w-6xl mx-auto">

                {/* Welcome Section */}


                <div className="mb-8">

                    <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                        MediSlot / Admin Dashboard
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        Admin Dashboard
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Monitor and manage your hospital activities.
                    </p>

                </div>

                

                {error && (

                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
                        {error}
                    </div>

                )}

                {!error && stats && (

                    <>

                        {/* Dashboard Statistics */}

                        <h2 className="text-xl font-bold text-slate-800 mb-5">
                            Hospital Overview
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

                            {dashboardCards.map((card,index)=>(

                                <div
                                    key={index}
                                    className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
                                >

                                    <p className="text-sm text-slate-500">
                                        {card.title}
                                    </p>

                                    <h2 className={`text-3xl font-bold mt-3 ${card.color}`}>
                                        {card.value}
                                    </h2>

                                </div>

                            ))}

                        </div>

                        {/* Appointment Statistics */}

                        <div className="mb-5">

                            <h2 className="text-xl font-bold text-slate-800">
                                Appointment Overview
                            </h2>

                            <p className="text-slate-500 text-sm mt-2">
                                Overview of appointment statuses across the hospital.
                            </p>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                                <p className="text-sm text-slate-500">
                                    Pending
                                </p>

                                <h2 className="text-3xl font-bold text-yellow-600 mt-3">
                                    {stats.byStatus?.pending || 0}
                                </h2>

                            </div>

                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                                <p className="text-sm text-slate-500">
                                    Confirmed
                                </p>

                                <h2 className="text-3xl font-bold text-blue-600 mt-3">
                                    {stats.byStatus?.confirmed || 0}
                                </h2>

                            </div>

                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                                <p className="text-sm text-slate-500">
                                    Completed
                                </p>

                                <h2 className="text-3xl font-bold text-green-600 mt-3">
                                    {stats.byStatus?.completed || 0}
                                </h2>

                            </div>

                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                                <p className="text-sm text-slate-500">
                                    Cancelled
                                </p>

                                <h2 className="text-3xl font-bold text-red-600 mt-3">
                                    {stats.byStatus?.cancelled || 0}
                                </h2>

                            </div>

                        </div>

                    </>

                )}

            </div>

        </div>

    )

}
export default AdminDashboard;