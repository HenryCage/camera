"use client";

import { useRef, useState } from "react";

type Message = {
  id: number;
  role: "user" | "ai";
  type: "text" | "image";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "ai",
      type: "text",
      content: "Click the camera 📸 and snap a rock!",
    },
  ]);

  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // 📸 Start camera
  const startCamera = async () => {
    setCameraOpen(true);

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
    });

    streamRef.current = stream;

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  };

  // 🛑 Stop camera
  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    setCameraOpen(false);
  };

  // 📷 Capture image
  const captureImage = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    const imageUrl = canvas.toDataURL("image/png");

    const newMessage: Message = {
      id: Date.now(),
      role: "user",
      type: "image",
      content: imageUrl,
    };

    setMessages((prev) => [...prev, newMessage]);

    stopCamera();
  };

  return (
    <div className="container">
      {/* CHAT */}
      <div className="chatBox">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`message ${msg.role === "user" ? "user" : "ai"}`}
          >
            {msg.type === "text" && <p>{msg.content}</p>}

            {msg.type === "image" && (
              <img src={msg.content} className="chatImage" />
            )}
          </div>
        ))}
      </div>

      {/* CAMERA MODAL */}
      {cameraOpen && (
        <div className="cameraModal">
          <video ref={videoRef} autoPlay className="cameraView" />

          <div className="cameraControls">
            <button onClick={captureImage}>📸 Capture</button>
            <button onClick={stopCamera}>❌ Close</button>
          </div>
        </div>
      )}

      {/* INPUT AREA */}
      <div className="inputArea">
        <button className="cameraBtn" onClick={startCamera}>
          📸
        </button>

        <input type="text" placeholder="Type a message..." disabled />

        <button disabled className="sendBtn">
          Send
        </button>
      </div>
    </div>
  );
}