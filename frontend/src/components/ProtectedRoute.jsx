import { useSelector } from "react-redux";
import { Navigate} from "react-router-dom";

function ProtectedRoute({allowedRoles, children}){

    

    const {user, isAuthenticated} = useSelector((state) =>state.auth);

    const dashboardPaths = {

        patient:"/patient/dashboard",
        doctor:"/doctor/dashboard",
        admin:"/admin/dashboard"
    }

    if(!isAuthenticated){
        return <Navigate to="/login" replace />
    }

    if(!user || !allowedRoles.includes(user.role)){
        return <Navigate to={dashboardPaths[user?.role] || "/"}  replace />
    }

    return children;

}
export default ProtectedRoute;