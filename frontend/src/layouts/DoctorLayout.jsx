import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

function DoctorLayout() {

    return(
        
        <>

            <Navbar/>
            <Outlet/>

        </>

    )

}
export default DoctorLayout;