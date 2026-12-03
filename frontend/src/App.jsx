import { Route, Routes } from "react-router-dom";
import  Home from "./pages/Home";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Doctors from "./pages/Doctors";
import DoctorsDetails from "./pages/DoctorsDetails";
import Departments from "./pages/Departments";
import Appointments from "./pages/Appointments";

function App(){
  return(
    <>

    <Navbar/>
    <Routes>

        <Route path="/" element={<Home/>}/>

        <Route path="/login" element={<Login/>}/>

        <Route path="/register" element={<Register/>}/>

        <Route path="/doctors" element={<Doctors/>}/>

        <Route path="/doctors/:id" element={<DoctorsDetails/>}/>

        <Route path="/department" element={<Departments/>}/>

        <Route path="/appointment" element={<Appointments/>}/>

        <Route path="*" element={<h1>404 - Page Not Found</h1>} />

    </Routes>
  
  </>
  )
}

export default App;