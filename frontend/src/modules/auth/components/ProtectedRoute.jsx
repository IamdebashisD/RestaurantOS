import { Navigate, Outlet } from "react-router"
import { useAuth } from "../context/AuthContext"
import Loader from "../../../components/ui/Loader"


export default function ProtectedRoute() {
    const { user, loading } = useAuth()

    // 🔄 Renders a clean loading spinner frame while validating your secure session cookies
    if (loading) {
        return (
            <Loader message={"Validating Security Terminal..."}/>
        )
    }

    //  🛑 If user is no longer authenticated, intercept and bounce them back to /signin
    if (!user) {
        return <Navigate to="/signin" replace />
    }


    // 🔓 Safe to pass through: Renders the target private dashboard view screen content cleanly
    return <Outlet />

}