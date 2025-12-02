// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import OpenAI from "openai";
// import fetch from "node-fetch";


// dotenv.config();

// console.log(
//   "[BOOT] OPENAI_API_KEY length:",
//   (process.env.OPEN_API_KEY || "").length
// );
// console.log(
//   "[BOOT] OPENAI_API_KEY preview:",
//   (process.env.OPEN_API_KEY || "").slice(0, 32)
// );


// const app = express();
// const port = process.env.PORT || 5050;

// app.use(cors());
// app.use(express.json());

// if (!process.env.OPEN_API_KEY) {
//   console.warn("⚠️ OPENAI_API_KEY is not set in environment. Please configure backend/.env");
// }

// const client = new OpenAI({
//   apiKey: process.env.OPEN_API_KEY,
// });

// app.get("/api/health", (req, res) => {
//   res.json({ ok: true, service: "dental-voice-backend", status: "running" });
// });
// // Endpoint to create an ephemeral Realtime client secret for the browser
// app.get("/api/realtime-key", async (req, res) => {
//   try {
//     const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
//       method: "POST",
//       headers: {
//         "Authorization": `Bearer ${process.env.OPEN_API_KEY}`,
//         "Content-Type": "application/json",
//       },
//       // body: JSON.stringify({
//       //   expires_after: { seconds: 3600, anchor: "created_at" },
//       //   session: {
//       //     type: "realtime",
//       //     model: "gpt-realtime",
//       //     // You *can* also push instructions here, but we keep them in the frontend agent:
//       //     // instructions: "You are a dental assistant...",
//       //     voice: "alloy",
//       //   },
//       // }),
//     });
//       body: JSON.stringify({
//         expires_after: { seconds: 3600, anchor: "created_at" },
//         session: {
//           type: "realtime",
//           model: "gpt-realtime",
//     // no voice here; we set it in the frontend RealtimeSession config
//   },
// }),

     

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
//     // The ephemeral client secret is in data.value → starts with "ek_..."
//     if (!data.value) {
//       console.error("Unexpected client_secrets response:", data);
//       return res.status(500).json({
//         error: "OpenAI did not return a client secret",
//         body: data,
//       });
//     }

//     res.json({ key: data.value });
//   } catch (err) {
//     console.error("Error creating realtime client secret:", err);
//     res.status(500).json({
//       error: "Failed to create realtime client secret",
//       details: err?.message || String(err),
//     });
//   }
// });

// // Endpoint to create an ephemeral Realtime client secret for the browser
// // app.get("/api/realtime-key", async (req, res) => {
// //   try {
// //     const session = await client.realtime.client_secrets.create({
// //       expires_after: { seconds: 3600, anchor: "created_at" },
// //       session: {
// //         type: "realtime",
// //         model: "gpt-realtime",
// //         // You can also move these instructions into the session config if you want
// //         // but here we keep the behavior mostly in the frontend agent prompt.
// //       },
// //     });

// //     res.json({ key: session.value });
// //   } catch (err) {
// //     console.error("Error creating realtime client secret:", err);
// //     res.status(500).json({
// //       error: "Failed to create realtime client secret",
// //       details: err?.message || String(err),
// //     });
// //   }
// // });

// app.listen(port, () => {
//   console.log(`✅ Dental voice backend listening on http://localhost:${port}`);
// });
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import fetch from "node-fetch";

dotenv.config();

// ✅ Use the correct env var name: OPENAI_API_KEY
console.log(
  "[BOOT] OPENAI_API_KEY length:",
  (process.env.OPEN_API_KEY || "").length
);
console.log(
  "[BOOT] OPENAI_API_KEY preview:",
  (process.env.OPEN_API_KEY || "").slice(0, 32)
);

const app = express();
const port = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());

if (!process.env.OPEN_API_KEY) {
  console.warn("⚠️ OPENAI_API_KEY is not set in environment. Please configure backend/.env");
}

// You don't actually need the client for client_secrets, but it's fine to keep
const client = new OpenAI({
  apiKey: process.env.OPEN_API_KEY,
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "dental-voice-backend", status: "running" });
});

// ✅ Endpoint to create an ephemeral Realtime client secret for the browser
app.get("/api/realtime-key", async (req, res) => {
  try {
    const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPEN_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        expires_after: { seconds: 3600, anchor: "created_at" },
        session: {
          type: "realtime",
          model: "gpt-realtime",
          // ❌ no voice here; we configure voice on the frontend in RealtimeSession
        },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("OpenAI client_secrets error:", response.status, errorBody);
      return res.status(500).json({
        error: "OpenAI client_secrets request failed",
        status: response.status,
        body: errorBody,
      });
    }

    const data = await response.json();
    // The ephemeral client secret is in data.value → starts with "ek_..."
    if (!data.value) {
      console.error("Unexpected client_secrets response:", data);
      return res.status(500).json({
        error: "OpenAI did not return a client secret",
        body: data,
      });
    }

    res.json({ key: data.value });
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
