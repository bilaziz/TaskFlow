import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  if (!isAuthenticated) return null;

  return (
    <nav style={styles.nav}>
      <div>
        <Link to="/dashboard" style={styles.brand}>
          Tracker
        </Link>
      </div>
      <div style={styles.links}>
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/projects">Projects</NavLink>
        <NavLink to="/issues">Issues</NavLink>
      </div>
      <div style={styles.userArea}>
        <span>{user?.name} ({user?.role})</span>
        <button onClick={onLogout}>Logout</button>
      </div>
    </nav>
  );
};

const styles = {
  nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 20px", borderBottom: "1px solid #ddd" },
  brand: { fontWeight: "bold", textDecoration: "none", color: "#111" },
  links: { display: "flex", gap: "12px" },
  userArea: { display: "flex", alignItems: "center", gap: "10px" },
};

export default Navbar;
