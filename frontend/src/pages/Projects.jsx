import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = { title: "", description: "", startDate: "", endDate: "", status: "planned" };

const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const isAdmin = user.role === "admin";

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/projects");
      setProjects(data);
      setMessage((prev) => (prev.type === "error" ? { type: "", text: "" } : prev));
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Failed to load projects" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    if (isAdmin) {
      api.get("/users").then((res) => setUsers(res.data)).catch(() => null);
    }
  }, []);

  const submitProject = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, { ...form, members: selectedMembers });
        setMessage({ type: "success", text: "Project updated" });
      } else {
        await api.post("/projects", { ...form, members: selectedMembers });
        setMessage({ type: "success", text: "Project created" });
      }
      setEditingId("");
      setForm(emptyForm);
      setSelectedMembers([]);
      fetchProjects();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Action failed" });
    }
  };

  const onEdit = (project) => {
    setEditingId(project._id);
    setForm({
      title: project.title,
      description: project.description,
      startDate: project.startDate?.slice(0, 10),
      endDate: project.endDate?.slice(0, 10),
      status: project.status,
    });
    setSelectedMembers((project.members || []).map((m) => m._id || m));
  };

  const onDelete = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      setMessage({ type: "success", text: "Project deleted" });
      fetchProjects();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Delete failed" });
    }
  };

  return (
    <div>
      <h2>Projects</h2>
      {message.text && <p style={{ color: message.type === "error" ? "red" : "green" }}>{message.text}</p>}
      {isAdmin && (
        <form onSubmit={submitProject} style={{ display: "grid", gap: 8, maxWidth: 520 }}>
          <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
          <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="planned">planned</option>
            <option value="active">active</option>
            <option value="completed">completed</option>
            <option value="on-hold">on-hold</option>
          </select>
          <select
            multiple
            value={selectedMembers}
            onChange={(e) =>
              setSelectedMembers(Array.from(e.target.selectedOptions, (opt) => opt.value))
            }
          >
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
          <button type="submit">{editingId ? "Update project" : "Create project"}</button>
        </form>
      )}
      {loading ? <p>Loading projects...</p> : (
        <div style={{ marginTop: 20, display: "grid", gap: 10 }}>
          {projects.map((p) => (
            <div key={p._id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
              <h4>{p.title}</h4>
              <p>{p.description}</p>
              <p>Status: {p.status}</p>
              {isAdmin && (
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => onEdit(p)}>Edit</button>
                  <button onClick={() => onDelete(p._id)}>Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;
