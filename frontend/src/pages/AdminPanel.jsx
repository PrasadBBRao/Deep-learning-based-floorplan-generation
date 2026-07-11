import React, { useEffect, useState } from "react";
import { fetchChats, fetchUsers, fetchUserChats } from "../utils/api";
import "../css/AdminPanel.css";

const AdminPanel = () => {
  const [chats, setChats] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUsername, setSelectedUsername] = useState("");

  useEffect(() => {
    fetchUsers().then((res) => setUsers(res.data));
  }, []);

  const loadUserChats = async (userId) => {
    setSelectedUserId(userId);
    const user = users.find((u) => u.id === userId);
    setSelectedUsername(user ? user.username : "");
    const res = await fetchUserChats(userId);
    setChats(res.data);
  };

  // Helper function to convert BGR to hex
  const bgrToHex = (bgr) => {
    if (!bgr || !Array.isArray(bgr) || bgr.length !== 3) return "#000000";
    const rgb = [bgr[2], bgr[1], bgr[0]];
    return "#" + rgb.map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    }).join("");
  };

  return (
    <div className="admin-container container">
      <div className="surface card">
        <h2>Admin Panel</h2>
        <div className="row mt-16">
          <div className="surface card" style={{ flex: 1 }}>
            <h3>Users ({users.length})</h3>
            <div className="stack-md">
              {users.length === 0 && <p className="muted">No users found.</p>}
              {users.map((u) => (
                <button key={u.id} className={selectedUserId === u.id ? "active" : ""} onClick={() => loadUserChats(u.id)}>
                  {u.username}
                </button>
              ))}
            </div>
          </div>
          <div className="surface card" style={{ flex: 2 }}>
            <h3>Floorplans {selectedUserId ? `(${selectedUsername})` : ""}</h3>
            <div className="stack-md">
              {selectedUserId && chats.map((chat) => (
                <div key={chat.id} className="chat-item">
                  <div style={{ marginBottom: 12 }}>
                    <p><b>{selectedUsername}:</b> {chat.prompt}</p>
                    <p className="response">→ {chat.response}</p>
                  </div>
                  {chat.image && (
                    <div style={{ marginBottom: 12 }}>
                      <img src={chat.image} alt="Floorplan" style={{ maxWidth: "100%", border: "1px solid #333", borderRadius: 4 }} />
                    </div>
                  )}
                  {chat.room_details && chat.room_details.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <p style={{ fontWeight: 600, marginBottom: 8 }}>Room Dimensions:</p>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                        <thead>
                          <tr style={{ borderBottom: "2px solid #333" }}>
                            <th style={{ padding: "6px", textAlign: "left" }}>Room</th>
                            <th style={{ padding: "6px", textAlign: "right" }}>Width</th>
                            <th style={{ padding: "6px", textAlign: "right" }}>Height</th>
                            <th style={{ padding: "6px", textAlign: "right" }}>Area</th>
                          </tr>
                        </thead>
                        <tbody>
                          {chat.room_details.map((room, index) => (
                            <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                              <td style={{ padding: "6px" }}>
                                <span 
                                  style={{ 
                                    display: "inline-block",
                                    width: 12,
                                    height: 12,
                                    backgroundColor: bgrToHex(room.Color),
                                    marginRight: 6,
                                    verticalAlign: "middle",
                                    border: "1px solid #666"
                                  }}
                                />
                                {room.Room}
                              </td>
                              <td style={{ padding: "6px", textAlign: "right" }}>{room.Width_ft} ft</td>
                              <td style={{ padding: "6px", textAlign: "right" }}>{room.Height_ft} ft</td>
                              <td style={{ padding: "6px", textAlign: "right" }}>{room['Area_ft²']} ft²</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
              {selectedUserId && chats.length === 0 && <p className="muted">No floorplans found.</p>}
              {!selectedUserId && <p className="muted">Select a user to view their floorplans.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
