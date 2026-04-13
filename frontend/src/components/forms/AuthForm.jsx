const AuthForm = ({ form, setForm, onSubmit, loading, buttonText, error }) => (
  <form onSubmit={onSubmit} style={{ maxWidth: 420, margin: "24px auto", display: "grid", gap: 10 }}>
    {form.name !== undefined && (
      <input
        placeholder="Name"
        value={form.name}
        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
        required
      />
    )}
    <input
      type="email"
      placeholder="Email"
      value={form.email}
      onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
      required
    />
    <input
      type="password"
      placeholder="Password"
      value={form.password}
      onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
      required
    />
    {form.role !== undefined && (
      <select value={form.role} onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}>
        <option value="member">member</option>
        <option value="admin">admin</option>
      </select>
    )}
    {error && <p style={{ color: "red" }}>{error}</p>}
    <button type="submit" disabled={loading}>
      {loading ? "Please wait..." : buttonText}
    </button>
  </form>
);

export default AuthForm;
