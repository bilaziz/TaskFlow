import { useEffect, useState } from "react";
import StatCard from "../components/cards/StatCard";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const path = user.role === "admin" ? "/dashboard/admin" : "/dashboard/member";
        const res = await api.get(path);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user.role]);

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  const entries = Object.entries(data || {});
  return (
    <div>
      <h2>Dashboard</h2>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {entries
          .filter(([, value]) => typeof value !== "object")
          .map(([key, value]) => <StatCard key={key} title={key} value={value} />)}
      </div>
    </div>
  );
};

export default Dashboard;
