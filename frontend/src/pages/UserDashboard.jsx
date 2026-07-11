import React, { useState } from "react";
import { previewFloorplan, confirmFloorplan, regenerateFloorplan } from "../utils/api";
import ChatBox from "../components/ChatBox";
import FloorplanViewer from "../components/FloorplanViewer";
import "../css/UserDashboard.css";

const UserDashboard = ({ user }) => {
  const [mode, setMode] = useState("text");
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [image, setImage] = useState("");
  const [roomDetails, setRoomDetails] = useState(null);
  const [chats, setChats] = useState([]);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasNoMatch, setHasNoMatch] = useState(false);

  const [formData, setFormData] = useState({
    bedrooms: 2,
    bathrooms: 1,
    living_rooms: 1,
    balcony: "Yes",
    kitchen: "Closed",
    sq_ft: 900,
  });

  const handleVoiceInput = () => {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    
    recognition.onstart = () => {
      console.log("Voice recognition started");
    };
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log("Voice input detected:", transcript);
      setPrompt(transcript);
    };
    
    recognition.onerror = (err) => {
      console.error("Voice recognition error:", err.error);
      alert("Voice error: " + err.error);
    };
    
    recognition.onend = () => {
      console.log("Voice recognition ended");
    };
    
    recognition.start();
  };

  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      setHasNoMatch(false);
      let finalPrompt = prompt;
      if (mode === "form") {
        finalPrompt = `${formData.bedrooms} bedroom, ${formData.bathrooms} bathroom, ${formData.living_rooms} living room, balcony: ${formData.balcony}, kitchen: ${formData.kitchen}, ${formData.sq_ft} sq ft`;
      }

      const { data } = await previewFloorplan({ prompt: finalPrompt, input_type: mode });
      setResult(data.text);
      setImage(data.image);
      setRoomDetails(data.room_details || null);
      setHasNoMatch(data.no_match || false);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirm = async () => {
    let finalPrompt = prompt;
    if (mode === "form") {
      finalPrompt = `${formData.bedrooms} bedroom, ${formData.bathrooms} bathroom, ${formData.living_rooms} living room, balcony: ${formData.balcony}, kitchen: ${formData.kitchen}, ${formData.sq_ft} sq ft`;
    }
    const { data } = await confirmFloorplan({ prompt: finalPrompt, input_type: mode });
    setChats([...chats, { prompt: data.prompt, response: data.response, image: data.image }]);
  };

  const handleRegenerate = async () => {
    if (isRegenerating) return; // Prevent multiple clicks
    
    try {
      setIsRegenerating(true);
      setHasNoMatch(false);
      let finalPrompt = prompt;
      if (mode === "form") {
        finalPrompt = `${formData.bedrooms} bedroom, ${formData.bathrooms} bathroom, ${formData.living_rooms} living room, balcony: ${formData.balcony}, kitchen: ${formData.kitchen}, ${formData.sq_ft} sq ft`;
      }

      console.log("Regenerating with prompt:", finalPrompt);
      const response = await regenerateFloorplan({ prompt: finalPrompt, input_type: mode });
      console.log("Regenerate response:", response);
      
      if (response && response.data) {
        setResult(response.data.text);
        setImage(response.data.image);
        setRoomDetails(response.data.room_details || null);
        setHasNoMatch(response.data.no_match || false);
      } else {
        console.error("Invalid response structure:", response);
        alert("Error: Invalid response from server");
      }
    } catch (error) {
      console.error("Regenerate error:", error);
      alert("Error regenerating floorplan: " + (error.message || "Unknown error"));
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <div className="dashboard-container container">
      <div className="surface card">
        <div className="card-header">
          <h2>Welcome, {user.username}</h2>
          <span className="badge">Beta</span>
        </div>

      <div className="mode-buttons">
        <button className={mode === "text" ? "active" : ""} onClick={() => setMode("text")}>Text</button>
        <button className={mode === "form" ? "active" : ""} onClick={() => setMode("form")}>Form</button>
        <button className={mode === "voice" ? "active" : ""} onClick={() => setMode("voice")}>Voice</button>
      </div>

      {mode === "text" && (
        <>
          <textarea
            placeholder="Enter requirements... (e.g., 2 bedrooms, 1 kitchen, 2 bathrooms, 1 living room, 900 sq ft)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <small className="muted" style={{ display: "block", marginTop: 8 }}>
            💡 Tip: Include your desired square footage (e.g., "900 sq ft") for better area-matched results
          </small>
        </>
      )}

      {mode === "form" && (
        <div className="stack-md">
          <div>
            <label className="muted">Bedrooms</label>
            <input type="number" value={formData.bedrooms} onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })} placeholder="e.g. 2" />
            <small className="muted">Total number of bedrooms desired.</small>
          </div>
          <div>
            <label className="muted">Bathrooms</label>
            <input type="number" value={formData.bathrooms} onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })} placeholder="e.g. 1" />
            <small className="muted">Include attached or common bathrooms as needed.</small>
          </div>
          <div>
            <label className="muted">Living Rooms</label>
            <input type="number" value={formData.living_rooms} onChange={(e) => setFormData({ ...formData, living_rooms: e.target.value })} placeholder="e.g. 1" min="1" max="3" />
            <small className="muted">Number of living/sitting areas (usually 1-2).</small>
          </div>
          <div>
            <label className="muted">Total Area (sq ft)</label>
            <input type="number" value={formData.sq_ft} onChange={(e) => setFormData({ ...formData, sq_ft: e.target.value })} placeholder="e.g. 900" min="200" max="5000" />
            <small className="muted">Total square footage of the floorplan.</small>
          </div>
          <div className="row">
            <div>
              <label className="muted">Balcony</label>
              <select value={formData.balcony} onChange={(e) => setFormData({ ...formData, balcony: e.target.value })}>
                <option>Yes</option>
                <option>No</option>
              </select>
            </div>
            <div>
              <label className="muted">Kitchen Type</label>
              <select value={formData.kitchen} onChange={(e) => setFormData({ ...formData, kitchen: e.target.value })}>
                <option>Open</option>
                <option>Closed</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {mode === "voice" && (
        <>
          <button onClick={handleVoiceInput}>🎤 Start Voice Input</button>
          <p>Detected: {prompt}</p>
        </>
      )}

      <div className="mt-24" style={{ display: "flex", gap: 10 }}>
        <button onClick={handleGenerate} disabled={isGenerating}>
          {isGenerating ? "🔄 Generating..." : "Generate Preview"}
        </button>
        {image && !hasNoMatch && (
          <>
            <button className="btn-secondary" onClick={handleConfirm}>Save</button>
            <button 
              className="btn-warning" 
              onClick={handleRegenerate}
              disabled={isRegenerating}
            >
              {isRegenerating ? "🔄 Regenerating..." : "Not Satisfied? Generate Again"}
            </button>
          </>
        )}
      </div>

      <div className="stack-lg mt-24">
        <FloorplanViewer result={result} image={image} roomDetails={roomDetails} isGenerating={isGenerating} isRegenerating={isRegenerating} />
        <ChatBox chats={chats} />
      </div>
      </div>
    </div>
  );
};

export default UserDashboard;
