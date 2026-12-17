import { ImageResponse } from "next/og";

export const alt = "Boards, a team project and issue tracker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f3efe6",
          color: "#1d1916",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", width: 36, height: 36, flexWrap: "wrap", gap: 4 }}>
              <div style={{ width: 16, height: 16, background: "#9a4e2c", borderRadius: 3 }} />
              <div style={{ width: 16, height: 16, background: "#c48968", borderRadius: 3 }} />
              <div style={{ width: 16, height: 16, background: "#d7b09a", borderRadius: 3 }} />
              <div style={{ width: 16, height: 16, background: "#1d1916", borderRadius: 3 }} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 650 }}>Boards</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 860 }}>
            <div style={{ fontSize: 68, lineHeight: 1.05, letterSpacing: -1.5 }}>
              The work, the status, and the conversation.
            </div>
            <div style={{ marginTop: 24, fontSize: 28, color: "#6d645b" }}>
              Workspaces, projects, kanban, and an activity feed.
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {["Backlog", "In progress", "In review", "Done"].map((column) => (
              <div
                key={column}
                style={{
                  display: "flex",
                  background: "#fffdf8",
                  border: "1px solid #e2d9c8",
                  borderRadius: 14,
                  padding: "10px 16px",
                  fontSize: 20,
                }}
              >
                {column}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
