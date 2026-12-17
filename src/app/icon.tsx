import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f3efe6",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ display: "flex", width: 22, height: 22, flexWrap: "wrap", gap: 2 }}>
          <div style={{ width: 10, height: 10, background: "#9a4e2c", borderRadius: 2 }} />
          <div style={{ width: 10, height: 10, background: "#c48968", borderRadius: 2 }} />
          <div style={{ width: 10, height: 10, background: "#d7b09a", borderRadius: 2 }} />
          <div style={{ width: 10, height: 10, background: "#1d1916", borderRadius: 2 }} />
        </div>
      </div>
    ),
    { ...size },
  );
}
