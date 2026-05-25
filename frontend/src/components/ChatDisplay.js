import React from "react";
import "./ChatDisplay.css";

function ChatDisplay({ messages }) {
  const getMessageClass = (speaker, index) => {
    // Determine if this is speaker 1 or 2 by comparing with first unique speaker
    const firstSpeaker = messages[0].speaker.toLowerCase();
    const isSpeaker1 =
      speaker.toLowerCase() === firstSpeaker ||
      messages
        .slice(0, index)
        .filter((m) => m.speaker.toLowerCase() !== firstSpeaker).length === 0;

    return isSpeaker1 ? "chat-message speaker-1" : "chat-message speaker-2";
  };

  return (
    <div className="chat-display">
      <div className="chat-messages">
        {messages.map((message, index) => (
          <div key={index} className={getMessageClass(message.speaker, index)}>
            <div className="message-speaker">{message.speaker}</div>
            <div className="message-text">{message.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ChatDisplay;
