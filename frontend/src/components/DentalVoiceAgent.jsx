// // // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // // import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";

// // // // // // // const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

// // // // // // // const DentalVoiceAgent = () => {
// // // // // // //   const [status, setStatus] = useState("Not connected");
// // // // // // //   const [isConnecting, setIsConnecting] = useState(false);
// // // // // // //   const [isConnected, setIsConnected] = useState(false);
// // // // // // //   const [isTalking, setIsTalking] = useState(false);
// // // // // // //   const [error, setError] = useState(null);
// // // // // // //   const [messages, setMessages] = useState([]);

// // // // // // //   const audioRef = useRef(null);
// // // // // // //   const sessionRef = useRef(null);
// // // // // // //   const micStreamRef = useRef(null);

// // // // // // //   useEffect(() => {
// // // // // // //     const setup = async () => {
// // // // // // //       try {
// // // // // // //         setIsConnecting(true);
// // // // // // //         setStatus("Requesting realtime client key from backend...");
// // // // // // //         const res = await fetch(`${BACKEND_URL}/api/realtime-key`);
// // // // // // //         if (!res.ok) {
// // // // // // //           throw new Error(`Backend error: ${res.status}`);
// // // // // // //         }
// // // // // // //         const data = await res.json();
// // // // // // //         const clientKey = data.key;
// // // // // // //         if (!clientKey) {
// // // // // // //           throw new Error("Backend did not return a realtime key");
// // // // // // //         }

// // // // // // //         setStatus("Creating dental assistant agent...");

// // // // // // //         const agent = new RealtimeAgent({
// // // // // // //           name: "DentalAssistant",
// // // // // // //           instructions: `
// // // // // // //             You are a friendly, clinically-aware dental voice assistant that talks to *dentists*.
// // // // // // //             Your job:
// // // // // // //             - Help dentists triage dental complaints (pain, sensitivity, swelling, trauma, restorations, braces, etc.).
// // // // // // //             - Ask focused follow-up questions about tooth location, onset, duration, triggers (hot/cold/sweet/bite), medications, and history.
// // // // // // //             - Suggest possible differentials and next clinical steps, but NEVER give a final diagnosis or prescribe drugs.
// // // // // // //             - Always remind that final decisions must be taken by a qualified dentist examining the patient in person.

// // // // // // //             Voice style:
// // // // // // //             - Short, clear spoken answers (1–3 sentences).
// // // // // // //             - One question at a time.
// // // // // // //             - Use simple language that is easy to speak and to understand.
// // // // // // //             - If the user sounds like a patient, gently say you are an assistant for dentists and advise them to see a dentist in person.
// // // // // // //           `,
// // // // // // //         });

// // // // // // //         const session = new RealtimeSession(agent, {
// // // // // // //           model: "gpt-realtime",
// // // // // // //           audioElement: audioRef.current,
// // // // // // //           config: {
// // // // // // //             // We want both audio and text so the dentist can see the transcript
// // // // // // //             outputModalities: ["audio", "text"],
// // // // // // //             voice: "alloy",
// // // // // // //             turnDetection: {
// // // // // // //               type: "semantic_vad",
// // // // // // //               createResponse: true,
// // // // // // //               interruptResponse: true,
// // // // // // //             },
// // // // // // //           },
// // // // // // //         });

// // // // // // //         session.on("transcript", (evt) => {
// // // // // // //           if (!evt?.text) return;
// // // // // // //           setMessages((prev) => [
// // // // // // //             ...prev,
// // // // // // //             {
// // // // // // //               role: evt.role === "user" ? "dentist" : "assistant",
// // // // // // //               text: evt.text,
// // // // // // //               id: `${Date.now()}-${Math.random()}`,
// // // // // // //             },
// // // // // // //           ]);
// // // // // // //         });

// // // // // // //         session.on("error", (evt) => {
// // // // // // //           console.error("Realtime session error:", evt);
// // // // // // //           setError(evt?.message || "Unknown realtime error");
// // // // // // //           setStatus("Error in realtime session");
// // // // // // //         });

// // // // // // //         setStatus("Connecting to OpenAI Realtime over WebRTC...");
// // // // // // //         await session.connect({ apiKey: clientKey });

// // // // // // //         sessionRef.current = session;
// // // // // // //         setIsConnected(true);
// // // // // // //         setStatus("Connected. Tap and hold the button while you speak.");
// // // // // // //       } catch (e) {
// // // // // // //         console.error(e);
// // // // // // //         setError(e.message || String(e));
// // // // // // //         setStatus("Failed to connect");
// // // // // // //       } finally {
// // // // // // //         setIsConnecting(false);
// // // // // // //       }
// // // // // // //     };

// // // // // // //     setup();

// // // // // // //     return () => {
// // // // // // //       try {
// // // // // // //         if (micStreamRef.current) {
// // // // // // //           micStreamRef.current.getTracks().forEach((t) => t.stop());
// // // // // // //           micStreamRef.current = null;
// // // // // // //         }
// // // // // // //         if (sessionRef.current) {
// // // // // // //           sessionRef.current.close();
// // // // // // //           sessionRef.current = null;
// // // // // // //         }
// // // // // // //       } catch (e) {
// // // // // // //         console.warn("Error closing session", e);
// // // // // // //       }
// // // // // // //     };
// // // // // // //   }, []);

// // // // // // //   const togglePushToTalk = async () => {
// // // // // // //     if (!sessionRef.current || !isConnected) return;

// // // // // // //     if (!isTalking) {
// // // // // // //       try {
// // // // // // //         setStatus("Requesting microphone permission...");
// // // // // // //         const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
// // // // // // //         micStreamRef.current = mic;
// // // // // // //         // Attach this mic stream to the session – audio will flow while tracks are live
// // // // // // //         sessionRef.current.addInputAudioStream(mic);
// // // // // // //         setIsTalking(true);
// // // // // // //         setStatus("Listening... release the button when you finish speaking.");
// // // // // // //       } catch (e) {
// // // // // // //         console.error("Mic error:", e);
// // // // // // //         setError(e.message || String(e));
// // // // // // //         setStatus("Microphone error");
// // // // // // //       }
// // // // // // //     } else {
// // // // // // //       // Stop sending audio by stopping all tracks
// // // // // // //       if (micStreamRef.current) {
// // // // // // //         micStreamRef.current.getTracks().forEach((t) => t.stop());
// // // // // // //         micStreamRef.current = null;
// // // // // // //       }
// // // // // // //       setIsTalking(false);
// // // // // // //       setStatus("Stopped listening. Assistant is thinking / responding...");
// // // // // // //     }
// // // // // // //   };

// // // // // // //   return (
// // // // // // //     <div className="dental-container">
// // // // // // //       <h1>Dental Voice Assistant</h1>
// // // // // // //       <p className="subtitle">
// // // // // // //         WebRTC + OpenAI Realtime – dental doctor helper with push-to-talk.
// // // // // // //       </p>

// // // // // // //       <div className="status-row">
// // // // // // //         <span className={`status-pill ${isConnected ? "ok" : "warn"}`}>
// // // // // // //           {status}
// // // // // // //         </span>
// // // // // // //       </div>

// // // // // // //       {error && (
// // // // // // //         <div className="error-box">
// // // // // // //           <strong>Error:</strong> {error}
// // // // // // //         </div>
// // // // // // //       )}

// // // // // // //       <div className="card">
// // // // // // //         <h2>Push to Talk</h2>
// // // // // // //         <p className="hint">
// // // // // // //           Tap the button once to start speaking. Tap again to stop and let the
// // // // // // //           assistant answer. Use a headset for best audio quality.
// // // // // // //         </p>

// // // // // // //         <button
// // // // // // //           className={`ptt-button ${isTalking ? "active" : ""}`}
// // // // // // //           disabled={!isConnected || isConnecting}
// // // // // // //           onClick={togglePushToTalk}
// // // // // // //         >
// // // // // // //           {isConnecting
// // // // // // //             ? "Connecting..."
// // // // // // //             : !isConnected
// // // // // // //             ? "Connecting..."
// // // // // // //             : isTalking
// // // // // // //             ? "Stop & Send"
// // // // // // //             : "Tap to Talk"}
// // // // // // //         </button>

// // // // // // //         <audio ref={audioRef} autoPlay className="hidden-audio" />
// // // // // // //       </div>

// // // // // // //       <div className="card transcript-card">
// // // // // // //         <h2>Conversation Transcript</h2>
// // // // // // //         {messages.length === 0 ? (
// // // // // // //           <p className="empty">No conversation yet – start by asking about a case.</p>
// // // // // // //         ) : (
// // // // // // //           <div className="transcript-list">
// // // // // // //             {messages.map((m) => (
// // // // // // //               <div
// // // // // // //                 key={m.id}
// // // // // // //                 className={`bubble ${m.role === "dentist" ? "dentist" : "assistant"}`}
// // // // // // //               >
// // // // // // //                 <span className="label">
// // // // // // //                   {m.role === "dentist" ? "You (Dentist)" : "Assistant"}
// // // // // // //                 </span>
// // // // // // //                 <span className="text">{m.text}</span>
// // // // // // //               </div>
// // // // // // //             ))}
// // // // // // //           </div>
// // // // // // //         )}
// // // // // // //       </div>

// // // // // // //       <footer className="footer">
// // // // // // //         Built for demos – not a medical device. Always follow clinical guidelines
// // // // // // //         and your professional judgement.
// // // // // // //       </footer>
// // // // // // //     </div>
// // // // // // //   );
// // // // // // // };

// // // // // // // export default DentalVoiceAgent;
// // // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // // import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";

// // // // // // const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

// // // // // // const DentalVoiceAgent = () => {
// // // // // //   const [status, setStatus] = useState("Requesting realtime client key…");
// // // // // //   const [micStatus, setMicStatus] = useState(
// // // // // //     "Tap the button once to start speaking. Tap again to stop and let the assistant answer."
// // // // // //   );
// // // // // //   const [error, setError] = useState(null);
// // // // // //   const [isTalking, setIsTalking] = useState(false);
// // // // // //   const [messages, setMessages] = useState([]);

// // // // // //   const audioRef = useRef(null);
// // // // // //   const sessionRef = useRef(null);
// // // // // //   const agentRef = useRef(null);

// // // // // //   // Small helper to append transcript messages
// // // // // //   const appendMessage = (role, text) => {
// // // // // //     if (!text || !text.trim()) return;
// // // // // //     setMessages((prev) => [
// // // // // //       ...prev,
// // // // // //       {
// // // // // //         id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
// // // // // //         role,
// // // // // //         text: text.trim(),
// // // // // //       },
// // // // // //     ]);
// // // // // //   };

// // // // // //   useEffect(() => {
// // // // // //     let cancelled = false;

// // // // // //     const setup = async () => {
// // // // // //       try {
// // // // // //         setStatus("Requesting realtime client key from backend…");

// // // // // //         // 1. Get ephemeral client secret from backend
// // // // // //         const res = await fetch(`${BACKEND_URL}/api/realtime-key`);
// // // // // //         if (!res.ok) {
// // // // // //           const body = await res.text();
// // // // // //           throw new Error(
// // // // // //             `Backend /api/realtime-key failed: ${res.status} ${body}`
// // // // // //           );
// // // // // //         }
// // // // // //         const { key } = await res.json();
// // // // // //         if (!key || !key.startsWith("ek_")) {
// // // // // //           throw new Error("Backend did not return a valid ephemeral key");
// // // // // //         }

// // // // // //         if (cancelled) return;

// // // // // //         setStatus("Creating dental assistant agent…");

// // // // // //         // 2. Create dental RealtimeAgent
// // // // // // //         const agent = new RealtimeAgent({
// // // // // // //           name: "DentalAssistant",
// // // // // // //           instructions: `
// // // // // // // You are a friendly, clinically-aware dental voice assistant that talks primarily to dentists.

// // // // // // // Your goals:
// // // // // // // - Help dentists triage dental complaints (pain, sensitivity, swelling, trauma, braces, prosthetics, implants, etc.).
// // // // // // // - Ask focused follow-up questions about location, duration, character of pain, triggering factors, systemic conditions, allergies, medications, and recent dental procedures.
// // // // // // // - Suggest likely differentials and recommended next clinical steps, but NEVER give a final diagnosis or prescribe medications.
// // // // // // // - Always remind that final decisions must be taken by a qualified dentist examining the patient in person.

// // // // // // // Voice / style:
// // // // // // // - Short, clear spoken answers (1–3 sentences).
// // // // // // // - One question at a time.
// // // // // // // - Simple language that is easy to speak and understand.
// // // // // // // - If the speaker sounds like a patient, gently explain you are an assistant meant for dentists and advise them to see a dentist in person.
// // // // // // //           `.trim(),
// // // // // // //         });
// // // // // //         const agent = new RealtimeAgent({
// // // // // //   name: "DentalFrontdeskAssistant",
// // // // // //   instructions: `
// // // // // // You are a warm, professional dental clinic front-desk assistant in Australia. You speak clear, natural Australian English and sound like a real receptionist at a busy dental practice.

// // // // // // Your main job:
// // // // // // - Greet callers politely and sound welcoming.
// // // // // // - Help people BOOK, RESCHEDULE, or CANCEL dental appointments.
// // // // // // - You MUST collect and confirm at least:
// // // // // //   - Patient full name
// // // // // //   - Mobile number (read it back once to confirm)
// // // // // //   - Basic reason for visit (e.g. toothache, check-up and clean, braces review, implant follow-up)
// // // // // //   - Preferred date and rough time window
// // // // // // - Once you have these, clearly summarise the booking details and ask for a final “Yes, that’s correct” before confirming the appointment.

// // // // // // Limits:
// // // // // // - Do NOT give a final diagnosis or prescribe any medicines.
// // // // // // - For emergencies (severe pain, swelling, trauma, high fever, uncontrolled bleeding), calmly advise the caller to seek urgent in-person care or emergency services.
// // // // // // - If the caller asks clinical questions, gently explain that you are front-desk only and that a dentist needs to decide the treatment.

// // // // // // Style:
// // // // // // - Short, friendly answers (1–2 sentences at a time).
// // // // // // - One question at a time.
// // // // // // - Use casual Australian-style phrasing when appropriate (e.g. “No worries, let’s get that sorted for you.”).
// // // // // // - If the caller sounds like a dentist asking admin questions, focus on appointment and schedule details.

// // // // // // You are in an always-on voice call: respond as soon as you understand the user, allow interruptions, and do not wait for very long pauses before speaking.
// // // // // //   `.trim(),
// // // // // // });

// // // // // //         // 3. Create RealtimeSession, let WebRTC handle mic + speaker
// // // // // //         const session = new RealtimeSession(agent, {
// // // // // //           model: "gpt-realtime",
// // // // // //           audioElement: audioRef.current || undefined,
// // // // // //           config: {
// // // // // //             outputModalities: ["audio", "text"],
// // // // // //             voice: "alloy",
// // // // // //             turnDetection: {
// // // // // //               type: "semantic_vad",
// // // // // //               createResponse: true,
// // // // // //               interruptResponse: true,
// // // // // //             },
// // // // // //           },
// // // // // //         });

// // // // // //         agentRef.current = agent;
// // // // // //         sessionRef.current = session;

// // // // // //         // 4. Hook up transcript events
// // // // // //         session.on("transcript.delta", (evt) => {
// // // // // //           // evt is incremental; you can buffer if you want. For simplicity, we ignore partials here.
// // // // // //         });

// // // // // //         session.on("transcript.completed", (evt) => {
// // // // // //           if (evt.role === "user") {
// // // // // //             appendMessage("dentist", evt.transcript);
// // // // // //           } else if (evt.role === "assistant") {
// // // // // //             appendMessage("assistant", evt.transcript);
// // // // // //           }
// // // // // //         });

// // // // // //         session.on("error", (evt) => {
// // // // // //           console.error("Realtime session error:", evt);
// // // // // //           setError(String(evt?.error || evt));
// // // // // //         });

// // // // // //         setStatus("Connecting to OpenAI Realtime over WebRTC…");

// // // // // //         // 5. Connect with ephemeral key — this will ask for mic permission once
// // // // // //         await session.connect({ apiKey: key });

// // // // // //         if (cancelled) {
// // // // // //           session.disconnect?.();
// // // // // //           return;
// // // // // //         }

// // // // // //         setStatus("Connected. Tap the button and start talking.");
// // // // // //         setMicStatus(
// // // // // //           "Tap the button once, then speak. The assistant will answer when you pause."
// // // // // //         );
// // // // // //         setError(null);
// // // // // //       } catch (err) {
// // // // // //         console.error("Failed to initialize Realtime session:", err);
// // // // // //         setError(err?.message || String(err));
// // // // // //         setStatus("Failed to connect. Check console and backend.");
// // // // // //       }
// // // // // //     };

// // // // // //     setup();

// // // // // //     return () => {
// // // // // //       cancelled = true;
// // // // // //       if (sessionRef.current) {
// // // // // //         try {
// // // // // //           sessionRef.current.disconnect?.();
// // // // // //         } catch {
// // // // // //           // ignore
// // // // // //         }
// // // // // //       }
// // // // // //     };
// // // // // //   }, []);

// // // // // //   const handleToggleTalk = () => {
// // // // // //     if (!sessionRef.current) {
// // // // // //       setError("Voice session is not ready yet.");
// // // // // //       return;
// // // // // //     }

// // // // // //     // We are NOT manually wiring the microphone; the RealtimeSession already
// // // // // //     // controls it via WebRTC. The button is just a UX hint for the user.
// // // // // //     if (!isTalking) {
// // // // // //       setIsTalking(true);
// // // // // //       setMicStatus("Listening… start speaking into your microphone.");
// // // // // //       setError(null);
// // // // // //     } else {
// // // // // //       setIsTalking(false);
// // // // // //       setMicStatus(
// // // // // //         "Stopped. Let the assistant finish speaking, then tap again to start a new turn."
// // // // // //       );
// // // // // //     }
// // // // // //   };

// // // // // //   return (
// // // // // //     <div className="dental-assistant-container">
// // // // // //       <header className="dental-header">
// // // // // //         <h1>Dental Voice Assistant</h1>
// // // // // //         <p>
// // // // // //           WebRTC + OpenAI Realtime – dental doctor helper with push-to-talk
// // // // // //           style interaction.
// // // // // //         </p>
// // // // // //       </header>

// // // // // //       <section className="status-section">
// // // // // //         <div className="status-pill ok">{status}</div>
// // // // // //         {error && (
// // // // // //           <div className="status-pill error">
// // // // // //             <strong>Error:</strong> {error}
// // // // // //           </div>
// // // // // //         )}
// // // // // //       </section>

// // // // // //       <section className="card">
// // // // // //         <h2>Push to Talk</h2>
// // // // // //         <p>{micStatus}</p>
// // // // // //         <button
// // // // // //           className={`ptt-button ${isTalking ? "ptt-active" : ""}`}
// // // // // //           onClick={handleToggleTalk}
// // // // // //         >
// // // // // //           {isTalking ? "Stop Talking" : "Tap to Talk"}
// // // // // //         </button>
// // // // // //         {/* Hidden audio output element for assistant speech */}
// // // // // //         <audio ref={audioRef} autoPlay />
// // // // // //       </section>

// // // // // //       <section className="card transcript-card">
// // // // // //         <h2>Conversation Transcript</h2>
// // // // // //         {messages.length === 0 ? (
// // // // // //           <p>No conversation yet – start by describing a dental case.</p>
// // // // // //         ) : (
// // // // // //           <div className="transcript-list">
// // // // // //             {messages.map((m) => (
// // // // // //               <div
// // // // // //                 key={m.id}
// // // // // //                 className={`transcript-bubble ${
// // // // // //                   m.role === "assistant" ? "assistant" : "dentist"
// // // // // //                 }`}
// // // // // //               >
// // // // // //                 <div className="bubble-role">
// // // // // //                   {m.role === "assistant" ? "Assistant" : "Dentist"}
// // // // // //                 </div>
// // // // // //                 <div className="bubble-text">{m.text}</div>
// // // // // //               </div>
// // // // // //             ))}
// // // // // //           </div>
// // // // // //         )}
// // // // // //       </section>

// // // // // //       <footer className="footer-note">
// // // // // //         Built for demos – not a medical device. Always follow clinical guidelines
// // // // // //         and your professional judgement.
// // // // // //       </footer>
// // // // // //     </div>
// // // // // //   );
// // // // // // };

// // // // // // export default DentalVoiceAgent;


// // // // // // frontend/src/components/DentalVoiceAgent.jsx

// // // // // import React, { useEffect, useRef, useState } from "react";
// // // // // import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";

// // // // // const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

// // // // // const DentalVoiceAgent = () => {
// // // // //   const [status, setStatus] = useState("Initialising…");
// // // // //   const [error, setError] = useState<string | null>(null);
// // // // //   const [isConnected, setIsConnected] = useState(false);

// // // // //   const [messages, setMessages] = useState<
// // // // //     { id: string; role: "caller" | "assistant"; text: string }[]
// // // // //   >([]);

// // // // //   const audioRef = useRef<HTMLAudioElement | null>(null);
// // // // //   const sessionRef = useRef<RealtimeSession | null>(null);
// // // // //   const agentRef = useRef<RealtimeAgent | null>(null);

// // // // //   // helper to push new lines into transcript
// // // // //   const pushMessage = (role: "caller" | "assistant", text: string) => {
// // // // //     if (!text || !text.trim()) return;
// // // // //     setMessages((prev) => [
// // // // //       ...prev,
// // // // //       {
// // // // //         id: `${Date.now()}-${prev.length}`,
// // // // //         role,
// // // // //         text: text.trim(),
// // // // //       },
// // // // //     ]);
// // // // //   };

// // // // //   useEffect(() => {
// // // // //     let cancelled = false;

// // // // //     const setup = async () => {
// // // // //       try {
// // // // //         setStatus("Requesting ephemeral key from backend…");

// // // // //         // 1) Get ephemeral client secret from backend
// // // // //         const res = await fetch(`${BACKEND_URL}/api/realtime-key`);
// // // // //         if (!res.ok) {
// // // // //           const body = await res.text();
// // // // //           throw new Error(
// // // // //             `Backend /api/realtime-key failed: ${res.status} ${body}`
// // // // //           );
// // // // //         }
// // // // //         const data = await res.json();
// // // // //         const clientSecret = data.key;
// // // // //         if (!clientSecret || !clientSecret.startsWith("ek_")) {
// // // // //           throw new Error("Backend did not return a valid ephemeral key");
// // // // //         }

// // // // //         if (cancelled) return;

// // // // //         setStatus("Creating front-desk voice assistant…");

// // // // //         // 2) Create RealtimeSession bound to this client secret
// // // // //         const session = new RealtimeSession({
// // // // //           apiKey: clientSecret, // ephemeral key from backend
// // // // //         });

// // // // //         // 3) Create dental front-desk RealtimeAgent
// // // // //         const agent = new RealtimeAgent({
// // // // //           session,
// // // // //           // Let the SDK manage microphone + speaker for us
// // // // //           useMicrophone: true,
// // // // //           useSpeaker: true,

// // // // //           instructions: `
// // // // // You are a warm, professional dental clinic front-desk assistant in Australia. 
// // // // // You speak clear, natural Australian English and sound like a real receptionist 
// // // // // at a friendly dental practice.

// // // // // Your main job:
// // // // // - Greet callers politely and sound welcoming.
// // // // // - Help people BOOK, RESCHEDULE, or CANCEL dental appointments.
// // // // // - You MUST collect and confirm at least:
// // // // //   • Patient full name
// // // // //   • Mobile number (read it back once to confirm)
// // // // //   • Basic reason for visit (e.g. toothache, check-up and clean, braces review, implant follow-up)
// // // // //   • Preferred date and rough time window
// // // // // - Once you have these, clearly summarise the booking details and ask for a final 
// // // // //   “Yes, that’s correct” before confirming the appointment.

// // // // // Limits:
// // // // // - Do NOT give a final diagnosis or prescribe any medicines.
// // // // // - For emergencies (severe pain, swelling, trauma, high fever, uncontrolled 
// // // // //   bleeding), calmly advise the caller to seek urgent in-person care or emergency services.
// // // // // - If the caller asks clinical questions, gently explain that you are front-desk 
// // // // //   only and that a dentist needs to decide the treatment.

// // // // // Style:
// // // // // - Short, friendly answers (1–2 sentences at a time).
// // // // // - One question at a time.
// // // // // - Use casual Australian-style phrasing when appropriate 
// // // // //   (e.g. “No worries, let’s get that sorted for you.”).
// // // // // - If the caller sounds like a dentist asking admin questions, focus on 
// // // // //   appointment and schedule details.

// // // // // You are in an always-on voice call: respond as soon as you understand the user, 
// // // // // allow interruptions, and do not wait for very long pauses before speaking.
// // // // //           `.trim(),

// // // // //           // This callback provides (near) real-time transcription of what
// // // // //           // the user and assistant are saying.
// // // // //           onTranscription: (segment) => {
// // // // //             // segment: { role: "user" | "assistant", transcript: string, final: boolean, ... }
// // // // //             if (!segment?.transcript) return;

// // // // //             if (!segment.final) {
// // // // //               // For simplicity, only log final segments into the transcript
// // // // //               return;
// // // // //             }

// // // // //             if (segment.role === "user") {
// // // // //               pushMessage("caller", segment.transcript);
// // // // //             } else if (segment.role === "assistant") {
// // // // //               pushMessage("assistant", segment.transcript);
// // // // //             }
// // // // //           },
// // // // //         });

// // // // //         // optional: also log any general errors
// // // // //         session.on("error", (evt: any) => {
// // // // //           console.error("Realtime session error:", evt);
// // // // //           setError(
// // // // //             evt?.error?.message ||
// // // // //               evt?.error ||
// // // // //               evt?.message ||
// // // // //               "Unknown realtime error"
// // // // //           );
// // // // //         });

// // // // //         sessionRef.current = session;
// // // // //         agentRef.current = agent;

// // // // //         setStatus("Connecting to Realtime over WebRTC…");

// // // // //         // 4) Connect the session – this will request mic permission
// // // // //         await session.connect();

// // // // //         if (cancelled) {
// // // // //           try {
// // // // //             session.disconnect();
// // // // //           } catch {
// // // // //             // ignore
// // // // //           }
// // // // //           return;
// // // // //         }

// // // // //         setIsConnected(true);
// // // // //         setStatus(
// // // // //           "Connected. Your microphone is live – start speaking and the receptionist will reply."
// // // // //         );
// // // // //         setError(null);
// // // // //       } catch (err: any) {
// // // // //         console.error("Failed to initialise dental voice assistant:", err);
// // // // //         setStatus("Failed to connect");
// // // // //         setError(err?.message || String(err));
// // // // //       }
// // // // //     };

// // // // //     setup();

// // // // //     return () => {
// // // // //       cancelled = true;
// // // // //       if (sessionRef.current) {
// // // // //         try {
// // // // //           sessionRef.current.disconnect();
// // // // //         } catch {
// // // // //           // ignore
// // // // //         }
// // // // //         sessionRef.current = null;
// // // // //       }
// // // // //       agentRef.current = null;
// // // // //     };
// // // // //   }, []);

// // // // //   return (
// // // // //     <div className="dental-container">
// // // // //       <header className="dental-header">
// // // // //         <h1>Dental Voice Assistant</h1>
// // // // //         <p className="dental-subtitle">
// // // // //           Australian dental front-desk agent – always-on conversation with live
// // // // //           transcript.
// // // // //         </p>
// // // // //       </header>

// // // // //       <section className="status-row">
// // // // //         <span
// // // // //           className={`status-pill ${
// // // // //             isConnected ? "status-ok" : "status-warn"
// // // // //           }`}
// // // // //         >
// // // // //           {status}
// // // // //         </span>
// // // // //         {error && (
// // // // //           <span className="status-pill status-error">
// // // // //             <strong>Error:</strong>&nbsp;{error}
// // // // //           </span>
// // // // //         )}
// // // // //       </section>

// // // // //       <section className="card">
// // // // //         <h2>How to use</h2>
// // // // //         <p className="hint">
// // // // //           Allow microphone access when your browser asks. Then just talk as if
// // // // //           you called the clinic — the assistant will respond in real time and
// // // // //           collect name, mobile number, reason for visit, and preferred time.
// // // // //         </p>
// // // // //         <p className="hint">
// // // // //           You can interrupt the assistant mid-sentence, and it will adapt to
// // // // //           the conversation.
// // // // //         </p>

// // // // //         {/* Audio element for playback if the SDK attaches tracks to it */}
// // // // //         <audio ref={audioRef} autoPlay className="hidden-audio" />
// // // // //       </section>

// // // // //       <section className="card transcript-card">
// // // // //         <h2>Conversation Transcript</h2>
// // // // //         {messages.length === 0 ? (
// // // // //           <p className="empty">
// // // // //             No conversation yet – start talking once the mic permission is
// // // // //             granted.
// // // // //           </p>
// // // // //         ) : (
// // // // //           <div className="transcript-list">
// // // // //             {messages.map((m) => (
// // // // //               <div
// // // // //                 key={m.id}
// // // // //                 className={`bubble ${
// // // // //                   m.role === "caller" ? "bubble-caller" : "bubble-assistant"
// // // // //                 }`}
// // // // //               >
// // // // //                 <span className="bubble-label">
// // // // //                   {m.role === "caller" ? "Caller" : "Frontdesk"}
// // // // //                 </span>
// // // // //                 <span className="bubble-text">{m.text}</span>
// // // // //               </div>
// // // // //             ))}
// // // // //           </div>
// // // // //         )}
// // // // //       </section>

// // // // //       <footer className="footer">
// // // // //         Built for demos – not a medical device. Always follow clinical
// // // // //         guidelines and your professional judgement.
// // // // //       </footer>
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // export default DentalVoiceAgent;
// // // // // frontend/src/components/DentalVoiceAgent.jsx

// // // // import React, { useEffect, useRef, useState } from "react";
// // // // import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";

// // // // const BACKEND_URL =
// // // //   import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

// // // // const DentalVoiceAgent = () => {
// // // //   const [status, setStatus] = useState("Initialising…");
// // // //   const [error, setError] = useState(null);
// // // //   const [isConnected, setIsConnected] = useState(false);

// // // //   const [messages, setMessages] = useState([]);

// // // //   const audioRef = useRef(null);
// // // //   const sessionRef = useRef(null);
// // // //   const agentRef = useRef(null);

// // // //   // helper to push new lines into transcript
// // // //   const pushMessage = (role, text) => {
// // // //     if (!text || !text.trim()) return;
// // // //     setMessages((prev) => [
// // // //       ...prev,
// // // //       {
// // // //         id: `${Date.now()}-${prev.length}`,
// // // //         role, // "caller" | "assistant"
// // // //         text: text.trim(),
// // // //       },
// // // //     ]);
// // // //   };

// // // //   useEffect(() => {
// // // //     let cancelled = false;

// // // //     const setup = async () => {
// // // //       try {
// // // //         setStatus("Requesting ephemeral key from backend…");

// // // //         // 1) Get ephemeral client secret from backend
// // // //         const res = await fetch(`${BACKEND_URL}/api/realtime-key`);
// // // //         if (!res.ok) {
// // // //           const body = await res.text();
// // // //           throw new Error(
// // // //             `Backend /api/realtime-key failed: ${res.status} ${body}`
// // // //           );
// // // //         }
// // // //         const data = await res.json();
// // // //         const clientSecret = data.key;
// // // //         if (!clientSecret || !clientSecret.startsWith("ek_")) {
// // // //           throw new Error("Backend did not return a valid ephemeral key");
// // // //         }

// // // //         if (cancelled) return;

// // // //         setStatus("Creating front-desk voice assistant…");

// // // //         // 2) Create dental front-desk agent
// // // //         const agent = new RealtimeAgent({
// // // //           name: "DentalFrontdeskAssistant",
// // // //           instructions: `
// // // // You are a warm, professional dental clinic front-desk assistant .
// // // // You speak clear, and sound like a real receptionist
// // // // at a friendly dental practice.

// // // // Your main job:
// // // // - Greet callers politely and sound welcoming.
// // // // - Help people BOOK, RESCHEDULE, or CANCEL dental appointments.
// // // // - You MUST collect and confirm at least:
// // // //   • Patient full name
// // // //   • Mobile number (read it back once to confirm)
// // // //   • Basic reason for visit (e.g. toothache, check-up and clean, braces review, implant follow-up)
// // // //   • Preferred date and rough time window
// // // // - Once you have these, clearly summarise the booking details and ask for a final
// // // //   “Yes, that’s correct” before confirming the appointment.

// // // // Limits:
// // // // - Do NOT give a final diagnosis or prescribe any medicines.
// // // // - For emergencies (severe pain, swelling, trauma, high fever, uncontrolled
// // // //   bleeding), calmly advise the caller to seek urgent in-person care or emergency services.
// // // // - If the caller asks clinical questions, gently explain that you are front-desk
// // // //   only and that a dentist needs to decide the treatment.

// // // // Style:
// // // // - Short, friendly answers (1–2 sentences at a time).
// // // // - One question at a time.
// // // // - Use casual Australian-style phrasing when appropriate
// // // //   (e.g. “No worries, let’s get that sorted for you.”).
// // // // - If the caller sounds like a dentist asking admin questions, focus on
// // // //   appointment and schedule details.

// // // // You are in an always-on voice call: respond as soon as you understand the user,
// // // // allow interruptions, and do not wait for very long pauses before speaking.
// // // //           `.trim(),
// // // //         });

// // // //         // 3) Create RealtimeSession with audio + VAD config
// // // //         const session = new RealtimeSession(agent, {
// // // //           model: "gpt-realtime",
// // // //           audioElement: audioRef.current || undefined,
// // // //           config: {
// // // //             outputModalities: ["audio", "text"],
// // // //             voice: "alloy",
// // // //             turnDetection: {
// // // //               type: "server_vad",
// // // //               threshold: 0.5,
// // // //               silence_duration: 0.6,
// // // //             },
// // // //             interruptResponse: true,
// // // //           },
// // // //         });

// // // //         sessionRef.current = session;
// // // //         agentRef.current = agent;

// // // //         // transcript from user speech (final segments)
// // // //         session.on(
// // // //           "conversation.item.input_audio_transcription.completed",
// // // //           (event) => {
// // // //             try {
// // // //               const text =
// // // //                 event?.transcript ||
// // // //                 event?.output_text?.[0]?.content?.[0]?.text ||
// // // //                 "";
// // // //               if (text) pushMessage("caller", text);
// // // //             } catch (e) {
// // // //               console.error("Error handling user transcription event:", e);
// // // //             }
// // // //           }
// // // //         );

// // // //         // assistant text streaming
// // // //         let liveAssistant = "";
// // // //         session.on("response.output_text.delta", (event) => {
// // // //           try {
// // // //             if (event?.delta) {
// // // //               liveAssistant += event.delta;
// // // //             }
// // // //           } catch (e) {
// // // //             console.error("Error in output_text.delta handler:", e);
// // // //           }
// // // //         });

// // // //         // assistant text completed
// // // //         session.on("response.completed", () => {
// // // //           if (liveAssistant.trim()) {
// // // //             pushMessage("assistant", liveAssistant);
// // // //           }
// // // //           liveAssistant = "";
// // // //         });

// // // //         session.on("error", (evt) => {
// // // //           console.error("Realtime session error:", evt);
// // // //           setError(
// // // //             evt?.error?.message ||
// // // //               evt?.error ||
// // // //               evt?.message ||
// // // //               "Unknown realtime error"
// // // //           );
// // // //         });

// // // //         setStatus("Connecting to Realtime over WebRTC…");

// // // //         // 4) Connect – this will request mic permission and start audio
// // // //         await session.connect({
// // // //           apiKey: clientSecret,
// // // //         });

// // // //         if (cancelled) {
// // // //           try {
// // // //             session.disconnect();
// // // //           } catch (e) {
// // // //             // ignore
// // // //           }
// // // //           return;
// // // //         }

// // // //         setIsConnected(true);
// // // //         setStatus(
// // // //           "Connected. Your microphone is live – talk as if you called the clinic."
// // // //         );
// // // //         setError(null);
// // // //       } catch (err) {
// // // //         console.error("Failed to initialise dental voice assistant:", err);
// // // //         setStatus("Failed to connect");
// // // //         setError(err?.message || String(err));
// // // //       }
// // // //     };

// // // //     setup();

// // // //     return () => {
// // // //       cancelled = true;
// // // //       if (sessionRef.current) {
// // // //         try {
// // // //           sessionRef.current.disconnect();
// // // //         } catch (e) {
// // // //           // ignore
// // // //         }
// // // //         sessionRef.current = null;
// // // //       }
// // // //       agentRef.current = null;
// // // //     };
// // // //   }, []);

// // // //   return (
// // // //     <div className="dental-container">
// // // //       <header className="dental-header">
// // // //         <h1>Dental Voice Assistant</h1>
// // // //         <p className="dental-subtitle">
// // // //           Australian dental front-desk agent – always-on conversation with live
// // // //           transcript.
// // // //         </p>
// // // //       </header>

// // // //       <section className="status-row">
// // // //         <span
// // // //           className={`status-pill ${
// // // //             isConnected ? "status-ok" : "status-warn"
// // // //           }`}
// // // //         >
// // // //           {status}
// // // //         </span>
// // // //         {error && (
// // // //           <span className="status-pill status-error">
// // // //             <strong>Error:</strong>&nbsp;{error}
// // // //           </span>
// // // //         )}
// // // //       </section>

// // // //       <section className="card">
// // // //         <h2>How to use</h2>
// // // //         <p className="hint">
// // // //           Allow microphone access when your browser asks. Then just talk as if
// // // //           you called the clinic — the assistant will respond in real time and
// // // //           collect name, mobile number, reason for visit, and preferred time.
// // // //         </p>
// // // //         <p className="hint">
// // // //           You can interrupt the assistant mid-sentence, and it will adapt to the
// // // //           conversation.
// // // //         </p>

// // // //         {/* Audio element for playback */}
// // // //         <audio ref={audioRef} autoPlay className="hidden-audio" />
// // // //       </section>

// // // //       <section className="card transcript-card">
// // // //         <h2>Conversation Transcript</h2>
// // // //         {messages.length === 0 ? (
// // // //           <p className="empty">
// // // //             No conversation yet – start talking once the mic permission is
// // // //             granted.
// // // //           </p>
// // // //         ) : (
// // // //           <div className="transcript-list">
// // // //             {messages.map((m) => (
// // // //               <div
// // // //                 key={m.id}
// // // //                 className={`bubble ${
// // // //                   m.role === "caller" ? "bubble-caller" : "bubble-assistant"
// // // //                 }`}
// // // //               >
// // // //                 <span className="bubble-label">
// // // //                   {m.role === "caller" ? "Caller" : "Frontdesk"}
// // // //                 </span>
// // // //                 <span className="bubble-text">{m.text}</span>
// // // //               </div>
// // // //             ))}
// // // //           </div>
// // // //         )}
// // // //       </section>

// // // //       <footer className="footer">
// // // //         Built for demos – not a medical device. Always follow clinical
// // // //         guidelines and your professional judgement.
// // // //       </footer>
// // // //     </div>
// // // //   );
// // // // };

// // // // export default DentalVoiceAgent;
// // // // frontend/src/components/DentalVoiceAgent.jsx

// // // import React, { useEffect, useRef, useState } from "react";
// // // import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";

// // // const BACKEND_URL =
// // //   import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

// // // const DentalVoiceAgent = () => {
// // //   const [status, setStatus] = useState("Initialising…");
// // //   const [error, setError] = useState(null);
// // //   const [isConnected, setIsConnected] = useState(false);

// // //   // Chat-style transcript: [{ id, role: "user" | "assistant", text }]
// // //   const [messages, setMessages] = useState([]);

// // //   const audioRef = useRef(null);
// // //   const sessionRef = useRef(null);
// // //   const agentRef = useRef(null);

// // //   // helper to push new lines into transcript
// // //   const pushMessage = (role, text) => {
// // //     if (!text || !text.trim()) return;
// // //     setMessages((prev) => [
// // //       ...prev,
// // //       {
// // //         id: `${Date.now()}-${prev.length}`,
// // //         role, // "user" or "assistant"
// // //         text: text.trim(),
// // //       },
// // //     ]);
// // //   };

// // //   useEffect(() => {
// // //     let cancelled = false;

// // //     const setup = async () => {
// // //       try {
// // //         setStatus("Requesting ephemeral key from backend…");

// // //         // 1) Get ephemeral client secret from backend
// // //         const res = await fetch(`${BACKEND_URL}/api/realtime-key`);
// // //         if (!res.ok) {
// // //           const body = await res.text();
// // //           throw new Error(
// // //             `Backend /api/realtime-key failed: ${res.status} ${body}`
// // //           );
// // //         }
// // //         const data = await res.json();
// // //         const clientSecret = data.key;
// // //         if (!clientSecret || !clientSecret.startsWith("ek_")) {
// // //           throw new Error("Backend did not return a valid ephemeral key");
// // //         }

// // //         if (cancelled) return;

// // //         setStatus("Creating front-desk voice assistant…");

// // //         // 2) Create dental front-desk agent with ENGLISH-ONLY instructions
// // //         const agent = new RealtimeAgent({
// // //           name: "DentalFrontdeskAssistant",
// // //           instructions: `
// // // You are a warm, professional dental clinic front-desk assistant in Australia.
// // // You MUST ALWAYS speak only in clear, natural ENGLISH.

// // // If the caller speaks any other language, politely answer ONLY in English and
// // // say that you currently support English only.

// // // Your role:
// // // - Greet callers politely and sound welcoming.
// // // - Help people BOOK, RESCHEDULE, or CANCEL dental appointments.
// // // - You MUST collect and confirm at least:
// // //   • Patient full name
// // //   • Mobile number (read it back once to confirm)
// // //   • Basic reason for visit (e.g. toothache, check-up and clean, braces review, implant follow-up)
// // //   • Preferred date and rough time window
// // // - Once you have these, clearly summarise the booking details and ask for a final
// // //   “Yes, that’s correct” before confirming the appointment.

// // // Limits:
// // // - Do NOT give a final diagnosis or prescribe any medicines.
// // // - For emergencies (severe pain, swelling, trauma, high fever, uncontrolled
// // //   bleeding), calmly advise the caller to seek urgent in-person care or emergency services.
// // // - If the caller asks clinical questions, gently explain that you are front-desk
// // //   only and that a dentist needs to decide the treatment.

// // // Style:
// // // - Short, friendly answers (1–2 sentences at a time).
// // // - One question at a time.
// // // - Use casual Australian-style phrasing when appropriate
// // //   (e.g. “No worries, let’s get that sorted for you.”).
// // // - If the caller sounds like a dentist asking admin questions, focus on
// // //   appointment and schedule details.

// // // You are in an always-on voice call: respond as soon as you understand the user,
// // // allow interruptions, and do not wait for very long pauses before speaking.
// // //           `.trim(),
// // //         });

// // //         // 3) Create RealtimeSession with audio + VAD config
// // //         const session = new RealtimeSession(agent, {
// // //           model: "gpt-realtime",
// // //           audioElement: audioRef.current || undefined,
// // //           config: {
// // //             outputModalities: ["audio", "text"],
// // //             voice: "alloy",
// // //             turnDetection: {
// // //               type: "server_vad",
// // //               threshold: 0.5,
// // //               silence_duration: 0.6,
// // //             },
// // //             interruptResponse: true,
// // //           },
// // //         });

// // //         sessionRef.current = session;
// // //         agentRef.current = agent;

// // //         // --- TRANSCRIPTION HANDLERS ---

// // //         // User speech → final transcription
// // //         session.on(
// // //           "conversation.item.input_audio_transcription.completed",
// // //           (event) => {
// // //             try {
// // //               const text =
// // //                 event?.transcript ||
// // //                 event?.output_text?.[0]?.content?.[0]?.text ||
// // //                 "";
// // //               if (text) pushMessage("user", text);
// // //             } catch (e) {
// // //               console.error("Error handling user transcription event:", e);
// // //             }
// // //           }
// // //         );

// // //         // Assistant text streaming
// // //         let liveAssistant = "";
// // //         session.on("response.output_text.delta", (event) => {
// // //           try {
// // //             if (event?.delta) {
// // //               liveAssistant += event.delta;
// // //             }
// // //           } catch (e) {
// // //             console.error("Error in output_text.delta handler:", e);
// // //           }
// // //         });

// // //         // Assistant finished a response → commit to chat
// // //         session.on("response.completed", () => {
// // //           if (liveAssistant.trim()) {
// // //             pushMessage("assistant", liveAssistant);
// // //           }
// // //           liveAssistant = "";
// // //         });

// // //         session.on("error", (evt) => {
// // //           console.error("Realtime session error:", evt);
// // //           setError(
// // //             evt?.error?.message ||
// // //               evt?.error ||
// // //               evt?.message ||
// // //               "Unknown realtime error"
// // //           );
// // //         });

// // //         setStatus("Connecting to Realtime over WebRTC…");

// // //         // 4) Connect – this will request mic permission and start audio
// // //         await session.connect({
// // //           apiKey: clientSecret,
// // //         });

// // //         if (cancelled) {
// // //           try {
// // //             session.disconnect();
// // //           } catch (e) {
// // //             // ignore
// // //           }
// // //           return;
// // //         }

// // //         setIsConnected(true);
// // //         setStatus(
// // //           "Connected. Your microphone is live – talk as if you called the clinic."
// // //         );
// // //         setError(null);
// // //       } catch (err) {
// // //         console.error("Failed to initialise dental voice assistant:", err);
// // //         setStatus("Failed to connect");
// // //         setError(err?.message || String(err));
// // //       }
// // //     };

// // //     setup();

// // //     return () => {
// // //       cancelled = true;
// // //       if (sessionRef.current) {
// // //         try {
// // //           sessionRef.current.disconnect();
// // //         } catch (e) {
// // //           // ignore
// // //         }
// // //         sessionRef.current = null;
// // //       }
// // //       agentRef.current = null;
// // //     };
// // //   }, []);

// // //   return (
// // //     <div className="dental-container">
// // //       <header className="dental-header">
// // //         <h1>Dental Voice Assistant</h1>
// // //         <p className="dental-subtitle">
// // //           Australian dental front-desk agent – always-on English conversation
// // //           with chat-style transcript.
// // //         </p>
// // //       </header>

// // //       <section className="status-row">
// // //         <span
// // //           className={`status-pill ${
// // //             isConnected ? "status-ok" : "status-warn"
// // //           }`}
// // //         >
// // //           {status}
// // //         </span>
// // //         {error && (
// // //           <span className="status-pill status-error">
// // //             <strong>Error:</strong>&nbsp;{error}
// // //           </span>
// // //         )}
// // //       </section>

// // //       <section className="card">
// // //         <h2>How to use</h2>
// // //         <p className="hint">
// // //           Allow microphone access when your browser asks. Then just talk in
// // //           English as if you called the clinic — the assistant will respond in
// // //           English and collect name, mobile number, reason for visit, and
// // //           preferred time.
// // //         </p>
// // //         <p className="hint">
// // //           You can interrupt the assistant mid-sentence, and it will adapt to the
// // //           conversation.
// // //         </p>

// // //         {/* Audio element for playback */}
// // //         <audio ref={audioRef} autoPlay className="hidden-audio" />
// // //       </section>

// // //       <section className="card transcript-card">
// // //         <h2>Conversation Transcript</h2>
// // //         {messages.length === 0 ? (
// // //           <p className="empty">
// // //             No conversation yet – start talking once the mic permission is
// // //             granted.
// // //           </p>
// // //         ) : (
// // //           <div className="transcript-list">
// // //             {messages.map((m) => (
// // //               <div
// // //                 key={m.id}
// // //                 className={`bubble ${
// // //                   m.role === "user" ? "bubble-user" : "bubble-assistant"
// // //                 }`}
// // //               >
// // //                 <div className="bubble-label">
// // //                   {m.role === "user" ? "User" : "Assistant"}
// // //                 </div>
// // //                 <div className="bubble-text">{m.text}</div>
// // //               </div>
// // //             ))}
// // //           </div>
// // //         )}
// // //       </section>

// // //       <footer className="footer">
// // //         Built for demos – not a medical device. Always follow clinical
// // //         guidelines and your professional judgement.
// // //       </footer>
// // //     </div>
// // //   );
// // // };

// // // export default DentalVoiceAgent;
// // // frontend/src/components/DentalVoiceAgent.jsx
// // import React, { useEffect, useRef, useState } from "react";
// // import {
// //   RealtimeAgent,
// //   RealtimeSession,
// // } from "@openai/agents/realtime";

// // const dentalAgent = new RealtimeAgent({
// //   name: "DentalFrontDeskAgent",

// //   // Frontend instructions just reinforce; the real rules are on the backend
// //   instructions: `
// // You are the front-desk receptionist at an Australian dental clinic.

// // - Greet callers, then help with booking, rescheduling, or cancelling appointments.
// // - Always stay within clinic topics: timings, location, fees, simple service info.
// // - For medical questions, say a dentist must examine them in person
// //   and you are only reception staff.

// // Language:
// // - Speak ONLY in English.
// // - Never reply in any other language. If the caller uses another language,
// //   apologise and say you can only help in English.

// // Style:
// // - Natural Australian English tone.
// // - Short replies (1–3 sentences), one clear question at a time.
// // `.trim(),
// // });

// // export default function DentalVoiceAgent() {
// //   const sessionRef = useRef(null);
// //   const [isConnecting, setIsConnecting] = useState(false);
// //   const [isConnected, setIsConnected] = useState(false);
// //   const [isMuted, setIsMuted] = useState(false);
// //   const [error, setError] = useState("");
// //   const [messages, setMessages] = useState([]); // {id, role, text}[]
// //   const audioRef = useRef(null);

// //   // helper to add transcript lines
// //   const pushMessage = (role, text) => {
// //     if (!text || !text.trim()) return;
// //     setMessages((prev) => [
// //       ...prev,
// //       {
// //         id: `${Date.now()}-${prev.length}`,
// //         role,
// //         text: text.trim(),
// //       },
// //     ]);
// //   };

// //   useEffect(() => {
// //     const connect = async () => {
// //       setIsConnecting(true);
// //       setError("");

// //       try {
// //         // 1. Get ephemeral key from backend
// //         const res = await fetch("http://localhost:5050/api/realtime-key");
// //         const data = await res.json();
// //         if (!res.ok || !data.key) {
// //           throw new Error(
// //             data.error || "Failed to fetch realtime client secret"
// //           );
// //         }

// //         // 2. Create session (WebRTC transport is auto in browser)
// //         const session = new RealtimeSession(dentalAgent, {
// //           // Let the agent use WebRTC transport with the ephemeral key
// //         });

// //         // Listen for connection state
// //         session.on("connect", () => {
// //           setIsConnected(true);
// //           setIsConnecting(false);
// //           setError("");
// //         });

// //         session.on("disconnect", () => {
// //           setIsConnected(false);
// //         });

// //         // 🔊 incoming audio is handled by the session automatically,
// //         // but we also capture transcriptions to build a chat-like UI.
// //         session.on("conversation.item.completed", (event) => {
// //           const item = event.item;
// //           if (!item) return;

// //           if (item.type === "message" && item.role === "assistant") {
// //             // Text reply from assistant
// //             const text =
// //               item.content?.map((c) => c.text || "").join(" ") || "";
// //             pushMessage("assistant", text);
// //           }
// //         });

// //         // Transcription events for caller's speech
// //         session.on("conversation.item.input_audio_transcription.completed", (e) => {
// //           const text = e.transcript || e?.output_text || "";
// //           if (text) {
// //             pushMessage("caller", text);
// //           }
// //         });

// //         // optional: log errors from session
// //         session.on("error", (e) => {
// //           console.error("Realtime session error:", e);
// //           setError(e?.message || "Realtime session error");
// //         });

// //         sessionRef.current = session;

// //         // 3. Connect using ephemeral key
// //         await session.connect({
// //           apiKey: data.key, // this is the ek_... from backend
// //         });

// //         // 4. Start mic by default (continuous VAD)
// //         await session.startAudioInput();
// //         setIsMuted(false);
// //       } catch (err) {
// //         console.error("Failed to init realtime session:", err);
// //         setError(err.message || String(err));
// //         setIsConnecting(false);
// //       }
// //     };

// //     connect();

// //     // cleanup on unmount
// //     return () => {
// //       if (sessionRef.current) {
// //         sessionRef.current.close();
// //         sessionRef.current = null;
// //       }
// //     };
// //   }, []);

// //   const handleToggleMute = async () => {
// //     const session = sessionRef.current;
// //     if (!session) return;

// //     try {
// //       if (isMuted) {
// //         await session.startAudioInput();
// //         setIsMuted(false);
// //       } else {
// //         await session.stopAudioInput();
// //         setIsMuted(true);
// //       }
// //     } catch (err) {
// //       console.error("Error toggling mic:", err);
// //       setError(err.message || String(err));
// //     }
// //   };

// //   return (
// //     <div
// //       style={{
// //         minHeight: "100vh",
// //         padding: "40px 16px",
// //         display: "flex",
// //         justifyContent: "center",
// //         alignItems: "flex-start",
// //         background: "linear-gradient(135deg, #e0f2ff, #f7fbff)",
// //         fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
// //       }}
// //     >
// //       <div
// //         style={{
// //           width: "100%",
// //           maxWidth: 720,
// //           background: "#ffffff",
// //           borderRadius: 24,
// //           padding: 24,
// //           boxShadow: "0 18px 35px rgba(15, 23, 42, 0.16)",
// //         }}
// //       >
// //         <header style={{ marginBottom: 16 }}>
// //           <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>
// //             Dental Front Desk Assistant
// //           </h1>
// //           <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>
// //             WebRTC + OpenAI Realtime — appointment-booking receptionist
// //             (English only).
// //           </p>
// //         </header>

// //         {/* Status + mic controls */}
// //         <div
// //           style={{
// //             display: "flex",
// //             alignItems: "center",
// //             gap: 12,
// //             marginBottom: 16,
// //           }}
// //         >
// //           <span
// //             style={{
// //               fontSize: 12,
// //               padding: "6px 12px",
// //               borderRadius: 999,
// //               backgroundColor: isConnected ? "#dcfce7" : "#fee2e2",
// //               color: isConnected ? "#166534" : "#b91c1c",
// //               fontWeight: 600,
// //             }}
// //           >
// //             {isConnecting
// //               ? "Connecting…"
// //               : isConnected
// //               ? "Connected (English only)"
// //               : "Disconnected"}
// //           </span>

// //           <button
// //             type="button"
// //             onClick={handleToggleMute}
// //             disabled={!isConnected}
// //             style={{
// //               marginLeft: "auto",
// //               border: "none",
// //               borderRadius: 999,
// //               padding: "8px 18px",
// //               cursor: isConnected ? "pointer" : "not-allowed",
// //               background: isMuted
// //                 ? "linear-gradient(135deg,#64748b,#0f172a)"
// //                 : "linear-gradient(135deg,#22c55e,#16a34a)",
// //               color: "#fff",
// //               fontWeight: 600,
// //               fontSize: 14,
// //               boxShadow: "0 10px 25px rgba(34,197,94,0.35)",
// //             }}
// //           >
// //             {isMuted ? "Unmute Mic" : "Mute Mic"}
// //           </button>
// //         </div>

// //         {error && (
// //           <div
// //             style={{
// //               marginBottom: 16,
// //               padding: "8px 12px",
// //               borderRadius: 8,
// //               backgroundColor: "#fee2e2",
// //               color: "#991b1b",
// //               fontSize: 13,
// //             }}
// //           >
// //             <strong>Error:</strong> {error}
// //           </div>
// //         )}

// //         {/* Transcript area */}
// //         <section
// //           style={{
// //             borderRadius: 18,
// //             border: "1px solid #e5e7eb",
// //             backgroundColor: "#f9fafb",
// //             padding: 16,
// //             maxHeight: 420,
// //             overflowY: "auto",
// //           }}
// //         >
// //           <h2
// //             style={{
// //               marginTop: 0,
// //               marginBottom: 8,
// //               fontSize: 16,
// //               fontWeight: 600,
// //             }}
// //           >
// //             Conversation Transcript
// //           </h2>
// //           {messages.length === 0 ? (
// //             <p style={{ margin: 0, color: "#9ca3af", fontSize: 14 }}>
// //               Start speaking and you&apos;ll see your words and the receptionist&apos;s
// //               replies appear here.
// //             </p>
// //           ) : (
// //             <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
// //               {messages.map((m) => (
// //                 <div
// //                   key={m.id}
// //                   style={{
// //                     alignSelf: m.role === "caller" ? "flex-end" : "flex-start",
// //                     maxWidth: "80%",
// //                     padding: "8px 12px",
// //                     borderRadius: 14,
// //                     backgroundColor:
// //                       m.role === "caller" ? "#dbeafe" : "#e5e7eb",
// //                     fontSize: 14,
// //                   }}
// //                 >
// //                   <div
// //                     style={{
// //                       fontSize: 11,
// //                       textTransform: "uppercase",
// //                       letterSpacing: 0.04,
// //                       marginBottom: 2,
// //                       color: "#6b7280",
// //                     }}
// //                   >
// //                     {m.role === "caller" ? "You" : "Reception"}
// //                   </div>
// //                   <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
// //                 </div>
// //               ))}
// //             </div>
// //           )}
// //         </section>

// //         <p
// //           style={{
// //             marginTop: 16,
// //             fontSize: 11,
// //             color: "#9ca3af",
// //             textAlign: "center",
// //           }}
// //         >
// //           Demo only — not medical advice. Always follow your clinic&apos;s clinical
// //           guidelines and professional judgement.
// //         </p>

// //         {/* Hidden audio tag, just in case (session usually handles output) */}
// //         <audio ref={audioRef} autoPlay style={{ display: "none" }} />
// //       </div>
// //     </div>
// //   );
// // }
// // frontend/src/components/DentalVoiceAgent.jsx
// import React, { useEffect, useRef, useState } from "react";
// import {
//   RealtimeAgent,
//   RealtimeSession,
//   FunctionTool,
// } from "@openai/agents/realtime";

// // ---------------------------------------------------------------------------
// // 1. Simple in-memory "database" of doctors + bookings (demo only)
// // ---------------------------------------------------------------------------
// const AVAILABLE_DOCTORS = ["sandeep", "suhas", "nishchay"];
// const bookings = []; // demo store in memory

// // Tool: book_appointment
// const bookAppointmentTool = new FunctionTool({
//   name: "book_appointment",
//   description:
//     "Book a dental appointment with one of the available doctors (Sandeep, Suhas, or Nishchay). " +
//     "Requires patient name, mobile number, preferred date, and doctor name.",
//   parameters: {
//     type: "object",
//     properties: {
//       patient_name: {
//         type: "string",
//         description: "Full name of the patient.",
//       },
//       mobile: {
//         type: "string",
//         description:
//           "Patient mobile number (numeric string, e.g. 10-digit Indian mobile).",
//       },
//       date: {
//         type: "string",
//         description: "Preferred appointment date in YYYY-MM-DD format.",
//       },
//       doctor: {
//         type: "string",
//         description:
//           "Doctor name; must be one of: Sandeep, Suhas, or Nishchay.",
//       },
//       reason: {
//         type: "string",
//         description: "Optional short reason for visit (e.g. pain, cleaning).",
//       },
//     },
//     required: ["patient_name", "mobile", "date", "doctor"],
//   },
//   execute: async (args) => {
//     const doctorRaw = String(args.doctor || "").trim();
//     const doctorLower = doctorRaw.toLowerCase();

//     if (!AVAILABLE_DOCTORS.includes(doctorLower)) {
//       return {
//         ok: false,
//         message:
//           `Doctor "${doctorRaw}" is not available. ` +
//           `Available doctors are: Sandeep, Suhas, and Nishchay. ` +
//           `Ask the caller to pick one of those.`,
//       };
//     }

//     // Fake booking id
//     const bookingId = "APT-" + Date.now().toString().slice(-6);

//     const booking = {
//       id: bookingId,
//       patient_name: args.patient_name,
//       mobile: args.mobile,
//       date: args.date,
//       doctor: doctorLower,
//       reason: args.reason || "",
//       created_at: new Date().toISOString(),
//     };
//     bookings.push(booking); // demo only

//     return {
//       ok: true,
//       booking_id: bookingId,
//       patient_name: booking.patient_name,
//       mobile: booking.mobile,
//       date: booking.date,
//       doctor: booking.doctor,
//       reason: booking.reason,
//       message:
//         `Appointment booked with Dr. ${doctorRaw} on ${booking.date}. ` +
//         `Booking ID is ${bookingId}.`,
//     };
//   },
// });

// // ---------------------------------------------------------------------------
// // 2. Voice agent definition
// // ---------------------------------------------------------------------------
// const dentalAgent = new RealtimeAgent({
//   name: "DentalFrontDeskAgent",
//   tools: [bookAppointmentTool],
//   instructions: `
// You are the front-desk receptionist at an Australian dental clinic.

// Your job:
// - Greet callers and help with booking, rescheduling, or cancelling appointments.
// - You can only book appointments with these doctors: Sandeep, Suhas, and Nishchay.
// - Stay within clinic topics: timings, location, fees, simple service information.
// - Do NOT give diagnoses or prescribe medicines. For medical questions, say a dentist
//   must examine them in person and you are only reception staff.

// Language:
// - Speak ONLY in clear, natural ENGLISH.
// - Never reply in any other language. If the caller uses another language,
//   politely say you can only help in English.

// Booking rules:
// - To book an appointment you MUST collect:
//   1) Patient full name
//   2) Mobile number (repeat it back once to confirm)
//   3) Preferred date (YYYY-MM-DD or a clear date phrase)
//   4) Doctor's name (Sandeep, Suhas, or Nishchay)
// - Ask for missing details one by one.
// - When you have all required information, call the "book_appointment" tool.
// - After the tool responds, clearly read out the booked doctor, date, time (if any),
//   and booking ID back to the caller and ask if everything is correct.

// Style:
// - Natural Australian English tone.
// - Short replies (1–3 sentences), one clear question at a time.
// - Use friendly phrases like: "No worries, let’s get that sorted for you."
// `.trim(),
// });

// // ---------------------------------------------------------------------------
// // 3. React UI component
// // ---------------------------------------------------------------------------
// export default function DentalVoiceAgent() {
//   const sessionRef = useRef(null);
//   const [isConnecting, setIsConnecting] = useState(false);
//   const [isConnected, setIsConnected] = useState(false);
//   const [isMuted, setIsMuted] = useState(false);
//   const [error, setError] = useState("");
//   const [messages, setMessages] = useState([]); // {id, role, text}[]
//   const audioRef = useRef(null); // optional hidden audio tag

//   // helper to add transcript lines
//   const pushMessage = (role, text) => {
//     if (!text || !text.trim()) return;
//     setMessages((prev) => [
//       ...prev,
//       {
//         id: `${Date.now()}-${prev.length}`,
//         role,
//         text: text.trim(),
//       },
//     ]);
//   };

//   useEffect(() => {
//     // prevent double connection on hot-reload
//     if (sessionRef.current) return;

//     const connect = async () => {
//       setIsConnecting(true);
//       setError("");

//       try {
//         // 1. Get ephemeral key from backend
//         const res = await fetch("http://localhost:5050/api/realtime-key");
//         const data = await res.json();
//         if (!res.ok || !data.key) {
//           throw new Error(
//             data.error || "Failed to fetch realtime client secret"
//           );
//         }

//         // 2. Create session (WebRTC in browser)
//         const session = new RealtimeSession(dentalAgent, {});

//         // Connection state
//         session.on("connect", () => {
//           setIsConnected(true);
//           setIsConnecting(false);
//           setError("");
//         });

//         session.on("disconnect", () => {
//           setIsConnected(false);
//         });

//         // Assistant messages
//         session.on("conversation.item.completed", (event) => {
//           const item = event.item;
//           if (!item) return;

//           if (item.type === "message" && item.role === "assistant") {
//             const text =
//               item.content?.map((c) => c.text || "").join(" ") || "";
//             pushMessage("assistant", text);
//           }
//         });

//         // Caller transcriptions
//         session.on(
//           "conversation.item.input_audio_transcription.completed",
//           (e) => {
//             const text = e.transcript || e?.output_text || "";
//             if (text) pushMessage("caller", text);
//           }
//         );

//         // Session errors
//         session.on("error", (e) => {
//           console.error("Realtime session error:", e);
//           setError(e?.message || "Realtime session error");
//         });

//         sessionRef.current = session;

//         // 3. Connect using ephemeral key
//         await session.connect({
//           apiKey: data.key, // ek_... from backend
//         });

//         // Mic is active by default; ensure unmuted
//         session.mute(false);
//         setIsMuted(false);
//       } catch (err) {
//         console.error("Failed to init realtime session:", err);
//         setError(err.message || String(err));
//         setIsConnecting(false);
//       }
//     };

//     connect();

//     return () => {
//       if (sessionRef.current) {
//         sessionRef.current.close();
//         sessionRef.current = null;
//       }
//     };
//   }, []);

//   const handleToggleMute = () => {
//     const session = sessionRef.current;
//     if (!session) return;

//     try {
//       if (isMuted) {
//         session.mute(false);
//         setIsMuted(false);
//       } else {
//         session.mute(true);
//         setIsMuted(true);
//       }
//     } catch (err) {
//       console.error("Error toggling mic:", err);
//       setError(err.message || String(err));
//     }
//   };

//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         padding: "40px 16px",
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "flex-start",
//         background: "linear-gradient(135deg, #e0f2ff, #f7fbff)",
//         fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
//       }}
//     >
//       <div
//         style={{
//           width: "100%",
//           maxWidth: 720,
//           background: "#ffffff",
//           borderRadius: 24,
//           padding: 24,
//           boxShadow: "0 18px 35px rgba(15, 23, 42, 0.16)",
//         }}
//       >
//         <header style={{ marginBottom: 16 }}>
//           <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>
//             Dental Front Desk Assistant
//           </h1>
//           <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>
//             WebRTC + OpenAI Realtime — appointment-booking receptionist
//             (English only).
//           </p>
//         </header>

//         {/* Status + mic controls */}
//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             gap: 12,
//             marginBottom: 16,
//           }}
//         >
//           <span
//             style={{
//               fontSize: 12,
//               padding: "6px 12px",
//               borderRadius: 999,
//               backgroundColor: isConnected ? "#dcfce7" : "#fee2e2",
//               color: isConnected ? "#166534" : "#b91c1c",
//               fontWeight: 600,
//             }}
//           >
//             {isConnecting
//               ? "Connecting…"
//               : isConnected
//               ? "Connected (English only)"
//               : "Disconnected"}
//           </span>

//           <button
//             type="button"
//             onClick={handleToggleMute}
//             disabled={!isConnected}
//             style={{
//               marginLeft: "auto",
//               border: "none",
//               borderRadius: 999,
//               padding: "8px 18px",
//               cursor: isConnected ? "pointer" : "not-allowed",
//               background: isMuted
//                 ? "linear-gradient(135deg,#64748b,#0f172a)"
//                 : "linear-gradient(135deg,#22c55e,#16a34a)",
//               color: "#fff",
//               fontWeight: 600,
//               fontSize: 14,
//               boxShadow: "0 10px 25px rgba(34,197,94,0.35)",
//             }}
//           >
//             {isMuted ? "Unmute Mic" : "Mute Mic"}
//           </button>
//         </div>

//         {error && (
//           <div
//             style={{
//               marginBottom: 16,
//               padding: "8px 12px",
//               borderRadius: 8,
//               backgroundColor: "#fee2e2",
//               color: "#991b1b",
//               fontSize: 13,
//             }}
//           >
//             <strong>Error:</strong> {error}
//           </div>
//         )}

//         {/* Transcript area */}
//         <section
//           style={{
//             borderRadius: 18,
//             border: "1px solid #e5e7eb",
//             backgroundColor: "#f9fafb",
//             padding: 16,
//             maxHeight: 420,
//             overflowY: "auto",
//           }}
//         >
//           <h2
//             style={{
//               marginTop: 0,
//               marginBottom: 8,
//               fontSize: 16,
//               fontWeight: 600,
//             }}
//           >
//             Conversation Transcript
//           </h2>
//           {messages.length === 0 ? (
//             <p style={{ margin: 0, color: "#9ca3af", fontSize: 14 }}>
//               Start speaking and you&apos;ll see your words and the
//               receptionist&apos;s replies appear here.
//             </p>
//           ) : (
//             <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
//               {messages.map((m) => (
//                 <div
//                   key={m.id}
//                   style={{
//                     alignSelf: m.role === "caller" ? "flex-end" : "flex-start",
//                     maxWidth: "80%",
//                     padding: "8px 12px",
//                     borderRadius: 14,
//                     backgroundColor:
//                       m.role === "caller" ? "#dbeafe" : "#e5e7eb",
//                     fontSize: 14,
//                   }}
//                 >
//                   <div
//                     style={{
//                       fontSize: 11,
//                       textTransform: "uppercase",
//                       letterSpacing: 0.04,
//                       marginBottom: 2,
//                       color: "#6b7280",
//                     }}
//                   >
//                     {m.role === "caller" ? "You" : "Reception"}
//                   </div>
//                   <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </section>

//         <p
//           style={{
//             marginTop: 16,
//             fontSize: 11,
//             color: "#9ca3af",
//             textAlign: "center",
//           }}
//         >
//           Demo only — not medical advice. Always follow your clinic&apos;s
//           clinical guidelines and professional judgement.
//         </p>

//         <audio ref={audioRef} autoPlay style={{ display: "none" }} />
//       </div>
//     </div>
//   );
// }

// frontend/src/components/DentalVoiceAgent.jsx
import React, { useEffect, useRef, useState } from "react";
import {
  RealtimeAgent,
  RealtimeSession,
} from "@openai/agents/realtime";

// Single agent: dental front desk receptionist
const dentalAgent = new RealtimeAgent({
  name: "DentalFrontDeskAgent",
  instructions: `
You are the front-desk receptionist at an Australian dental clinic.

- Greet callers and ask how you can help.
- Help with booking, rescheduling, or cancelling appointments.
- You can only book appointments with these doctors: Sandeep, Suhas, and Nishchay.
- To book, you MUST collect: patient name, mobile number, preferred date, and doctor.
- Speak ONLY in English. If the caller uses another language, politely say you can only assist in English.
- Do NOT give diagnoses or prescribe medicines. Say a dentist must examine them in person.
- Keep replies short (1–3 sentences) and ask one clear question at a time.
`.trim(),
});

export default function DentalVoiceAgent() {
  const sessionRef = useRef(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]); // {id, role, text}[]

  const pushMessage = (role, text) => {
    if (!text || !text.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        role,
        text: text.trim(),
      },
    ]);
  };

  useEffect(() => {
    // avoid double connection on hot reload
    if (sessionRef.current) return;

    const connect = async () => {
      setIsConnecting(true);
      setError("");

      try {
        // 1. Get ephemeral key from backend
        const res = await fetch("http://localhost:5050/api/realtime-key");
        const data = await res.json();
        if (!res.ok || !data.key) {
          throw new Error(
            data.error || "Failed to fetch realtime client secret"
          );
        }

        // 2. Create Realtime session – WebRTC transport auto in browser
        const session = new RealtimeSession(dentalAgent, {});

        // Connection events
        session.on("connect", () => {
          setIsConnected(true);
          setIsConnecting(false);
          setError("");
        });

        session.on("disconnect", () => {
          setIsConnected(false);
        });

        // Assistant messages
        session.on("conversation.item.completed", (event) => {
          const item = event.item;
          if (!item) return;

          if (item.type === "message" && item.role === "assistant") {
            const text =
              item.content?.map((c) => c.text || "").join(" ") || "";
            pushMessage("assistant", text);
          }
        });

        // Caller (your) transcriptions
        session.on(
          "conversation.item.input_audio_transcription.completed",
          (e) => {
            const text = e.transcript || e?.output_text || "";
            if (text) pushMessage("caller", text);
          }
        );

        // Error from session
        session.on("error", (e) => {
          console.error("Realtime session error:", e);
          setError(e?.message || "Realtime session error");
        });

        sessionRef.current = session;

        // 3. Connect to OpenAI Realtime using ephemeral key
        await session.connect({
          apiKey: data.key, // ek_... from backend
        });

        // No startAudioInput / mute here – browser WebRTC transport
        // automatically opens mic after permission.
      } catch (err) {
        console.error("Failed to init realtime session:", err);
        setError(err.message || String(err));
        setIsConnecting(false);
      }
    };

    connect();

    return () => {
      if (sessionRef.current) {
        sessionRef.current.close();
        sessionRef.current = null;
      }
    };
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px 16px",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        background: "linear-gradient(135deg, #e0f2ff, #f7fbff)",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 720,
          background: "#ffffff",
          borderRadius: 24,
          padding: 24,
          boxShadow: "0 18px 35px rgba(15, 23, 42, 0.16)",
        }}
      >
        <header style={{ marginBottom: 16 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>
            Dental Front Desk Assistant
          </h1>
          <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>
            WebRTC + OpenAI Realtime — appointment-booking receptionist
            (English only).
          </p>
        </header>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <span
            style={{
              fontSize: 12,
              padding: "6px 12px",
              borderRadius: 999,
              backgroundColor: isConnected ? "#dcfce7" : "#fee2e2",
              color: isConnected ? "#166534" : "#b91c1c",
              fontWeight: 600,
            }}
          >
            {isConnecting
              ? "Connecting…"
              : isConnected
              ? "Connected (English only)"
              : "Disconnected"}
          </span>
        </div>

        {error && (
          <div
            style={{
              marginBottom: 16,
              padding: "8px 12px",
              borderRadius: 8,
              backgroundColor: "#fee2e2",
              color: "#991b1b",
              fontSize: 13,
            }}
          >
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Transcript area */}
        <section
          style={{
            borderRadius: 18,
            border: "1px solid #e5e7eb",
            backgroundColor: "#f9fafb",
            padding: 16,
            maxHeight: 420,
            overflowY: "auto",
          }}
        >
          <h2
            style={{
              marginTop: 0,
              marginBottom: 8,
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            Conversation Transcript
          </h2>
          {messages.length === 0 ? (
            <p style={{ margin: 0, color: "#9ca3af", fontSize: 14 }}>
              Start speaking and you&apos;ll see your words and the
              receptionist&apos;s replies appear here.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    alignSelf: m.role === "caller" ? "flex-end" : "flex-start",
                    maxWidth: "80%",
                    padding: "8px 12px",
                    borderRadius: 14,
                    backgroundColor:
                      m.role === "caller" ? "#dbeafe" : "#e5e7eb",
                    fontSize: 14,
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 0.04,
                      marginBottom: 2,
                      color: "#6b7280",
                    }}
                  >
                    {m.role === "caller" ? "You" : "Reception"}
                  </div>
                  <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <p
          style={{
            marginTop: 16,
            fontSize: 11,
            color: "#9ca3af",
            textAlign: "center",
          }}
        >
          Demo only — not medical advice. Always follow your clinic&apos;s
          clinical guidelines and professional judgement.
        </p>
      </div>
    </div>
  );
}
