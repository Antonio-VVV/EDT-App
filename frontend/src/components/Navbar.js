import { NavLink } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
    return (
        <nav className="navbar">
            <NavLink to="/enseignants">Enseignants</NavLink>
            <NavLink to="/salles">Salles</NavLink>
            <NavLink to="/seances">Séances</NavLink>
            <NavLink className="edt" to="/edt">EDT</NavLink>
        </nav>
    );
}