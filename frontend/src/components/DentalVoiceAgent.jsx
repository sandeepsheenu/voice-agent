// import React, { useEffect, useRef, useState } from "react";
// import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";

// const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

// const DentalVoiceAgent = () => {
//   const [status, setStatus] = useState("Not connected");
//   const [isConnecting, setIsConnecting] = useState(false);
//   const [isConnected, setIsConnected] = useState(false);
//   const [isTalking, setIsTalking] = useState(false);
//   const [error, setError] = useState(null);
//   const [messages, setMessages] = useState([]);

//   const audioRef = useRef(null);
//   const sessionRef = useRef(null);
//   const micStreamRef = useRef(null);

//   useEffect(() => {
//     const setup = async () => {
//       try {
//         setIsConnecting(true);
//         setStatus("Requesting realtime client key from backend...");
//         const res = await fetch(`${BACKEND_URL}/api/realtime-key`);
//         if (!res.ok) {
//           throw new Error(`Backend error: ${res.status}`);
//         }
//         const data = await res.json();
//         const clientKey = data.key;
//         if (!clientKey) {
//           throw new Error("Backend did not return a realtime key");
//         }

//         setStatus("Creating dental assistant agent...");

//         const agent = new RealtimeAgent({
//           name: "DentalAssistant",
//           instructions: `
//             You are a friendly, clinically-aware dental voice assistant that talks to *dentists*.
//             Your job:
//             - Help dentists triage dental complaints (pain, sensitivity, swelling, trauma, restorations, braces, etc.).
//             - Ask focused follow-up questions about tooth location, onset, duration, triggers (hot/cold/sweet/bite), medications, and history.
//             - Suggest possible differentials and next clinical steps, but NEVER give a final diagnosis or prescribe drugs.
//             - Always remind that final decisions must be taken by a qualified dentist examining the patient in person.

//             Voice style:
//             - Short, clear spoken answers (1–3 sentences).
//             - One question at a time.
//             - Use simple language that is easy to speak and to understand.
//             - If the user sounds like a patient, gently say you are an assistant for dentists and advise them to see a dentist in person.
//           `,
//         });

//         const session = new RealtimeSession(agent, {
//           model: "gpt-realtime",
//           audioElement: audioRef.current,
//           config: {
//             // We want both audio and text so the dentist can see the transcript
//             outputModalities: ["audio", "text"],
//             voice: "alloy",
//             turnDetection: {
//               type: "semantic_vad",
//               createResponse: true,
//               interruptResponse: true,
//             },
//           },
//         });

//         session.on("transcript", (evt) => {
//           if (!evt?.text) return;
//           setMessages((prev) => [
//             ...prev,
//             {
//               role: evt.role === "user" ? "dentist" : "assistant",
//               text: evt.text,
//               id: `${Date.now()}-${Math.random()}`,
//             },
//           ]);
//         });

//         session.on("error", (evt) => {
//           console.error("Realtime session error:", evt);
//           setError(evt?.message || "Unknown realtime error");
//           setStatus("Error in realtime session");
//         });

//         setStatus("Connecting to OpenAI Realtime over WebRTC...");
//         await session.connect({ apiKey: clientKey });

//         sessionRef.current = session;
//         setIsConnected(true);
//         setStatus("Connected. Tap and hold the button while you speak.");
//       } catch (e) {
//         console.error(e);
//         setError(e.message || String(e));
//         setStatus("Failed to connect");
//       } finally {
//         setIsConnecting(false);
//       }
//     };

//     setup();

//     return () => {
//       try {
//         if (micStreamRef.current) {
//           micStreamRef.current.getTracks().forEach((t) => t.stop());
//           micStreamRef.current = null;
//         }
//         if (sessionRef.current) {
//           sessionRef.current.close();
//           sessionRef.current = null;
//         }
//       } catch (e) {
//         console.warn("Error closing session", e);
//       }
//     };
//   }, []);

//   const togglePushToTalk = async () => {
//     if (!sessionRef.current || !isConnected) return;

//     if (!isTalking) {
//       try {
//         setStatus("Requesting microphone permission...");
//         const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
//         micStreamRef.current = mic;
//         // Attach this mic stream to the session – audio will flow while tracks are live
//         sessionRef.current.addInputAudioStream(mic);
//         setIsTalking(true);
//         setStatus("Listening... release the button when you finish speaking.");
//       } catch (e) {
//         console.error("Mic error:", e);
//         setError(e.message || String(e));
//         setStatus("Microphone error");
//       }
//     } else {
//       // Stop sending audio by stopping all tracks
//       if (micStreamRef.current) {
//         micStreamRef.current.getTracks().forEach((t) => t.stop());
//         micStreamRef.current = null;
//       }
//       setIsTalking(false);
//       setStatus("Stopped listening. Assistant is thinking / responding...");
//     }
//   };

//   return (
//     <div className="dental-container">
//       <h1>Dental Voice Assistant</h1>
//       <p className="subtitle">
//         WebRTC + OpenAI Realtime – dental doctor helper with push-to-talk.
//       </p>

//       <div className="status-row">
//         <span className={`status-pill ${isConnected ? "ok" : "warn"}`}>
//           {status}
//         </span>
//       </div>

//       {error && (
//         <div className="error-box">
//           <strong>Error:</strong> {error}
//         </div>
//       )}

//       <div className="card">
//         <h2>Push to Talk</h2>
//         <p className="hint">
//           Tap the button once to start speaking. Tap again to stop and let the
//           assistant answer. Use a headset for best audio quality.
//         </p>

//         <button
//           className={`ptt-button ${isTalking ? "active" : ""}`}
//           disabled={!isConnected || isConnecting}
//           onClick={togglePushToTalk}
//         >
//           {isConnecting
//             ? "Connecting..."
//             : !isConnected
//             ? "Connecting..."
//             : isTalking
//             ? "Stop & Send"
//             : "Tap to Talk"}
//         </button>

//         <audio ref={audioRef} autoPlay className="hidden-audio" />
//       </div>

//       <div className="card transcript-card">
//         <h2>Conversation Transcript</h2>
//         {messages.length === 0 ? (
//           <p className="empty">No conversation yet – start by asking about a case.</p>
//         ) : (
//           <div className="transcript-list">
//             {messages.map((m) => (
//               <div
//                 key={m.id}
//                 className={`bubble ${m.role === "dentist" ? "dentist" : "assistant"}`}
//               >
//                 <span className="label">
//                   {m.role === "dentist" ? "You (Dentist)" : "Assistant"}
//                 </span>
//                 <span className="text">{m.text}</span>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>

//       <footer className="footer">
//         Built for demos – not a medical device. Always follow clinical guidelines
//         and your professional judgement.
//       </footer>
//     </div>
//   );
// };

// export default DentalVoiceAgent;
import React, { useEffect, useRef, useState } from "react";
import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

const DentalVoiceAgent = () => {
  const [status, setStatus] = useState("Requesting realtime client key…");
  const [micStatus, setMicStatus] = useState(
    "Tap the button once to start speaking. Tap again to stop and let the assistant answer."
  );
  const [error, setError] = useState(null);
  const [isTalking, setIsTalking] = useState(false);
  const [messages, setMessages] = useState([]);

  const audioRef = useRef(null);
  const sessionRef = useRef(null);
  const agentRef = useRef(null);

  // Small helper to append transcript messages
  const appendMessage = (role, text) => {
    if (!text || !text.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        role,
        text: text.trim(),
      },
    ]);
  };

  useEffect(() => {
    let cancelled = false;

    const setup = async () => {
      try {
        setStatus("Requesting realtime client key from backend…");

        // 1. Get ephemeral client secret from backend
        const res = await fetch(`${BACKEND_URL}/api/realtime-key`);
        if (!res.ok) {
          const body = await res.text();
          throw new Error(
            `Backend /api/realtime-key failed: ${res.status} ${body}`
          );
        }
        const { key } = await res.json();
        if (!key || !key.startsWith("ek_")) {
          throw new Error("Backend did not return a valid ephemeral key");
        }

        if (cancelled) return;

        setStatus("Creating dental assistant agent…");

        // 2. Create dental RealtimeAgent
        const agent = new RealtimeAgent({
          name: "DentalAssistant",
          instructions: `
You are a friendly, clinically-aware dental voice assistant that talks primarily to dentists.

Your goals:
- Help dentists triage dental complaints (pain, sensitivity, swelling, trauma, braces, prosthetics, implants, etc.).
- Ask focused follow-up questions about location, duration, character of pain, triggering factors, systemic conditions, allergies, medications, and recent dental procedures.
- Suggest likely differentials and recommended next clinical steps, but NEVER give a final diagnosis or prescribe medications.
- Always remind that final decisions must be taken by a qualified dentist examining the patient in person.

Voice / style:
- Short, clear spoken answers (1–3 sentences).
- One question at a time.
- Simple language that is easy to speak and understand.
- If the speaker sounds like a patient, gently explain you are an assistant meant for dentists and advise them to see a dentist in person.
          `.trim(),
        });

        // 3. Create RealtimeSession, let WebRTC handle mic + speaker
        const session = new RealtimeSession(agent, {
          model: "gpt-realtime",
          audioElement: audioRef.current || undefined,
          config: {
            outputModalities: ["audio", "text"],
            voice: "alloy",
            turnDetection: {
              type: "semantic_vad",
              createResponse: true,
              interruptResponse: true,
            },
          },
        });

        agentRef.current = agent;
        sessionRef.current = session;

        // 4. Hook up transcript events
        session.on("transcript.delta", (evt) => {
          // evt is incremental; you can buffer if you want. For simplicity, we ignore partials here.
        });

        session.on("transcript.completed", (evt) => {
          if (evt.role === "user") {
            appendMessage("dentist", evt.transcript);
          } else if (evt.role === "assistant") {
            appendMessage("assistant", evt.transcript);
          }
        });

        session.on("error", (evt) => {
          console.error("Realtime session error:", evt);
          setError(String(evt?.error || evt));
        });

        setStatus("Connecting to OpenAI Realtime over WebRTC…");

        // 5. Connect with ephemeral key — this will ask for mic permission once
        await session.connect({ apiKey: key });

        if (cancelled) {
          session.disconnect?.();
          return;
        }

        setStatus("Connected. Tap the button and start talking.");
        setMicStatus(
          "Tap the button once, then speak. The assistant will answer when you pause."
        );
        setError(null);
      } catch (err) {
        console.error("Failed to initialize Realtime session:", err);
        setError(err?.message || String(err));
        setStatus("Failed to connect. Check console and backend.");
      }
    };

    setup();

    return () => {
      cancelled = true;
      if (sessionRef.current) {
        try {
          sessionRef.current.disconnect?.();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleToggleTalk = () => {
    if (!sessionRef.current) {
      setError("Voice session is not ready yet.");
      return;
    }

    // We are NOT manually wiring the microphone; the RealtimeSession already
    // controls it via WebRTC. The button is just a UX hint for the user.
    if (!isTalking) {
      setIsTalking(true);
      setMicStatus("Listening… start speaking into your microphone.");
      setError(null);
    } else {
      setIsTalking(false);
      setMicStatus(
        "Stopped. Let the assistant finish speaking, then tap again to start a new turn."
      );
    }
  };

  return (
    <div className="dental-assistant-container">
      <header className="dental-header">
        <h1>Dental Voice Assistant</h1>
        <p>
          WebRTC + OpenAI Realtime – dental doctor helper with push-to-talk
          style interaction.
        </p>
      </header>

      <section className="status-section">
        <div className="status-pill ok">{status}</div>
        {error && (
          <div className="status-pill error">
            <strong>Error:</strong> {error}
          </div>
        )}
      </section>

      <section className="card">
        <h2>Push to Talk</h2>
        <p>{micStatus}</p>
        <button
          className={`ptt-button ${isTalking ? "ptt-active" : ""}`}
          onClick={handleToggleTalk}
        >
          {isTalking ? "Stop Talking" : "Tap to Talk"}
        </button>
        {/* Hidden audio output element for assistant speech */}
        <audio ref={audioRef} autoPlay />
      </section>

      <section className="card transcript-card">
        <h2>Conversation Transcript</h2>
        {messages.length === 0 ? (
          <p>No conversation yet – start by describing a dental case.</p>
        ) : (
          <div className="transcript-list">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`transcript-bubble ${
                  m.role === "assistant" ? "assistant" : "dentist"
                }`}
              >
                <div className="bubble-role">
                  {m.role === "assistant" ? "Assistant" : "Dentist"}
                </div>
                <div className="bubble-text">{m.text}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="footer-note">
        Built for demos – not a medical device. Always follow clinical guidelines
        and your professional judgement.
      </footer>
    </div>
  );
};

export default DentalVoiceAgent;
