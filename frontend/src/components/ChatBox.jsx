import React from "react";
import "../css/ChatBox.css";

const ChatBox = ({ chats }) => {
  return (
    <div className="chatbox">
      <h3>Chat History</h3>
      <div className="chatbox-messages">
        {chats.length === 0 && <p>No chats yet...</p>}
        {chats.map((chat, index) => (
          <div key={index} className="chat-item">
            <p><b>User:</b> {chat.prompt}</p>
            <p className="response"><b>System:</b> {chat.response}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatBox;
