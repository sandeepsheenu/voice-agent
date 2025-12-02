# Dental Voice Assistant – WebRTC + OpenAI Realtime (Push‑to‑Talk)

This is a minimal end‑to‑end example of a **dental doctor voice assistant** built with:

- **Backend:** Node.js + Express
- **Frontend:** React + Vite
- **Voice Engine:** OpenAI Realtime API (`gpt-realtime`) using the **OpenAI Agents SDK** with WebRTC
- **Mode:** Speech‑to‑speech voice agent with a **push‑to‑talk** button

The agent is configured to behave like a **clinical assistant for dentists** – it helps triage dental complaints, asks follow‑up questions, and suggests possible directions, but never replaces real diagnosis.

> ⚠️ This project is **for demos only**. It is **not a medical device** and must not be used as a substitute for professional clinical judgement.

---

## 1. Folder structure

```text
dental-dentist-voice-agent/
├─ backend/
│  ├─ package.json
│  ├─ server.mjs
│  └─ .env.example
└─ frontend/
   ├─ package.json
   ├─ vite.config.js
   ├─ index.html
   └─ src/
      ├─ main.jsx
      ├─ App.jsx
      ├─ styles.css
      └─ components/
         └─ DentalVoiceAgent.jsx
```

---

## 2. Prerequisites

- Node.js **18+**
- A valid **OpenAI API key** with access to the Realtime API
- npm or yarn

---

## 3. Backend – setup & run

1. Go to the backend folder:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy the environment file and add your key:

   ```bash
   cp .env.example .env
   # edit .env and put your real OPENAI_API_KEY
   ```

4. Start the backend:

   ```bash
   npm run dev
   ```

   By default it listens on **http://localhost:5050** and exposes:

   - `GET /api/health`
   - `GET /api/realtime-key` → returns a short‑lived client key for WebRTC Realtime.

---

## 4. Frontend – setup & run

1. Open a new terminal and go to the frontend folder:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. (Optional) create a `.env` file if your backend is not on `http://localhost:5050`:

   ```bash
   echo "VITE_BACKEND_URL=http://localhost:5050" > .env
   ```

4. Start the React dev server:

   ```bash
   npm run dev
   ```

   Vite will show you a URL like `http://localhost:5173`. Open it in the browser.

---

## 5. How the push‑to‑talk flow works

1. When the React app mounts, it calls **`/api/realtime-key`** on the backend.
2. The backend uses the **OpenAI Node SDK** to call:
   - `client.realtime.client_secrets.create({ session: { type: "realtime", model: "gpt-realtime" } })`
3. The frontend uses that ephemeral key to connect a **RealtimeSession**:
   - `new RealtimeAgent({ ...dental instructions... })`
   - `new RealtimeSession(agent, { model: "gpt-realtime", audioElement, config: { ... } })`
   - `session.connect({ apiKey: ek_... })`
4. When you click the **Push‑to‑Talk** button:
   - On first click → asks for mic permission and streams audio via `addInputAudioStream(micStream)`.
   - On second click → stops all tracks on the mic stream so no more audio is sent.
5. The Realtime model:
   - Listens to your speech
   - Transcribes it
   - Responds with an **audio reply + text transcript**.

The React UI shows both sides of the conversation as bubbles and plays the voice reply through an `<audio>` element connected to the session.

---

## 6. Customizing the dental behavior

Open `frontend/src/components/DentalVoiceAgent.jsx` and edit the `instructions` block:

```js
const agent = new RealtimeAgent({
  name: "DentalAssistant",
  instructions: `
    You are a friendly, clinically-aware dental voice assistant that talks to *dentists*.
    ...
  `,
});
```

You can:

- Change tone (more formal, more casual, etc.)
- Narrow scope (only pediatric cases, only endodontics, etc.)
- Add checklists (always ask about allergies, systemic conditions, etc.)

For higher‑stakes flows, consider adding **tools** and guardrails as described in the OpenAI Realtime & Agents docs.

---

## 7. Production notes

- Never expose a long‑lived `OPENAI_API_KEY` to the browser.
- Always generate **ephemeral client secrets** on the backend (as done here).
- Add HTTPS, auth and rate‑limits before using this with real patients/doctors.
- Consider logging and redaction policies if you store transcripts.

---

Happy building! 🦷🦴
