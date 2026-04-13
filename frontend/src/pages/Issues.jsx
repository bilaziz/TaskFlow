import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  description: "",
  project: "",
  assignedTo: "",
  priority: "medium",
  dueDate: "",
  status: "pending",
};

const Issues = () => {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const [issues, setIssues] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ status: "", priority: "", project: "", search: "" });
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get("/issues", { params });
      setIssues(data);
      setMessage((prev) => (prev.type === "error" ? { type: "", text: "" } : prev));
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Failed to load issues" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
    api.get("/projects").then((res) => setProjects(res.data)).catch(() => null);
    if (isAdmin) api.get("/users").then((res) => setUsers(res.data)).catch(() => null);
  }, []);

  const createOrUpdateIssue = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/issues/${editingId}`, form);
        setMessage({ type: "success", text: "Issue updated" });
      } else {
        await api.post("/issues", form);
        setMessage({ type: "success", text: "Issue created" });
      }
      setForm(initialForm);
      setEditingId("");
      fetchIssues();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Action failed" });
    }
  };

  const editIssue = (issue) => {
    setEditingId(issue._id);
    setForm({
      title: issue.title,
      description: issue.description,
      project: issue.project?._id || issue.project,
      assignedTo: issue.assignedTo?._id || issue.assignedTo,
      priority: issue.priority,
      dueDate: issue.dueDate?.slice(0, 10),
      status: issue.status,
    });
  };

  const deleteIssue = async (id) => {
    try {
      await api.delete(`/issues/${id}`);
      setMessage({ type: "success", text: "Issue deleted" });
      fetchIssues();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Delete failed" });
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/issues/${id}`, { status });
      setMessage({ type: "success", text: "Status updated" });
      fetchIssues();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Status update failed" });
    }
  };

  return (
    <div>
      <h2>Issues</h2>
      {message.text && <p style={{ color: message.type === "error" ? "red" : "green" }}>{message.text}</p>}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <input
          placeholder="Search title"
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
        />
        <select value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}>
          <option value="">All status</option>
          <option value="pending">pending</option>
          <option value="in-progress">in-progress</option>
          <option value="done">done</option>
        </select>
        <select value={filters.priority} onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value }))}>
          <option value="">All priority</option>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
        <select value={filters.project} onChange={(e) => setFilters((p) => ({ ...p, project: e.target.value }))}>
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>{p.title}</option>
          ))}
        </select>
        <button onClick={fetchIssues}>Apply</button>
      </div>

      {isAdmin && (
        <form onSubmit={createOrUpdateIssue} style={{ display: "grid", gap: 8, maxWidth: 540, marginBottom: 20 }}>
          <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required={isAdmin} />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required={isAdmin} />
          <select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} required={isAdmin}>
            <option value="">Select project</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>{p.title}</option>
            ))}
          </select>
          <select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} required={isAdmin}>
            <option value="">Assign user</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>{u.name}</option>
            ))}
          </select>
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
          <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required={isAdmin} />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="pending">pending</option>
            <option value="in-progress">in-progress</option>
            <option value="done">done</option>
          </select>
          <button type="submit">
            {editingId ? "Update issue" : "Create issue"}
          </button>
        </form>
      )}

      {loading ? <p>Loading issues...</p> : (
        <div style={{ display: "grid", gap: 10 }}>
          {issues.map((issue) => (
            <div key={issue._id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
              <h4>{issue.title}</h4>
              <p>{issue.description}</p>
              <p>Status: {issue.status} | Priority: {issue.priority}</p>
              <p>Project: {issue.project?.title || "-"}</p>
              <p>Assigned: {issue.assignedTo?.name || "-"}</p>
              <div style={{ display: "flex", gap: 8 }}>
                {isAdmin && <button onClick={() => editIssue(issue)}>Edit</button>}
                {isAdmin && <button onClick={() => deleteIssue(issue._id)}>Delete</button>}
                {!isAdmin && (issue.assignedTo?._id === user.id || issue.assignedTo === user.id) && (
                  <select value={issue.status} onChange={(e) => updateStatus(issue._id, e.target.value)}>
                    <option value="pending">pending</option>
                    <option value="in-progress">in-progress</option>
                    <option value="done">done</option>
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Issues;
