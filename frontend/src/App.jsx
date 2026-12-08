import { Route, Routes } from "react-router-dom";
import  Home from "./pages/Home";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Doctors from "./pages/Doctors";
import DoctorsDetails from "./pages/DoctorsDetails";
import Departments from "./pages/Departments";
import Appointments from "./pages/Appointments";
import { useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import api from "./services/api";
import { login } from "./redux/slices/authSlice";
import ProtectedRoute from "./components/ProtectedRoute";
import PatientDashboard from "./pages/patientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import BookAppointment from "./pages/BookAppointment";

function App(){

  const dispatch = useDispatch();
  const [checkingAuth, setCheckingAuth] = useState(true);

  //checking logged in users..
  useEffect(() => {

    const checkAuth = async()=>{

      try {
        
          const response = await api.get("/user/me");

          dispatch(login(response.data.user))

      } catch (error) {
        
      }finally{
        setCheckingAuth(false)
      }

    }

    checkAuth();

  },[dispatch]);

    if(checkingAuth){
      return <div className="text-center p-10">Checking session...</div>
  }

  return(
    <>

    <Navbar/>
    <Routes>

        <Route path="/" element={<Home/>}/>

        <Route path="/login" element={<Login/>}/>

        <Route path="/register" element={<Register/>}/>

        <Route 
            path="/patient/dashboard"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                  <PatientDashboard/>
              </ProtectedRoute>
            }
            />

            <Route 
            path="/doctor/dashboard"
            element={
              <ProtectedRoute allowedRoles={["doctor"]}>
                  <DoctorDashboard/>
              </ProtectedRoute>
            }
            />

            <Route 
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboard/>
              </ProtectedRoute>
            }
            />

        <Route path="/doctors" element={<Doctors/>}/>

        <Route path="/doctors/:id" element={<DoctorsDetails/>}/>

        <Route path="/departments" element={<Departments/>}/>

        <Route 
            path="/appointments"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                  <Appointments/>
              </ProtectedRoute>
            }
            />

            <Route 
            path="/doctors/:id/book"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                  <BookAppointment/>
              </ProtectedRoute>
            }
            />

        <Route path="*" element={<h1>404 - Page Not Found</h1>} />

    </Routes>
  
  </>
  )
}

export default App;