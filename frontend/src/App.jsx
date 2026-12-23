import { Navigate, Route, Routes } from "react-router-dom";
import  Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import Doctors from "./pages/public/Doctors";
import DoctorsDetails from "./pages/public/DoctorsDetails";
import Departments from "./pages/public/Departments";
import Appointments from "./pages/patient/Appointments";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import api from "./services/api";
import { login,logout } from "./redux/slices/authSlice";
import ProtectedRoute from "./components/ProtectedRoute";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import BookAppointment from "./pages/public/BookAppointment";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import PatientDashboard from "./pages/patient/PatientDashboard";
import PublicLayout from "./layouts/PublicLayout";
import PatientLayout from "./layouts/PatientLayout";
import DoctorLayout from "./layouts/DoctorLayout";
import AdminLayout from "./layouts/AdminLayout";
import DoctorAppointments from "./pages/doctor/DoctorAppointments";
import MySchedule from "./pages/doctor/MySchedule";
import ManageDepartment from "./pages/Admin/ManageDepartment";
import ManageUsers from "./pages/Admin/ManageUsers";
import ManageDoctors from "./pages/Admin/ManageDoctors";
import ManageSchedules from "./pages/Admin/ManageSchedules";
import ManageAppointments from "./pages/Admin/ManageAppointments";

function App(){

  const dispatch = useDispatch();
  const [checkingAuth, setCheckingAuth] = useState(true);

  //checking logged in users..
  useEffect(() => {

    const checkAuth = async()=>{

      try {
        
          const response = await api.get("/user/me");

          dispatch(login(response.data.user))

          } catch(error) {
        if(error.response?.status === 401){
            dispatch(logout());
        } else {
            console.error(error);
          }
        } finally {
            setCheckingAuth(false);
      } 

    }

    checkAuth();

  },[dispatch]);

  function HomeRoute() {

    const {user, isAuthenticated} = useSelector((state) => state.auth);

    if(isAuthenticated && user?.role === "patient"){
    return <Navigate to="/patient/dashboard" replace />;
}

    if(isAuthenticated && user?.role === "doctor"){
        return <Navigate to="/doctor/dashboard" replace />;
    }

    if(isAuthenticated && user?.role === "admin"){
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <Home />;
}

    if(checkingAuth){
      return <div className="text-center p-10">Checking session...</div>
  }

  return(
    <>

    
    <Routes>

         {/*Public Routes  */}

            <Route element={<PublicLayout/>}>

            <Route path="/" element={<HomeRoute/>}/>

            <Route path="/login" element={<Login/>}/>

            <Route path="/register" element={<Register/>}/>

            <Route path="/doctors" element={<Doctors/>}/>

            <Route path="/doctors/:id" element={<DoctorsDetails/>}/>

            <Route path="/departments" element={<Departments/>}/>

        </Route>

        {/*patient Routes  */}

        <Route 
            
              element={
                <ProtectedRoute allowedRoles={["patient"]}>
                    <PatientLayout/>
                </ProtectedRoute>
              }
              >
              
              <Route path="/patient/dashboard" element={<PatientDashboard/>}/>

              <Route path="/appointments" element={<Appointments/>}/>

              <Route path="/doctors/:id/book" element={<BookAppointment/>}/>

        </Route>

            {/*Doctor Routes  */}

            <Route
            
                element={
                  <ProtectedRoute allowedRoles={["doctor"]}>
                      <DoctorLayout/>
                  </ProtectedRoute>
                }
                >
                  
                  <Route path="/doctor/dashboard" element={<DoctorDashboard/>}/>

                  <Route path="/doctor/appointments" element={<DoctorAppointments/>}/>

                  <Route path="/doctor/schedule" element={<MySchedule/>}/>
          
          </Route>
            
            {/*Admin Routes  */}

            <Route 
            
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminLayout/>
                  </ProtectedRoute>
                }
                >
                  
                  <Route path="/admin/dashboard" element={<AdminDashboard/>}/>

                  <Route path="/admin/departments" element={<ManageDepartment/>}/>

                  <Route path="/admin/users" element={<ManageUsers/>}/>

                  <Route path="/admin/doctors" element={<ManageDoctors/>}/>

                  <Route path="/admin/schedules" element={<ManageSchedules/>}/>

                  <Route path="/admin/appointments" element={<ManageAppointments/>}/>

            </Route>

        

        

        <Route path="*" element={<h1>404 - Page Not Found</h1>} />

    </Routes>
  
  </>
  )
}

export default App;