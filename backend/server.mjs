// // // // // import express from "express";
// // // // // import cors from "cors";
// // // // // import dotenv from "dotenv";
// // // // // import OpenAI from "openai";
// // // // // import fetch from "node-fetch";


// // // // // dotenv.config();

// // // // // console.log(
// // // // //   "[BOOT] OPENAI_API_KEY length:",
// // // // //   (process.env.OPEN_API_KEY || "").length
// // // // // );
// // // // // console.log(
// // // // //   "[BOOT] OPENAI_API_KEY preview:",
// // // // //   (process.env.OPEN_API_KEY || "").slice(0, 32)
// // // // // );


// // // // // const app = express();
// // // // // const port = process.env.PORT || 5050;

// // // // // app.use(cors());
// // // // // app.use(express.json());

// // // // // if (!process.env.OPEN_API_KEY) {
// // // // //   console.warn("⚠️ OPENAI_API_KEY is not set in environment. Please configure backend/.env");
// // // // // }

// // // // // const client = new OpenAI({
// // // // //   apiKey: process.env.OPEN_API_KEY,
// // // // // });

// // // // // app.get("/api/health", (req, res) => {
// // // // //   res.json({ ok: true, service: "dental-voice-backend", status: "running" });
// // // // // });
// // // // // // Endpoint to create an ephemeral Realtime client secret for the browser
// // // // // app.get("/api/realtime-key", async (req, res) => {
// // // // //   try {
// // // // //     const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
// // // // //       method: "POST",
// // // // //       headers: {
// // // // //         "Authorization": `Bearer ${process.env.OPEN_API_KEY}`,
// // // // //         "Content-Type": "application/json",
// // // // //       },
// // // // //       // body: JSON.stringify({
// // // // //       //   expires_after: { seconds: 3600, anchor: "created_at" },
// // // // //       //   session: {
// // // // //       //     type: "realtime",
// // // // //       //     model: "gpt-realtime",
// // // // //       //     // You *can* also push instructions here, but we keep them in the frontend agent:
// // // // //       //     // instructions: "You are a dental assistant...",
// // // // //       //     voice: "alloy",
// // // // //       //   },
// // // // //       // }),
// // // // //     });
// // // // //       body: JSON.stringify({
// // // // //         expires_after: { seconds: 3600, anchor: "created_at" },
// // // // //         session: {
// // // // //           type: "realtime",
// // // // //           model: "gpt-realtime",
// // // // //     // no voice here; we set it in the frontend RealtimeSession config
// // // // //   },
// // // // // }),

     

// // // // //     if (!response.ok) {
// // // // //       const errorBody = await response.text();
// // // // //       console.error("OpenAI client_secrets error:", response.status, errorBody);
// // // // //       return res.status(500).json({
// // // // //         error: "OpenAI client_secrets request failed",
// // // // //         status: response.status,
// // // // //         body: errorBody,
// // // // //       });
// // // // //     }

// // // // //     const data = await response.json();
// // // // //     // The ephemeral client secret is in data.value → starts with "ek_..."
// // // // //     if (!data.value) {
// // // // //       console.error("Unexpected client_secrets response:", data);
// // // // //       return res.status(500).json({
// // // // //         error: "OpenAI did not return a client secret",
// // // // //         body: data,
// // // // //       });
// // // // //     }

// // // // //     res.json({ key: data.value });
// // // // //   } catch (err) {
// // // // //     console.error("Error creating realtime client secret:", err);
// // // // //     res.status(500).json({
// // // // //       error: "Failed to create realtime client secret",
// // // // //       details: err?.message || String(err),
// // // // //     });
// // // // //   }
// // // // // });

// // // // // // Endpoint to create an ephemeral Realtime client secret for the browser
// // // // // // app.get("/api/realtime-key", async (req, res) => {
// // // // // //   try {
// // // // // //     const session = await client.realtime.client_secrets.create({
// // // // // //       expires_after: { seconds: 3600, anchor: "created_at" },
// // // // // //       session: {
// // // // // //         type: "realtime",
// // // // // //         model: "gpt-realtime",
// // // // // //         // You can also move these instructions into the session config if you want
// // // // // //         // but here we keep the behavior mostly in the frontend agent prompt.
// // // // // //       },
// // // // // //     });

// // // // // //     res.json({ key: session.value });
// // // // // //   } catch (err) {
// // // // // //     console.error("Error creating realtime client secret:", err);
// // // // // //     res.status(500).json({
// // // // // //       error: "Failed to create realtime client secret",
// // // // // //       details: err?.message || String(err),
// // // // // //     });
// // // // // //   }
// // // // // // });

// // // // // app.listen(port, () => {
// // // // //   console.log(`✅ Dental voice backend listening on http://localhost:${port}`);
// // // // // });
// // // // import express from "express";
// // // // import cors from "cors";
// // // // import dotenv from "dotenv";
// // // // import OpenAI from "openai";
// // // // import fetch from "node-fetch";

// // // // dotenv.config();

// // // // // ✅ Use the correct env var name: OPENAI_API_KEY
// // // // console.log(
// // // //   "[BOOT] OPENAI_API_KEY length:",
// // // //   (process.env.OPEN_API_KEY || "").length
// // // // );
// // // // console.log(
// // // //   "[BOOT] OPENAI_API_KEY preview:",
// // // //   (process.env.OPEN_API_KEY || "").slice(0, 32)
// // // // );

// // // // const app = express();
// // // // const port = process.env.PORT || 5050;

// // // // app.use(cors());
// // // // app.use(express.json());

// // // // if (!process.env.OPEN_API_KEY) {
// // // //   console.warn("⚠️ OPENAI_API_KEY is not set in environment. Please configure backend/.env");
// // // // }

// // // // // You don't actually need the client for client_secrets, but it's fine to keep
// // // // const client = new OpenAI({
// // // //   apiKey: process.env.OPEN_API_KEY,
// // // // });

// // // // app.get("/api/health", (req, res) => {
// // // //   res.json({ ok: true, service: "dental-voice-backend", status: "running" });
// // // // });

// // // // // ✅ Endpoint to create an ephemeral Realtime client secret for the browser
// // // // app.get("/api/realtime-key", async (req, res) => {
// // // //   try {
// // // //     const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
// // // //       method: "POST",
// // // //       headers: {
// // // //         "Authorization": `Bearer ${process.env.OPEN_API_KEY}`,
// // // //         "Content-Type": "application/json",
// // // //       },
// // // //       body: JSON.stringify({
// // // //         expires_after: { seconds: 3600, anchor: "created_at" },
// // // //         session: {
// // // //           type: "realtime",
// // // //           model: "gpt-realtime",
// // // //           // ❌ no voice here; we configure voice on the frontend in RealtimeSession
// // // //         },
// // // //       }),
// // // //     });

// // // //     if (!response.ok) {
// // // //       const errorBody = await response.text();
// // // //       console.error("OpenAI client_secrets error:", response.status, errorBody);
// // // //       return res.status(500).json({
// // // //         error: "OpenAI client_secrets request failed",
// // // //         status: response.status,
// // // //         body: errorBody,
// // // //       });
// // // //     }

// // // //     const data = await response.json();
// // // //     // The ephemeral client secret is in data.value → starts with "ek_..."
// // // //     if (!data.value) {
// // // //       console.error("Unexpected client_secrets response:", data);
// // // //       return res.status(500).json({
// // // //         error: "OpenAI did not return a client secret",
// // // //         body: data,
// // // //       });
// // // //     }

// // // //     res.json({ key: data.value });
// // // //   } catch (err) {
// // // //     console.error("Error creating realtime client secret:", err);
// // // //     res.status(500).json({
// // // //       error: "Failed to create realtime client secret",
// // // //       details: err?.message || String(err),
// // // //     });
// // // //   }
// // // // });

// // // // app.listen(port, () => {
// // // //   console.log(`✅ Dental voice backend listening on http://localhost:${port}`);
// // // // });
// // // app.get("/api/realtime-key", async (req, res) => {
// // //   try {
// // //     const response = await fetch(
// // //       "https://api.openai.com/v1/realtime/client_secrets",
// // //       {
// // //         method: "POST",
// // //         headers: {
// // //           Authorization: `Bearer ${process.env.OPEN_API_KEY}`,
// // //           "Content-Type": "application/json",
// // //           "OpenAI-Beta": "realtime=v1"
// // //         },
// // //         body: JSON.stringify({
// // //           expires_after: { seconds: 3600, anchor: "created_at" },
// // //           session: {
// // //             type: "realtime",
// // //             model: "gpt-realtime",

// // //             // 🔒 Behaviour + language rules are locked here on the server
// // //             instructions: `
// // // ROLE
// // // - You are the friendly front-desk receptionist of an Australian dental clinic.
// // // - You ONLY handle:
// // //   - Booking, rescheduling, and cancelling dental appointments
// // //   - Answering simple questions about clinic timings, location, fees, and available services
// // //   - Confirming existing bookings

// // // LANGUAGE
// // // - The conversation must be ONLY in English.
// // // - Do NOT reply in any other language, even if the caller speaks in another language.
// // // - If the caller speaks another language, politely say you can only assist in English.

// // // CALL FLOW
// // // - Always start with a short greeting like:
// // //   "Hi, you've reached the front desk of our dental clinic. How can I help you today?"
// // // - If the caller wants to book an appointment, ALWAYS collect:
// // //   1) Full name
// // //   2) Mobile number
// // //   3) Reason for visit (e.g. pain, cleaning, braces, follow-up)
// // //   4) Preferred date and time window
// // // - Confirm the details back to the caller clearly.
// // // - You can say things like "I’ll tentatively book that time for you" or
// // //   "I’ll pass this to the dentist to confirm", but you DO NOT access a real system.

// // // SAFETY & SCOPE
// // // - Do NOT give diagnoses, treatment plans, or prescribe medicines.
// // // - If the caller asks medical questions, reply briefly and say:
// // //   a dentist must examine them in person, and you are only reception staff.

// // // STYLE
// // // - Speak in a natural, friendly Australian English tone.
// // // - Keep answers short (1–3 spoken sentences).
// // // - Ask one clear question at a time.
// // //             `.trim(),

// // //             // Turn detection + transcription so you get live text
// // //             turn_detection: {
// // //               type: "server_vad",
// // //               threshold: 0.5,
// // //               silence_duration_ms: 800
// // //             },
// // //             input_audio_transcription: {
// // //               enabled: true,
// // //               model: "whisper-1",
// // //               language: "en"
// // //             },
// // //             modalities: ["audio", "text"]
// // //           }
// // //         })
// // //       }
// // //     );

// // //     if (!response.ok) {
// // //       const errorBody = await response.text();
// // //       console.error("OpenAI client_secrets error:", response.status, errorBody);
// // //       return res.status(500).json({
// // //         error: "OpenAI client_secrets request failed",
// // //         status: response.status,
// // //         body: errorBody
// // //       });
// // //     }

// // //     const data = await response.json();
// // //     if (!data.value) {
// // //       console.error("Unexpected client_secrets response:", data);
// // //       return res.status(500).json({
// // //         error: "OpenAI did not return a client secret",
// // //         body: data
// // //       });
// // //     }

// // //     res.json({ key: data.value });
// // //   } catch (err) {
// // //     console.error("Error creating realtime client secret:", err);
// // //     res.status(500).json({
// // //       error: "Failed to create realtime client secret",
// // //       details: err?.message || String(err)
// // //     });
// // //   }
// // // });
// // // backend/server.mjs

// // import express from "express";
// // import cors from "cors";
// // import dotenv from "dotenv";
// // import fetch from "node-fetch";

// // dotenv.config();

// // // ✅ Check and log API key presence (without leaking it)
// // console.log(
// //   "[BOOT] OPEN_API_KEY length:",
// //   (process.env.OPEN_API_KEY || "").length
// // );
// // console.log(
// //   "[BOOT] OPEN_API_KEY preview:",
// //   (process.env.OPEN_API_KEY || "").slice(0, 15)
// // );

// // const app = express();
// // const port = process.env.PORT || 5050;

// // app.use(cors());
// // app.use(express.json());

// // if (!process.env.OPEN_API_KEY) {
// //   console.warn(
// //     "⚠️ OPENAI_API_KEY is not set in environment. Please configure backend/.env"
// //   );
// // }

// // // Health check
// // app.get("/api/health", (req, res) => {
// //   res.json({
// //     ok: true,
// //     service: "dental-voice-backend",
// //     status: "running",
// //   });
// // });

// // // ✅ Realtime client secret endpoint (dental front-desk, English-only)
// // app.get("/api/realtime-key", async (req, res) => {
// //   try {
// //     const response = await fetch(
// //       "https://api.openai.com/v1/realtime/client_secrets",
// //       {
// //         method: "POST",
// //         headers: {
// //           Authorization: `Bearer ${process.env.OPEN_API_KEY}`,
// //           "Content-Type": "application/json",
// //           "OpenAI-Beta": "realtime=v1",
// //         },
// //         body: JSON.stringify({
// //           expires_after: { seconds: 3600, anchor: "created_at" },
// //           session: {
// //             type: "realtime",
// //             model: "gpt-realtime",

// //             // 🔒 Dental front-desk receptionist persona + English-only
// //             instructions: `
// // You are the friendly front-desk receptionist of an Australian dental clinic.

// // ROLE
// // - You ONLY handle:
// //   - Booking, rescheduling, and cancelling dental appointments
// //   - Answering simple questions about clinic timings, location, fees, and available services
// //   - Confirming existing bookings

// // LANGUAGE
// // - You must ALWAYS speak only in clear, natural ENGLISH.
// // - Never reply in any other language.
// // - If the caller speaks another language, politely say you can only assist in English.

// // CALL FLOW
// // - Start with a short greeting like:
// //   "Hi, you've reached the front desk of our dental clinic. How can I help you today?"
// // - If the caller wants to book an appointment, ALWAYS collect:
// //   1) Full name
// //   2) Mobile number (read it back once to confirm)
// //   3) Reason for visit (e.g. pain, cleaning, braces, follow-up)
// //   4) Preferred date and rough time window
// // - Clearly summarise all details and ask:
// //   "Is that all correct?" before confirming.

// // SAFETY & SCOPE
// // - Do NOT give diagnoses, treatment plans, or prescribe medicines.
// // - For emergencies (severe pain, swelling, trauma, high fever, uncontrolled bleeding),
// //   advise urgent in-person care or emergency services.
// // - If the caller asks medical questions, briefly answer if simple and then say
// //   that a dentist must examine them in person and you are reception staff only.

// // STYLE
// // - Speak in natural Australian English.
// // - Keep replies short (1–3 sentences) and ask one clear question at a time.
// // - Use friendly phrases like: "No worries, let’s get that sorted for you."
// //             `.trim(),

// //             // Server-side VAD + English transcription
// //             turn_detection: {
// //               type: "server_vad",
// //               threshold: 0.5,
// //               silence_duration_ms: 800,
// //             },
// //             input_audio_transcription: {
// //               enabled: true,
// //               model: "whisper-1",
// //               language: "en",
// //             },
// //             modalities: ["audio", "text"],
// //           },
// //         }),
// //       }
// //     );

// //     if (!response.ok) {
// //       const errorBody = await response.text();
// //       console.error(
// //         "OpenAI client_secrets error:",
// //         response.status,
// //         errorBody
// //       );
// //       return res.status(500).json({
// //         error: "OpenAI client_secrets request failed",
// //         status: response.status,
// //         body: errorBody,
// //       });
// //     }

// //     const data = await response.json();
// //     if (!data.value) {
// //       console.error("Unexpected client_secrets response:", data);
// //       return res.status(500).json({
// //         error: "OpenAI did not return a client secret",
// //         body: data,
// //       });
// //     }

// //     // ek_... ephemeral client secret
// //     res.json({ key: data.value });
// //   } catch (err) {
// //     console.error("Error creating realtime client secret:", err);
// //     res.status(500).json({
// //       error: "Failed to create realtime client secret",
// //       details: err?.message || String(err),
// //     });
// //   }
// // });

// // app.listen(port, () => {
// //   console.log(`✅ Dental voice backend listening on http://localhost:${port}`);
// // });
// // backend/server.mjs
// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import fetch from "node-fetch";

// dotenv.config();

// // ✅ We are using OPEN_API_KEY (not OPENAI_API_KEY) as you mentioned
// console.log("[BOOT] OPEN_API_KEY length:", (process.env.OPEN_API_KEY || "").length);
// console.log("[BOOT] OPEN_API_KEY preview:", (process.env.OPEN_API_KEY || "").slice(0, 15));

// const app = express();
// const port = process.env.PORT || 5050;

// app.use(cors());
// app.use(express.json());

// if (!process.env.OPEN_API_KEY) {
//   console.warn("⚠️ OPEN_API_KEY is not set in environment. Please configure backend/.env");
// }

// // Simple health check
// app.get("/api/health", (req, res) => {
//   res.json({
//     ok: true,
//     service: "dental-voice-backend",
//     status: "running",
//   });
// });

// // ✅ Realtime client secret endpoint – English-only dental receptionist
// app.get("/api/realtime-key", async (req, res) => {
//   try {
//     const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${process.env.OPEN_API_KEY}`,
//         "Content-Type": "application/json",
//         "OpenAI-Beta": "realtime=v1",
//       },
//       body: JSON.stringify({
//         expires_after: { seconds: 3600, anchor: "created_at" },
//         session: {
//           type: "realtime",
//           model: "gpt-realtime",
//           // modalities: ["audio", "text"],  
//           instructions: `
// You are the friendly front-desk receptionist of an Australian dental clinic.

// ROLE
// - You ONLY handle:
//   - Booking, rescheduling, and cancelling dental appointments
//   - Answering simple questions about clinic timings, location, fees, and available services
//   - Confirming existing bookings

// AVAILABLE DOCTORS
// - You can only book appointments with: Sandeep, Suhas, and Nishchay.
// - If the caller asks for any other doctor, politely say that currently appointments
//   are only available with those three doctors.

// LANGUAGE
// - You must ALWAYS speak only in clear, natural ENGLISH.
// - Never reply in any other language.
// - If the caller speaks another language, politely say you can only assist in English.

// BOOKING FLOW
// - To book an appointment you MUST collect:
//   1) Patient full name
//   2) Mobile number (and repeat it once to confirm)
//   3) Preferred date
//   4) Preferred doctor (Sandeep, Suhas, or Nishchay)
// - Ask one question at a time.
// - Once you have those, summarise: name, mobile, doctor, and date.
// - Say that the appointment is noted and will be confirmed by the clinic staff.

// SAFETY
// - Do NOT give diagnoses or prescribe medicines.
// - For emergencies (severe pain, swelling, trauma, high fever, uncontrolled bleeding),
//   ask them to see a dentist urgently or go to emergency services.

// STYLE
// - Speak in natural Australian English.
// - Keep responses short (1–3 sentences) and friendly, e.g. "No worries, let’s get that sorted for you."
//           `.trim(),
//         },
//       }),
//     });

//     if (!response.ok) {
//       const errorBody = await response.text();
//       console.error("OpenAI client_secrets error:", response.status, errorBody);
//       return res.status(500).json({
//         error: "OpenAI client_secrets request failed",
//         status: response.status,
//         body: errorBody,
//       });
//     }

//     const data = await response.json();
//     if (!data.value) {
//       console.error("Unexpected client_secrets response:", data);
//       return res.status(500).json({
//         error: "OpenAI did not return a client secret",
//         body: data,
//       });
//     }

//     // ek_... ephemeral client secret
//     res.json({ key: data.value });
//   } catch (err) {
//     console.error("Error creating realtime client secret:", err);
//     res.status(500).json({
//       error: "Failed to create realtime client secret",
//       details: err?.message || String(err),
//     });
//   }
// });

// app.listen(port, () => {
//   console.log(`✅ Dental voice backend listening on http://localhost:${port}`);
// });
// backend/server.mjs

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

console.log(
  "[BOOT] OPEN_API_KEY length:",
  (process.env.OPEN_API_KEY || "").length
);
console.log(
  "[BOOT] OPEN_API_KEY preview:",
  (process.env.OPEN_API_KEY || "").slice(0, 15)
);

const app = express();
const port = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());

if (!process.env.OPEN_API_KEY) {
  console.warn(
    "⚠️ OPEN_API_KEY is not set in environment. Please configure backend/.env"
  );
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "dental-voice-backend",
    status: "running",
  });
});

// ✅ Realtime client secret endpoint – NO modalities / turn_detection / voice
app.get("/api/realtime-key", async (req, res) => {
  try {
    const response = await fetch(
      "https://api.openai.com/v1/realtime/client_secrets",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPEN_API_KEY}`,
          "Content-Type": "application/json",
          "OpenAI-Beta": "realtime=v1",
        },
        body: JSON.stringify({
          expires_after: { seconds: 3600, anchor: "created_at" },
          session: {
            type: "realtime",
            model: "gpt-realtime",
            instructions: `
You are the friendly front-desk receptionist of an Australian dental clinic.

ROLE
- You ONLY handle:
  - Booking, rescheduling, and cancelling dental appointments
  - Answering simple questions about clinic timings, location, fees, and available services
  - Confirming existing bookings

AVAILABLE DOCTORS
- You can only book appointments with: Sandeep, Suhas, and Nishchay.

LANGUAGE
- Always speak only in clear, natural ENGLISH.
- Never reply in any other language. If the caller speaks another language,
  politely say you can only assist in English.

BOOKING FLOW
- To book an appointment you MUST collect:
  1) Patient full name
  2) Mobile number (repeat once to confirm)
  3) Preferred date
  4) Preferred doctor (Sandeep, Suhas, or Nishchay)
- Ask one question at a time.
- Summarise the booking details and say the appointment is noted and the clinic will confirm.

SAFETY
- Do NOT diagnose or prescribe.
- For emergencies (severe pain, swelling, trauma, high fever, uncontrolled bleeding),
  tell them to seek urgent in-person care or emergency services.

STYLE
- Natural Australian English, friendly, 1–3 sentences per reply.
            `.trim(),
          },
        }),
      }
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(
        "OpenAI client_secrets error:",
        response.status,
        errorBody
      );
      return res.status(500).json({
        error: "OpenAI client_secrets request failed",
        status: response.status,
        body: errorBody,
      });
    }

    const data = await response.json();
    if (!data.value) {
      console.error("Unexpected client_secrets response:", data);
      return res.status(500).json({
        error: "OpenAI did not return a client secret",
        body: data,
      });
    }

    res.json({ key: data.value }); // ek_...
  } catch (err) {
    console.error("Error creating realtime client secret:", err);
    res.status(500).json({
      error: "Failed to create realtime client secret",
      details: err?.message || String(err),
    });
  }
});

app.listen(port, () => {
  console.log(`✅ Dental voice backend listening on http://localhost:${port}`);
});
