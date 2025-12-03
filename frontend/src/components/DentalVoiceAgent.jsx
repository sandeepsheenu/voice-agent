// // // // frontend/src/components/DentalVoiceAgent.jsx
// // // import React, { useEffect, useRef, useState } from "react";
// // // import {
// // //   RealtimeAgent,
// // //   RealtimeSession,
// // // } from "@openai/agents/realtime";

// // // // ---------------------------------------------------------------------------
// // // // 1. Define the dental front-desk agent
// // // // ---------------------------------------------------------------------------
// // // const dentalAgent = new RealtimeAgent({
// // //   name: "DentalFrontDeskAgent",
// // //   instructions: `
// // // You are the front-desk receptionist at an Australian dental clinic.

// // // Your job:
// // // - Greet callers and help with booking, rescheduling, or cancelling appointments.
// // // - You can only book appointments with these doctors: Sandeep, Suhas, and Nishchay.
// // // - To book, you MUST collect: patient name, mobile number, preferred date, and doctor.
// // // - Stay within clinic topics: timings, location, fees, simple service information.
// // // - For medical questions, say a dentist must examine them in person and you are only reception staff.

// // // Language:
// // // - Speak ONLY in clear, natural ENGLISH.
// // // - Never reply in any other language. If the caller uses another language,
// // //   politely say you can only help in English.

// // // Style:
// // // - Natural Australian English tone.
// // // - Short replies (1–3 sentences), one clear question at a time.
// // // `.trim(),
// // // });

// // // // ---------------------------------------------------------------------------
// // // // 2. React component with transcript + metrics
// // // // ---------------------------------------------------------------------------
// // // export default function DentalVoiceAgent() {
// // //   const sessionRef = useRef(null);
// // //   const createdRef = useRef(false);       // guard against double init (StrictMode / HMR)
// // //   const currentTurnRef = useRef(null);    // metrics for "current" user→assistant turn

// // //   const [isConnecting, setIsConnecting] = useState(false);
// // //   const [isConnected, setIsConnected] = useState(false);
// // //   const [error, setError] = useState("");
// // //   const [messages, setMessages] = useState([]);     // [{id, role, text}]
// // //   const [turnMetrics, setTurnMetrics] = useState([]); // [{... per turn metrics ...}]

// // //   // Helper: push a transcript message
// // //   const pushMessage = (role, text) => {
// // //     if (!text || !text.trim()) return;
// // //     setMessages((prev) => [
// // //       ...prev,
// // //       {
// // //         id: `${Date.now()}-${prev.length}`,
// // //         role,
// // //         text: text.trim(),
// // //       },
// // //     ]);
// // //   };

// // //   useEffect(() => {
// // //     // avoid double connection on dev StrictMode / hot reload
// // //     if (createdRef.current) return;
// // //     createdRef.current = true;

// // //     const connect = async () => {
// // //       setIsConnecting(true);
// // //       setError("");

// // //       try {
// // //         // 1. Get ephemeral key from backend
// // //         const res = await fetch("http://localhost:5050/api/realtime-key");
// // //         const data = await res.json();
// // //         if (!res.ok || !data.key) {
// // //           throw new Error(
// // //             data.error || "Failed to fetch realtime client secret"
// // //           );
// // //         }

// // //         // 2. Create Realtime session (browser uses WebRTC transport automatically)
// // //         const session = new RealtimeSession(dentalAgent, {});

// // //         // --- Connection events ---
// // //         session.on("connect", () => {
// // //           setIsConnected(true);
// // //           setIsConnecting(false);
// // //           setError("");
// // //         });

// // //         session.on("disconnect", () => {
// // //           setIsConnected(false);
// // //         });

// // //         // --- Assistant messages → transcript ---
// // //         session.on("conversation.item.completed", (event) => {
// // //           const item = event.item;
// // //           if (!item) return;

// // //           if (item.type === "message" && item.role === "assistant") {
// // //             const text =
// // //               (item.content || [])
// // //                 .map((c) => c.text || "")
// // //                 .join(" ") || "";
// // //             pushMessage("assistant", text);
// // //           }
// // //         });

// // //         // --- User speech transcription completed ---
// // //         // This signals end of your spoken input for one "turn"
// // //         session.on(
// // //           "conversation.item.input_audio_transcription.completed",
// // //           (e) => {
// // //             const text = e.transcript || e.output_text || "";
// // //             if (!text) return;

// // //             pushMessage("caller", text);

// // //             // Start a new metrics record for this turn
// // //             currentTurnRef.current = {
// // //               id: e.item_id || Date.now().toString(),
// // //               userText: text,
// // //               userEndAt: performance.now(),  // timestamp when your speech finished
// // //               responseCreatedAt: null,
// // //               responseCompletedAt: null,
// // //               firstAudioAt: null,
// // //               inputTokens: null,
// // //               outputTokens: null,
// // //             };
// // //           }
// // //         );

// // //         // --- Model started generating a response ---
// // //         session.on("response.created", (e) => {
// // //           if (!currentTurnRef.current) return;
// // //           currentTurnRef.current.responseCreatedAt = performance.now();
// // //         });

// // //         // --- Audio deltas from assistant (first audio latency) ---
// // //         session.on("response.audio.delta", (e) => {
// // //           if (!currentTurnRef.current) return;
// // //           if (!currentTurnRef.current.firstAudioAt) {
// // //             currentTurnRef.current.firstAudioAt = performance.now();
// // //           }
// // //         });

// // //         // --- Model finished response (we try to read usage/tokens) ---
// // //         session.on("response.completed", (e) => {
// // //           const turn = currentTurnRef.current;
// // //           if (!turn) return;

// // //           turn.responseCompletedAt = performance.now();

// // //           // Try to extract usage (shape may differ between SDK versions)
// // //           const usage = (e.response && e.response.usage) || e.usage || null;

// // //           turn.inputTokens =
// // //             usage && (usage.input_tokens || usage.prompt_tokens) != null
// // //               ? usage.input_tokens ?? usage.prompt_tokens
// // //               : null;

// // //           turn.outputTokens =
// // //             usage && (usage.output_tokens || usage.completion_tokens) != null
// // //               ? usage.output_tokens ?? usage.completion_tokens
// // //               : null;

// // //           // Compute latencies
// // //           const userEnd = turn.userEndAt;
// // //           const respCreated = turn.responseCreatedAt;
// // //           const respCompleted = turn.responseCompletedAt;
// // //           const firstAudio = turn.firstAudioAt;

// // //           const modelLatencyMs =
// // //             userEnd != null && respCreated != null
// // //               ? respCreated - userEnd
// // //               : null;

// // //           const totalLatencyMs =
// // //             userEnd != null && respCompleted != null
// // //               ? respCompleted - userEnd
// // //               : null;

// // //           const audioLatencyMs =
// // //             userEnd != null && firstAudio != null
// // //               ? firstAudio - userEnd
// // //               : null;

// // //           // Save and clear current turn
// // //           currentTurnRef.current = null;

// // //           setTurnMetrics((prev) => [
// // //             ...prev,
// // //             {
// // //               id: turn.id,
// // //               userText: turn.userText,
// // //               modelLatencyMs,
// // //               totalLatencyMs,
// // //               audioLatencyMs,
// // //               inputTokens: turn.inputTokens,
// // //               outputTokens: turn.outputTokens,
// // //             },
// // //           ]);
// // //         });

// // //         // --- Session-level errors ---
// // //         session.on("error", (e) => {
// // //           console.error("Realtime session error:", e);
// // //           setError(e?.message || "Realtime session error");
// // //         });

// // //         sessionRef.current = session;

// // //         // 3. Connect to OpenAI Realtime using the ephemeral key
// // //         await session.connect({
// // //           apiKey: data.key, // ek_... from backend
// // //         });

// // //         // Mic/speaker handled by WebRTC transport; browser prompts for mic permission
// // //       } catch (err) {
// // //         console.error("Failed to init realtime session:", err);
// // //         setError(err.message || String(err));
// // //         setIsConnecting(false);
// // //       }
// // //     };

// // //     connect();

// // //     // cleanup on unmount
// // //     return () => {
// // //       if (sessionRef.current) {
// // //         sessionRef.current.close();
// // //         sessionRef.current = null;
// // //       }
// // //     };
// // //   }, []);

// // //   return (
// // //     <div
// // //       style={{
// // //         minHeight: "100vh",
// // //         padding: "40px 16px",
// // //         display: "flex",
// // //         justifyContent: "center",
// // //         alignItems: "flex-start",
// // //         background: "linear-gradient(135deg, #e0f2ff, #f7fbff)",
// // //         fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
// // //       }}
// // //     >
// // //       <div
// // //         style={{
// // //           width: "100%",
// // //           maxWidth: 720,
// // //           background: "#ffffff",
// // //           borderRadius: 24,
// // //           padding: 24,
// // //           boxShadow: "0 18px 35px rgba(15, 23, 42, 0.16)",
// // //         }}
// // //       >
// // //         <header style={{ marginBottom: 16 }}>
// // //           <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>
// // //             Dental Front Desk Assistant
// // //           </h1>
// // //           <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>
// // //             WebRTC + OpenAI Realtime — English-only receptionist with latency & token metrics.
// // //           </p>
// // //         </header>

// // //         {/* Connection status */}
// // //         <div
// // //           style={{
// // //             display: "flex",
// // //             alignItems: "center",
// // //             gap: 12,
// // //             marginBottom: 16,
// // //           }}
// // //         >
// // //           <span
// // //             style={{
// // //               fontSize: 12,
// // //               padding: "6px 12px",
// // //               borderRadius: 999,
// // //               backgroundColor: isConnected ? "#dcfce7" : "#fee2e2",
// // //               color: isConnected ? "#166534" : "#b91c1c",
// // //               fontWeight: 600,
// // //             }}
// // //           >
// // //             {isConnecting
// // //               ? "Connecting…"
// // //               : isConnected
// // //               ? "Connected (English only)"
// // //               : "Disconnected"}
// // //           </span>
// // //         </div>

// // //         {error && (
// // //           <div
// // //             style={{
// // //               marginBottom: 16,
// // //               padding: "8px 12px",
// // //               borderRadius: 8,
// // //               backgroundColor: "#fee2e2",
// // //               color: "#991b1b",
// // //               fontSize: 13,
// // //             }}
// // //           >
// // //             <strong>Error:</strong> {error}
// // //           </div>
// // //         )}

// // //         {/* Transcript area */}
// // //         <section
// // //           style={{
// // //             borderRadius: 18,
// // //             border: "1px solid #e5e7eb",
// // //             backgroundColor: "#f9fafb",
// // //             padding: 16,
// // //             maxHeight: 420,
// // //             overflowY: "auto",
// // //           }}
// // //         >
// // //           <h2
// // //             style={{
// // //               marginTop: 0,
// // //               marginBottom: 8,
// // //               fontSize: 16,
// // //               fontWeight: 600,
// // //             }}
// // //           >
// // //             Conversation Transcript
// // //           </h2>
// // //           {messages.length === 0 ? (
// // //             <p style={{ margin: 0, color: "#9ca3af", fontSize: 14 }}>
// // //               Start speaking and you&apos;ll see your words and the
// // //               receptionist&apos;s replies appear here.
// // //             </p>
// // //           ) : (
// // //             <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
// // //               {messages.map((m) => (
// // //                 <div
// // //                   key={m.id}
// // //                   style={{
// // //                     alignSelf: m.role === "caller" ? "flex-end" : "flex-start",
// // //                     maxWidth: "80%",
// // //                     padding: "8px 12px",
// // //                     borderRadius: 14,
// // //                     backgroundColor:
// // //                       m.role === "caller" ? "#dbeafe" : "#e5e7eb",
// // //                     fontSize: 14,
// // //                   }}
// // //                 >
// // //                   <div
// // //                     style={{
// // //                       fontSize: 11,
// // //                       textTransform: "uppercase",
// // //                       letterSpacing: 0.04,
// // //                       marginBottom: 2,
// // //                       color: "#6b7280",
// // //                     }}
// // //                   >
// // //                     {m.role === "caller" ? "You" : "Reception"}
// // //                   </div>
// // //                   <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
// // //                 </div>
// // //               ))}
// // //             </div>
// // //           )}
// // //         </section>

// // //         {/* Metrics table */}
// // //         <section
// // //           style={{
// // //             marginTop: 16,
// // //             borderRadius: 18,
// // //             border: "1px solid #e5e7eb",
// // //             backgroundColor: "#ffffff",
// // //             padding: 12,
// // //           }}
// // //         >
// // //           <h3
// // //             style={{
// // //               marginTop: 0,
// // //               marginBottom: 8,
// // //               fontSize: 14,
// // //               fontWeight: 600,
// // //             }}
// // //           >
// // //             Turn Metrics (latency & tokens)
// // //           </h3>

// // //           {turnMetrics.length === 0 ? (
// // //             <p style={{ margin: 0, color: "#9ca3af", fontSize: 12 }}>
// // //               Speak with the assistant to see timing and token stats.
// // //             </p>
// // //           ) : (
// // //             <table
// // //               style={{
// // //                 width: "100%",
// // //                 borderCollapse: "collapse",
// // //                 fontSize: 12,
// // //               }}
// // //             >
// // //               <thead>
// // //                 <tr>
// // //                   <th style={{ textAlign: "left", padding: 4 }}>
// // //                     User text (start)
// // //                   </th>
// // //                   <th style={{ textAlign: "right", padding: 4 }}>
// // //                     Model latency (ms)
// // //                   </th>
// // //                   <th style={{ textAlign: "right", padding: 4 }}>
// // //                     Total latency (ms)
// // //                   </th>
// // //                   <th style={{ textAlign: "right", padding: 4 }}>
// // //                     Audio latency (ms)
// // //                   </th>
// // //                   <th style={{ textAlign: "right", padding: 4 }}>
// // //                     Input tokens
// // //                   </th>
// // //                   <th style={{ textAlign: "right", padding: 4 }}>
// // //                     Output tokens
// // //                   </th>
// // //                 </tr>
// // //               </thead>
// // //               <tbody>
// // //                 {turnMetrics.map((t) => (
// // //                   <tr key={t.id}>
// // //                     <td
// // //                       style={{
// // //                         padding: 4,
// // //                         maxWidth: 200,
// // //                         overflow: "hidden",
// // //                         textOverflow: "ellipsis",
// // //                         whiteSpace: "nowrap",
// // //                       }}
// // //                       title={t.userText}
// // //                     >
// // //                       {t.userText}
// // //                     </td>
// // //                     <td style={{ padding: 4, textAlign: "right" }}>
// // //                       {t.modelLatencyMs != null
// // //                         ? t.modelLatencyMs.toFixed(0)
// // //                         : "-"}
// // //                     </td>
// // //                     <td style={{ padding: 4, textAlign: "right" }}>
// // //                       {t.totalLatencyMs != null
// // //                         ? t.totalLatencyMs.toFixed(0)
// // //                         : "-"}
// // //                     </td>
// // //                     <td style={{ padding: 4, textAlign: "right" }}>
// // //                       {t.audioLatencyMs != null
// // //                         ? t.audioLatencyMs.toFixed(0)
// // //                         : "-"}
// // //                     </td>
// // //                     <td style={{ padding: 4, textAlign: "right" }}>
// // //                       {t.inputTokens != null ? t.inputTokens : "-"}
// // //                     </td>
// // //                     <td style={{ padding: 4, textAlign: "right" }}>
// // //                       {t.outputTokens != null ? t.outputTokens : "-"}
// // //                     </td>
// // //                   </tr>
// // //                 ))}
// // //               </tbody>
// // //             </table>
// // //           )}
// // //         </section>

// // //         <p
// // //           style={{
// // //             marginTop: 16,
// // //             fontSize: 11,
// // //             color: "#9ca3af",
// // //             textAlign: "center",
// // //           }}
// // //         >
// // //           Demo only — not medical advice. Always follow your clinic&apos;s
// // //           clinical guidelines and professional judgement.
// // //         </p>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // frontend/src/components/DentalVoiceAgent.jsx
// // import React, { useEffect, useRef, useState } from "react";
// // import {
// //   RealtimeAgent,
// //   RealtimeSession,
// // } from "@openai/agents/realtime";

// // // ---------------------------------------------------------------------------
// // // 1. Dental front-desk agent
// // // ---------------------------------------------------------------------------
// // const dentalAgent = new RealtimeAgent({
// //   name: "DentalFrontDeskAgent",
// //   instructions: `
// // You are the front-desk receptionist at an Australian dental clinic.

// // Your job:
// // - Greet callers and help with booking, rescheduling, or cancelling appointments.
// // - You can only book appointments with these doctors: Sandeep, Suhas, and Nishchay.
// // - To book, you MUST collect: patient name, mobile number, preferred date, and doctor.
// // - Stay within clinic topics: timings, location, fees, simple service info.
// // - For medical questions, say a dentist must examine them in person and you are only reception staff.

// // Language:
// // - Speak ONLY in clear, natural ENGLISH.
// // - Never reply in any other language. If the caller uses another language,
// //   politely say you can only help in English.

// // Style:
// // - Natural Australian English tone.
// // - Short replies (1–3 sentences), one clear question at a time.
// // `.trim(),
// // });

// // // ---------------------------------------------------------------------------
// // // 2. React component
// // // ---------------------------------------------------------------------------
// // export default function DentalVoiceAgent() {
// //   const sessionRef = useRef(null);
// //   const createdRef = useRef(false);

// //   const [isConnecting, setIsConnecting] = useState(false);
// //   const [isConnected, setIsConnected] = useState(false);
// //   const [error, setError] = useState("");
// //   const [messages, setMessages] = useState([]); // [{id, role, text}]
// //   const [turnMetrics, setTurnMetrics] = useState([]); // [{id, userText, latencyMs}]

// //   // Keep last user message timestamp for simple latency
// //   const lastUserMessageRef = useRef(null);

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
// //     if (createdRef.current) return;
// //     createdRef.current = true;

// //     const connect = async () => {
// //       setIsConnecting(true);
// //       setError("");

// //       try {
// //         // 1. Fetch ephemeral key
// //         const res = await fetch("http://localhost:5050/api/realtime-key");
// //         const data = await res.json();
// //         if (!res.ok || !data.key) {
// //           throw new Error(
// //             data.error || "Failed to fetch realtime client secret"
// //           );
// //         }

// //         // 2. Create session
// //         const session = new RealtimeSession(dentalAgent, {});

// //         // DEBUG: log every event type
// //         session.onAny?.((eventName, payload) => {
// //           console.log("[Realtime event]", eventName, payload);
// //         });

// //         // Connection events
// //         session.on("connect", () => {
// //           console.log("[Realtime] connected");
// //           setIsConnected(true);
// //           setIsConnecting(false);
// //           setError("");
// //         });

// //         session.on("disconnect", () => {
// //           console.log("[Realtime] disconnected");
// //           setIsConnected(false);
// //         });

// //         // -------------------------------------------------------------------
// //         // Unified handler: conversation.item.completed for BOTH user + assistant
// //         // -------------------------------------------------------------------
// //         session.on("conversation.item.completed", (e) => {
// //           const item = e.item;
// //           if (!item) return;

// //           console.log("[conversation.item.completed]", item);

// //           if (item.type !== "message") return;

// //           // try multiple shapes for text (SDKs evolve)
// //           const contentArray = item.content || [];
// //           const text = contentArray
// //             .map((c) => {
// //               if (typeof c === "string") return c;
// //               if (c?.text?.value) return c.text.value;
// //               if (c?.text) return c.text;
// //               return "";
// //             })
// //             .join(" ")
// //             .trim();

// //           if (!text) return;

// //           if (item.role === "user") {
// //             pushMessage("caller", text);
// //             lastUserMessageRef.current = {
// //               text,
// //               time: performance.now(),
// //               id: item.id || e.item_id || Date.now().toString(),
// //             };
// //           } else if (item.role === "assistant") {
// //             pushMessage("assistant", text);

// //             const lastUser = lastUserMessageRef.current;
// //             if (lastUser) {
// //               const latencyMs = performance.now() - lastUser.time;
// //               setTurnMetrics((prev) => [
// //                 ...prev,
// //                 {
// //                   id: `${lastUser.id}-${item.id || "assistant"}`,
// //                   userText: lastUser.text,
// //                   latencyMs,
// //                 },
// //               ]);
// //               lastUserMessageRef.current = null;
// //             }
// //           }
// //         });

// //         // Error events
// //         session.on("error", (e) => {
// //           console.error("Realtime session error:", e);
// //           setError(e?.message || "Realtime session error");
// //         });

// //         sessionRef.current = session;

// //         // 3. Connect to OpenAI Realtime
// //         await session.connect({
// //           apiKey: data.key, // ek_... from backend
// //         });

// //         console.log("[Realtime] connect() called with client secret");
// //       } catch (err) {
// //         console.error("Failed to init realtime session:", err);
// //         setError(err.message || String(err));
// //         setIsConnecting(false);
// //       }
// //     };

// //     connect();

// //     return () => {
// //       if (sessionRef.current) {
// //         sessionRef.current.close();
// //         sessionRef.current = null;
// //       }
// //     };
// //   }, []);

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
// //             WebRTC + OpenAI Realtime — receptionist (English only) with basic
// //             latency metrics.
// //           </p>
// //         </header>

// //         {/* Status */}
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

// //         {/* Transcript */}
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
// //               Start speaking and you&apos;ll see your words and the
// //               receptionist&apos;s replies appear here.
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

// //         {/* Simple latency metrics */}
// //         <section
// //           style={{
// //             marginTop: 16,
// //             borderRadius: 18,
// //             border: "1px solid #e5e7eb",
// //             backgroundColor: "#ffffff",
// //             padding: 12,
// //           }}
// //         >
// //           <h3
// //             style={{
// //               marginTop: 0,
// //               marginBottom: 8,
// //               fontSize: 14,
// //               fontWeight: 600,
// //             }}
// //           >
// //             Turn Latency (user → assistant)
// //           </h3>

// //           {turnMetrics.length === 0 ? (
// //             <p style={{ margin: 0, color: "#9ca3af", fontSize: 12 }}>
// //               Speak with the assistant to see latency per turn.
// //             </p>
// //           ) : (
// //             <table
// //               style={{
// //                 width: "100%",
// //                 borderCollapse: "collapse",
// //                 fontSize: 12,
// //               }}
// //             >
// //               <thead>
// //                 <tr>
// //                   <th style={{ textAlign: "left", padding: 4 }}>
// //                     User text (start)
// //                   </th>
// //                   <th style={{ textAlign: "right", padding: 4 }}>
// //                     Latency (ms)
// //                   </th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {turnMetrics.map((t) => (
// //                   <tr key={t.id}>
// //                     <td
// //                       style={{
// //                         padding: 4,
// //                         maxWidth: 220,
// //                         overflow: "hidden",
// //                         textOverflow: "ellipsis",
// //                         whiteSpace: "nowrap",
// //                       }}
// //                       title={t.userText}
// //                     >
// //                       {t.userText}
// //                     </td>
// //                     <td style={{ padding: 4, textAlign: "right" }}>
// //                       {t.latencyMs != null ? t.latencyMs.toFixed(0) : "-"}
// //                     </td>
// //                   </tr>
// //                 ))}
// //               </tbody>
// //             </table>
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
// //           Demo only — not medical advice. Always follow your clinic&apos;s
// //           clinical guidelines and professional judgement.
// //         </p>
// //       </div>
// //     </div>
// //   );
// // }

// // frontend/src/components/DentalVoiceAgent.jsx
// import React, { useEffect, useRef, useState } from "react";
// import {
//   RealtimeAgent,
//   RealtimeSession,
// } from "@openai/agents/realtime";

// // -------------------- 1. Agent definition --------------------
// const dentalAgent = new RealtimeAgent({
//   name: "DentalFrontDeskAgent",
//   instructions: `
// You are the front-desk receptionist at an Australian dental clinic.

// Your job:
// - Greet callers and help with booking, rescheduling, or cancelling appointments.
// - You can only book appointments with these doctors: Sandeep, Suhas, and Nishchay.
// - To book, you MUST collect: patient name, mobile number, preferred date, and doctor.
// - Stay within clinic topics: timings, location, fees, simple service info.

// Language:
// - Speak ONLY in clear, natural ENGLISH.
// - Never reply in any other language.

// Style:
// - Natural Australian English tone.
// - Short replies (1–3 sentences), one clear question at a time.
// `.trim(),
// });

// // -------------------- 2. Component --------------------
// export default function DentalVoiceAgent() {
//   const sessionRef = useRef(null);
//   const createdRef = useRef(false);

//   const [isConnecting, setIsConnecting] = useState(false);
//   const [isConnected, setIsConnected] = useState(false);
//   const [error, setError] = useState("");
//   const [messages, setMessages] = useState([]);       // transcript bubbles
//   const [turnMetrics, setTurnMetrics] = useState([]); // latency per turn

//   // latency references
//   const lastUserSpeechStopRef = useRef(null);  // when VAD says user stopped speaking
//   const firstAudioForTurnRef = useRef(null);   // first audio byte from assistant for that turn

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
//     if (createdRef.current) return;
//     createdRef.current = true;

//     const connect = async () => {
//       setIsConnecting(true);
//       setError("");

//       try {
//         // 1. get ephemeral key from backend
//         const res = await fetch("http://localhost:5050/api/realtime-key");
//         const data = await res.json();
//         if (!res.ok || !data.key) {
//           throw new Error(
//             data.error || "Failed to fetch realtime client secret"
//           );
//         }

//         // 2. create session
//         const session = new RealtimeSession(dentalAgent, {});
//         sessionRef.current = session;

//         // ------------- BASIC CONNECTION EVENTS -------------
//         session.on("connect", () => {
//           console.log("[Realtime] connected");
//           setIsConnected(true);
//           setIsConnecting(false);
//           setError("");
//         });

//         session.on("disconnect", () => {
//           console.log("[Realtime] disconnected");
//           setIsConnected(false);
//         });

//         session.on("error", (e) => {
//           console.error("[Realtime] error:", e);
//           setError(e?.message || "Realtime session error");
//         });

//         // ------------- LATENCY-RELATED EVENTS -------------

//         // 1) VAD: user stopped speaking → start of a turn
//         session.on("input_audio_buffer.speech_stopped", (event) => {
//           const t = performance.now();
//           lastUserSpeechStopRef.current = t;
//           firstAudioForTurnRef.current = null;
//           console.log(
//             "[Latency] speech_stopped at",
//             t.toFixed(1),
//             "ms since page load"
//           );
//         });

//         // 2) Assistant audio chunks → first audio latency
//         session.on("response.audio.delta", (event) => {
//           const now = performance.now();
//           if (!firstAudioForTurnRef.current) {
//             firstAudioForTurnRef.current = now;
//             const start = lastUserSpeechStopRef.current;
//             if (start != null) {
//               const audioLatency = now - start;
//               console.log(
//                 "[Latency] first audio delta:",
//                 audioLatency.toFixed(1),
//                 "ms after speech_stopped"
//               );
//             } else {
//               console.log(
//                 "[Latency] first audio delta, but no speech_stopped timestamp"
//               );
//             }
//           }
//         });

//         // 3) Response finished → total latency + rough tokens (if present)
//         session.on("response.completed", (event) => {
//           const now = performance.now();
//           const start = lastUserSpeechStopRef.current;

//           let totalLatency = null;
//           if (start != null) {
//             totalLatency = now - start;
//             console.log(
//               "[Latency] response.completed:",
//               totalLatency.toFixed(1),
//               "ms after speech_stopped"
//             );
//           } else {
//             console.log(
//               "[Latency] response.completed, but no speech_stopped timestamp"
//             );
//           }

//           // try to extract usage (depends on SDK)
//           const usage =
//             (event.response && event.response.usage) || event.usage || null;
//           const inputTokens =
//             usage &&
//             (usage.input_tokens ??
//               usage.prompt_tokens ??
//               null);
//           const outputTokens =
//             usage &&
//             (usage.output_tokens ??
//               usage.completion_tokens ??
//               null);

//           setTurnMetrics((prev) => [
//             ...prev,
//             {
//               id: `${Date.now()}-${prev.length}`,
//               totalLatencyMs: totalLatency,
//               audioLatencyMs:
//                 start != null && firstAudioForTurnRef.current != null
//                   ? firstAudioForTurnRef.current - start
//                   : null,
//               inputTokens,
//               outputTokens,
//             },
//           ]);

//           console.log("[Usage]", {
//             inputTokens,
//             outputTokens,
//           });

//           // reset for next turn
//           lastUserSpeechStopRef.current = null;
//           firstAudioForTurnRef.current = null;
//         });

//         // ------------- TRANSCRIPT EVENTS -------------

//         // A. conversation.item.completed → often contains user/assistant text
//         session.on("conversation.item.completed", (e) => {
//           const item = e.item;
//           if (!item) return;
//           console.log("[conversation.item.completed]", item);

//           if (item.type !== "message") return;

//           const role =
//             item.role === "assistant"
//               ? "assistant"
//               : item.role === "user"
//               ? "caller"
//               : null;

//           if (!role) return;

//           const contentArr = item.content || [];
//           const text = contentArr
//             .map((c) => {
//               if (typeof c === "string") return c;
//               if (c?.text?.value) return c.text.value;
//               if (c?.text) return c.text;
//               return "";
//             })
//             .join(" ")
//             .trim();

//           if (!text) return;

//           pushMessage(role === "caller" ? "caller" : "assistant", text);
//         });

//         // B. conversation.updated → if your SDK uses snapshots instead
//         session.on("conversation.updated", (e) => {
//           console.log("[conversation.updated]", e);
//           // We keep this only for debugging; if needed we can diff snapshots later.
//         });

//         // 3. connect with ephemeral client secret
//         await session.connect({ apiKey: data.key });
//         console.log("[Realtime] connect() called with ek_ key");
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

//   // -------------------- UI --------------------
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
//             WebRTC + OpenAI Realtime — with latency logs.
//           </p>
//         </header>

//         {/* status */}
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
//               ? "Connected"
//               : "Disconnected"}
//           </span>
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

//         {/* transcript */}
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

//         {/* latency summary */}
//         <section
//           style={{
//             marginTop: 16,
//             borderRadius: 18,
//             border: "1px solid #e5e7eb",
//             backgroundColor: "#ffffff",
//             padding: 12,
//           }}
//         >
//           <h3
//             style={{
//               marginTop: 0,
//               marginBottom: 8,
//               fontSize: 14,
//               fontWeight: 600,
//             }}
//           >
//             Turn latency
//           </h3>

//           {turnMetrics.length === 0 ? (
//             <p style={{ margin: 0, color: "#9ca3af", fontSize: 12 }}>
//               Speak with the assistant to see timing per turn (also check the
//               browser console).
//             </p>
//           ) : (
//             <table
//               style={{
//                 width: "100%",
//                 borderCollapse: "collapse",
//                 fontSize: 12,
//               }}
//             >
//               <thead>
//                 <tr>
//                   <th style={{ textAlign: "right", padding: 4 }}>
//                     Audio latency (ms)
//                   </th>
//                   <th style={{ textAlign: "right", padding: 4 }}>
//                     Total latency (ms)
//                   </th>
//                   <th style={{ textAlign: "right", padding: 4 }}>
//                     In tokens
//                   </th>
//                   <th style={{ textAlign: "right", padding: 4 }}>
//                     Out tokens
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {turnMetrics.map((t) => (
//                   <tr key={t.id}>
//                     <td style={{ padding: 4, textAlign: "right" }}>
//                       {t.audioLatencyMs != null
//                         ? t.audioLatencyMs.toFixed(0)
//                         : "-"}
//                     </td>
//                     <td style={{ padding: 4, textAlign: "right" }}>
//                       {t.totalLatencyMs != null
//                         ? t.totalLatencyMs.toFixed(0)
//                         : "-"}
//                     </td>
//                     <td style={{ padding: 4, textAlign: "right" }}>
//                       {t.inputTokens ?? "-"}
//                     </td>
//                     <td style={{ padding: 4, textAlign: "right" }}>
//                       {t.outputTokens ?? "-"}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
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

// -------------------- 1. Agent definition --------------------
const dentalAgent = new RealtimeAgent({
  name: "DentalFrontDeskAgent",
  instructions: `
You are the front-desk receptionist at an Australian dental clinic.

Your job:
- Greet callers and help with booking, rescheduling, or cancelling appointments.
- You can only book appointments with these doctors: Sandeep, Suhas, and Nishchay.
- To book, you MUST collect: patient name, mobile number, preferred date, and doctor.
- Stay within clinic topics: timings, location, fees, simple service info.

Language:
- Speak ONLY in clear, natural ENGLISH.
- Never reply in any other language.

Style:
- Natural Australian English tone.
- Short replies (1–3 sentences), one clear question at a time.
`.trim(),
});

// -------------------- 2. Component --------------------
export default function DentalVoiceAgent() {
  const sessionRef = useRef(null);
  const createdRef = useRef(false);

  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);       // transcript bubbles
  const [turnMetrics, setTurnMetrics] = useState([]); // latency per turn

  // latency references
  const lastUserSpeechStopRef = useRef(null);  // when VAD says user stopped speaking
  const firstAudioForTurnRef = useRef(null);   // first audio byte from assistant for that turn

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
    if (createdRef.current) return;
    createdRef.current = true;

    const connect = async () => {
      setIsConnecting(true);
      setError("");

      try {
        // 1. get ephemeral key from backend
        const res = await fetch("http://localhost:5050/api/realtime-key");
        const data = await res.json();
        if (!res.ok || !data.key) {
          throw new Error(
            data.error || "Failed to fetch realtime client secret"
          );
        }

        // 2. create session
        const session = new RealtimeSession(dentalAgent, {});
        sessionRef.current = session;

        // ------------- BASIC CONNECTION EVENTS -------------
        session.on("connect", () => {
          console.log("[Realtime] connected");
          setIsConnected(true);
          setIsConnecting(false);
          setError("");
        });

        session.on("disconnect", () => {
          console.log("[Realtime] disconnected");
          setIsConnected(false);
        });

        session.on("error", (e) => {
          console.error("[Realtime] error:", e);
          setError(e?.message || "Realtime session error");
        });

        // ------------- LATENCY-RELATED EVENTS -------------

        // 1) VAD: user stopped speaking → start of a turn
        session.on("input_audio_buffer.speech_stopped", (event) => {
          const t = performance.now();
          lastUserSpeechStopRef.current = t;
          firstAudioForTurnRef.current = null;
          console.log(
            "[Latency] speech_stopped at",
            t.toFixed(1),
            "ms since page load"
          );
        });

        // 2) Assistant audio chunks → first audio latency
        session.on("response.audio.delta", (event) => {
          const now = performance.now();
          if (!firstAudioForTurnRef.current) {
            firstAudioForTurnRef.current = now;
            const start = lastUserSpeechStopRef.current;
            if (start != null) {
              const audioLatency = now - start;
              console.log(
                "[Latency] first audio delta:",
                audioLatency.toFixed(1),
                "ms after speech_stopped"
              );
            } else {
              console.log(
                "[Latency] first audio delta, but no speech_stopped timestamp"
              );
            }
          }
        });

        // 3) Response finished → total latency + rough tokens (if present)
        session.on("response.completed", (event) => {
          const now = performance.now();
          const start = lastUserSpeechStopRef.current;

          let totalLatency = null;
          if (start != null) {
            totalLatency = now - start;
            console.log(
              "[Latency] response.completed:",
              totalLatency.toFixed(1),
              "ms after speech_stopped"
            );
          } else {
            console.log(
              "[Latency] response.completed, but no speech_stopped timestamp"
            );
          }

          // try to extract usage (depends on SDK)
          const usage =
            (event.response && event.response.usage) || event.usage || null;
          const inputTokens =
            usage &&
            (usage.input_tokens ??
              usage.prompt_tokens ??
              null);
          const outputTokens =
            usage &&
            (usage.output_tokens ??
              usage.completion_tokens ??
              null);

          setTurnMetrics((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${prev.length}`,
              totalLatencyMs: totalLatency,
              audioLatencyMs:
                start != null && firstAudioForTurnRef.current != null
                  ? firstAudioForTurnRef.current - start
                  : null,
              inputTokens,
              outputTokens,
            },
          ]);

          console.log("[Usage]", {
            inputTokens,
            outputTokens,
          });

          // reset for next turn
          lastUserSpeechStopRef.current = null;
          firstAudioForTurnRef.current = null;
        });

        // ------------- TRANSCRIPT EVENTS -------------

        // A. conversation.item.completed → often contains user/assistant text
        session.on("conversation.item.completed", (e) => {
          const item = e.item;
          if (!item) return;
          console.log("[conversation.item.completed]", item);

          if (item.type !== "message") return;

          const role =
            item.role === "assistant"
              ? "assistant"
              : item.role === "user"
              ? "caller"
              : null;

          if (!role) return;

          const contentArr = item.content || [];
          const text = contentArr
            .map((c) => {
              if (typeof c === "string") return c;
              if (c?.text?.value) return c.text.value;
              if (c?.text) return c.text;
              return "";
            })
            .join(" ")
            .trim();

          if (!text) return;

          pushMessage(role === "caller" ? "caller" : "assistant", text);
        });

        // B. conversation.updated → if your SDK uses snapshots instead
        session.on("conversation.updated", (e) => {
          console.log("[conversation.updated]", e);
          // We keep this only for debugging; if needed we can diff snapshots later.
        });

        // 3. connect with ephemeral client secret
        await session.connect({ apiKey: data.key });
        console.log("[Realtime] connect() called with ek_ key");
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

  // -------------------- UI --------------------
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
            WebRTC + OpenAI Realtime — with latency logs.
          </p>
        </header>

        {/* status */}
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
              ? "Connected"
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

        {/* transcript */}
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

        {/* latency summary */}
        <section
          style={{
            marginTop: 16,
            borderRadius: 18,
            border: "1px solid #e5e7eb",
            backgroundColor: "#ffffff",
            padding: 12,
          }}
        >
          <h3
            style={{
              marginTop: 0,
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Turn latency
          </h3>

          {turnMetrics.length === 0 ? (
            <p style={{ margin: 0, color: "#9ca3af", fontSize: 12 }}>
              Speak with the assistant to see timing per turn (also check the
              browser console).
            </p>
          ) : (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 12,
              }}
            >
              <thead>
                <tr>
                  <th style={{ textAlign: "right", padding: 4 }}>
                    Audio latency (ms)
                  </th>
                  <th style={{ textAlign: "right", padding: 4 }}>
                    Total latency (ms)
                  </th>
                  <th style={{ textAlign: "right", padding: 4 }}>
                    In tokens
                  </th>
                  <th style={{ textAlign: "right", padding: 4 }}>
                    Out tokens
                  </th>
                </tr>
              </thead>
              <tbody>
                {turnMetrics.map((t) => (
                  <tr key={t.id}>
                    <td style={{ padding: 4, textAlign: "right" }}>
                      {t.audioLatencyMs != null
                        ? t.audioLatencyMs.toFixed(0)
                        : "-"}
                    </td>
                    <td style={{ padding: 4, textAlign: "right" }}>
                      {t.totalLatencyMs != null
                        ? t.totalLatencyMs.toFixed(0)
                        : "-"}
                    </td>
                    <td style={{ padding: 4, textAlign: "right" }}>
                      {t.inputTokens ?? "-"}
                    </td>
                    <td style={{ padding: 4, textAlign: "right" }}>
                      {t.outputTokens ?? "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
