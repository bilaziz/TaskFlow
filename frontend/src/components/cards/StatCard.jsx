const StatCard = ({ title, value }) => (
  <div style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8, minWidth: 180 }}>
    <p style={{ margin: 0, color: "#555" }}>{title}</p>
    <h3 style={{ margin: "8px 0 0 0" }}>{value}</h3>
  </div>
);

export default StatCard;
