export function OgCard({ name, role, location }: { name: string; role: string; location: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#f3f0e8",
        color: "#1b1914",
        padding: "72px",
      }}
    >
      <div style={{ fontSize: 28, color: "#0f6e56" }}>{location}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 84, lineHeight: 1 }}>{name}</div>
        <div style={{ fontSize: 32 }}>{role}</div>
      </div>
    </div>
  );
}
