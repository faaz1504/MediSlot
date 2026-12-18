import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

function AdminLayout() {

    return(
        
        <>

            <Navbar/>
            <Outlet/>

        </>

    )

}
export default AdminLayout;