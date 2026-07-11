import React from "react";
import "../css/FloorplanViewer.css";

const FloorplanViewer = ({ result, image, roomDetails, isGenerating, isRegenerating }) => {
  // Show loading state when generating
  if (isGenerating || isRegenerating) {
    return (
      <div className="floorplan-viewer" style={{ position: "relative", minHeight: "300px" }}>
        <div style={{ 
          position: "absolute", 
          top: "50%", 
          left: "50%", 
          transform: "translate(-50%, -50%)",
          textAlign: "center",
          opacity: 0.8
        }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔄</div>
          <p style={{ fontSize: "16px", fontWeight: "500" }}>Retrieving best floorplan...</p>
          <p className="muted">Designing for you</p>
        </div>
      </div>
    );
  }
  
  // Show no match message
  if (result && !image && result.includes("❌")) {
    return (
      <div className="floorplan-viewer" style={{ textAlign: "center", padding: "60px 20px" }}>
        <div style={{ fontSize: "64px", marginBottom: "20px" }}>🔍</div>
        <p style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px", color: "#ff6b6b" }}>
          No Match Found
        </p>
        <p style={{ fontSize: "16px", lineHeight: "1.6", maxWidth: "600px", margin: "0 auto" }}>
          {result}
        </p>
        <div style={{ marginTop: "30px", padding: "20px", backgroundColor: "rgba(107, 142, 35, 0.1)", borderRadius: "8px", maxWidth: "500px", margin: "30px auto 0" }}>
          <p style={{ fontWeight: "600", marginBottom: "12px" }}>💡 Suggestions:</p>
          <ul style={{ textAlign: "left", listStyle: "none", padding: 0, margin: 0 }}>
            <li style={{ marginBottom: "8px" }}>• Try adjusting room counts</li>
            <li style={{ marginBottom: "8px" }}>• Modify the square footage</li>
            <li style={{ marginBottom: "8px" }}>• Reduce or increase specific room types</li>
            <li>• Check if your area requirements are reasonable</li>
          </ul>
        </div>
      </div>
    );
  }
  
  if (!result && !image) {
    return (
      <div className="floorplan-viewer">
        <p>No floorplan generated yet...</p>
      </div>
    );
  }

  // if backend returns image in future:
  // if (result.startsWith("data:image") || result.endsWith(".png")) {
  //   return (
  //     <div className="floorplan-viewer">
  //       <img src={result} alt="Generated Floorplan" />
  //     </div>
  //   );
  // }

  // Helper function to convert BGR to hex (OpenCV uses BGR, web needs RGB)
  const bgrToHex = (bgr) => {
    if (!bgr || !Array.isArray(bgr) || bgr.length !== 3) return "#000000";
    // Convert BGR to RGB by reversing the array
    const rgb = [bgr[2], bgr[1], bgr[0]];
    return "#" + rgb.map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    }).join("");
  };

  if (image) {
    return (
      <div className="floorplan-viewer">
        <h3>Generated Floorplan</h3>
        <img src={image} alt="Generated Floorplan" />
        {result && <p className="muted" style={{ marginTop: 8 }}>{result}</p>}
        
        {roomDetails && roomDetails.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <h4 style={{ marginBottom: 12 }}>Room Dimensions</h4>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #333" }}>
                  <th style={{ padding: "8px", textAlign: "left" }}>Room</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Width (ft)</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Height (ft)</th>
                  <th style={{ padding: "8px", textAlign: "right" }}>Area (ft²)</th>
                </tr>
              </thead>
              <tbody>
                {roomDetails.map((room, index) => (
                  <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                    <td style={{ padding: "8px" }}>
                      <span 
                        style={{ 
                          display: "inline-block",
                          width: 16,
                          height: 16,
                          backgroundColor: bgrToHex(room.Color),
                          marginRight: 8,
                          verticalAlign: "middle",
                          border: "1px solid #666"
                        }}
                      />
                      {room.Room}
                    </td>
                    <td style={{ padding: "8px", textAlign: "right" }}>{room.Width_ft}</td>
                    <td style={{ padding: "8px", textAlign: "right" }}>{room.Height_ft}</td>
                    <td style={{ padding: "8px", textAlign: "right" }}>{room['Area_ft²']}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="floorplan-viewer">
      <h3>Generated Floorplan</h3>
      <p>{result}</p>
    </div>
  );
};

export default FloorplanViewer;
