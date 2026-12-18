import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

function PatientLayout() {

    return(
        
        <>

            <Navbar/>
            <Outlet/>

        </>

    )

}
export default PatientLayout;