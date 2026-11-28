
<div align="center">

# ⚡ CodeSinc

### Code Together. Execute Instantly. Build Smarter with AI.

A real-time collaborative coding workspace with live code synchronization, multi-language execution, and an integrated Google Gemini-powered AI coding assistant.

<br/>


<br/><br/>

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-Backend-000000?style=flat-square&logo=express&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-010101?style=flat-square&logo=socket.io&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini_AI-4285F4?style=flat-square&logo=googlegemini&logoColor=white)

<br/>

**One Workspace. Multiple Developers. Smarter Coding.**

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Highlights](#-key-highlights)
- [Features](#-features)
- [Application Preview](#-application-preview)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [How It Works](#-how-it-works)
- [AI Assistant Architecture](#-ai-assistant-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Configuration](#-environment-configuration)
- [Available Scripts](#-available-scripts)
- [Engineering Considerations](#-engineering-considerations)
- [Future Improvements](#-future-improvements)
- [What I Learned](#-what-i-learned)
- [Author](#-author)

---

## 🚀 Overview

**CodeSinc** is a browser-based collaborative code editor designed to make pair programming, technical discussions, and remote coding sessions seamless. It provides developers with a shared coding environment where multiple users can work together in real time without manually exchanging code files.

Built with React, Node.js, Express, Socket.IO, and Monaco Editor, CodeSinc combines collaborative editing and code execution into a single workspace. The platform also integrates a **Google Gemini-powered AI Coding Assistant**, bringing AI-assisted development directly into the coding environment.Whether developers want to collaborate, execute programs, understand code, or get coding assistance, CodeSinc provides an integrated development experience.

---

## ✨ Key Highlights

<table>
<tr>
<td width="50%">

### 👥 Real-Time Collaboration

Collaborate with multiple developers in a shared coding room using Socket.IO.

</td>
<td width="50%">

### 💻 Advanced Code Editor

Write code using Monaco Editor with a familiar VS Code-like editing experience.

</td>
</tr>
<tr>
<td width="50%">

### ▶️ Instant Code Execution

Execute supported programming languages through Judge0 integration.

</td>
<td width="50%">

### 🤖 AI Coding Assistant

Get coding explanations, debugging suggestions, and AI-generated code using Google Gemini.

</td>
</tr>
<tr>
<td width="50%">

### 🔄 Live Synchronization

Keep connected collaborators updated with real-time editor events.

</td>
<td width="50%">

### 🧩 Integrated Workspace

Access collaboration, editing, execution, and AI assistance in one application.

</td>
</tr>
</table>

---

## 🎯 Features

### 1. 👥 Real-Time Collaboration

- **Room-Based Sessions:** Create or join a coding room using a unique room ID.
- **Live Code Synchronization:** Share editor changes with other participants through Socket.IO.
- **Collaborative Cursor Activity:** View collaborator cursor activity in the shared editor.
- **User Presence:** See users connected to the coding session.
- **Shared Workspace:** Collaborate without manually exchanging code files.

### 2. 💻 Code Editor & Execution

- **Monaco Editor:** VS Code-powered browser-based code editing experience.
- **Language Selection:** Switch between supported programming languages.
- **Syntax-Aware Editing:** Work with language-specific editor support.
- **Integrated Output Panel:** Inspect program output and execution feedback.
- **Judge0 Integration:** Submit source code for execution through the backend.

### 3. 🤖 AI Coding Assistant

CodeSinc integrates Google Gemini to provide AI-powered coding assistance directly inside the editor.

**AI capabilities include:**

- **Coding Assistance:** Ask programming-related questions and receive AI-generated responses.
- **Code Explanation:** Understand code logic and implementation.
- **Debugging Support:** Get suggestions for identifying and resolving coding errors.
- **Quick Actions:** Access predefined assistance actions from the AI interface.
- **Formatted Code Blocks:** Display generated code in structured, readable blocks.
- **Dedicated AI Chat Panel:** Interact with the assistant without leaving the editor.
- **Backend-Mediated Requests:** Handle Gemini requests through the backend to protect API credentials.

> AI-generated code and suggestions should always be reviewed and tested before use.

---

## 🖼️ Application Preview

Add screenshots of your actual application to the repository.

Recommended directory:

```text
docs/
└── screenshots/
    ├── editor.png
    ├── ai-assistant.png
    ├── output-panel.png
    └── collaboration.png
```

After adding the screenshots, use the following section:

<!--
<div align="center">

### Collaborative Code Editor

<img src="docs/screenshots/editor.png" width="90%" alt="CodeSinc Editor"/>

### AI Coding Assistant

<img src="docs/screenshots/ai-assistant.png" width="90%" alt="AI Assistant"/>

### Code Execution

<img src="docs/screenshots/output-panel.png" width="90%" alt="Code Execution"/>

### Real-Time Collaboration

<img src="docs/screenshots/collaboration.png" width="90%" alt="Collaboration"/>

</div>
-->

---

## 🧰 Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, JavaScript |
| Frontend Tooling | Vite 8 |
| Code Editor | Monaco Editor |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Real-Time Communication | Socket.IO |
| HTTP Communication | Axios |
| Routing | React Router |
| Code Execution | Judge0 API |
| AI Integration | Google Gemini API |

---

## 🏗️ System Architecture

CodeSinc follows a client-server architecture where the frontend communicates with the backend through HTTP APIs and real-time Socket.IO connections.

<div align="center">

```mermaid
flowchart TB

    U["Developers / Browsers"]

    subgraph FRONTEND["Frontend - React + Vite"]
        FE["React Application"]
        ED["Monaco Editor"]
        AIUI["AI Assistant UI"]
        OUT["Output Panel"]
    end

    subgraph BACKEND["Backend - Node.js + Express"]
        API["Express API"]
        RT["Socket.IO Server"]
        AIR["AI Routes"]
        AIC["AI Controller"]
        AIS["Gemini Service"]
    end

    J0["Judge0 API"]
    GM["Google Gemini API"]

    U --> FE

    FE --> ED
    FE --> AIUI
    FE --> OUT

    ED <-->|"Real-time events"| RT

    FE -->|"HTTP Requests"| API

    API -->|"Code Execution"| J0

    API --> AIR
    AIR --> AIC
    AIC --> AIS

    AIS <-->|"AI Requests / Responses"| GM

    J0 -->|"Execution Results"| API
    API --> FE
    AIS --> AIUI
```

</div>

### Main Communication Flows

| Flow | Communication | Responsibility |
|---|---|---|
| Collaboration | React ↔ Socket.IO ↔ Node.js | Room events, shared code updates, cursor and presence events |
| Code Execution | React → Express → Judge0 | Submit source code and return execution results |
| AI Assistance | React → Express → Gemini Service → Gemini API | Process AI requests and return assistant responses |

---

## ⚙️ How CodeSinc Works

### 1. Create or Join a Room

A user creates a coding room or joins an existing room using its unique room ID.

### 2. Establish Real-Time Communication

The frontend connects to the Node.js backend through Socket.IO and joins the relevant room.

### 3. Collaborate in the Editor

Editor updates and collaboration events are communicated through Socket.IO so connected participants can follow changes in the shared session.

### 4. Execute Code

The user selects a programming language and runs the program.

The application sends the source code to the backend, which communicates with Judge0 and returns the execution result to the output panel.

### 5. Get AI Coding Assistance

The user opens the AI assistant and submits a programming question or selects an available quick action.

The frontend sends the request to the backend AI endpoints. The AI controller delegates the Gemini interaction to the dedicated service, and the response is rendered in the chat interface.

---

## 🤖 AI Assistant Architecture

The AI assistant follows a modular architecture that separates the frontend interface, API communication, request handling, and Gemini integration.

<div align="center">

```mermaid
flowchart TD

    A["AI Assistant Panel"]
    B["AI Chat Input / Quick Actions"]
    C["aiService.js"]
    D["AI API Routes"]
    E["aiController.js"]
    F["geminiService.js"]
    G["Google Gemini API"]
    H["Structured Response"]
    I["AI Chat Message / Code Block"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F <-->|"Prompt / Response"| G
    G --> H
    H --> I
```

</div>

### AI Backend Components

| Component | Responsibility |
|---|---|
| `AIAssistantPanel.jsx` | Main AI assistant interface |
| `AIChatInput.jsx` | Handles user prompts |
| `AIChatMessage.jsx` | Displays AI conversation messages |
| `AICodeBlock.jsx` | Displays formatted code responses |
| `AIQuickActions.jsx` | Provides predefined AI actions |
| `aiService.js` | Handles frontend AI API communication |
| `aiRoutes.js` | Defines AI API endpoints |
| `aiController.js` | Handles incoming AI requests |
| `geminiService.js` | Communicates with Google Gemini |

This separation makes the AI integration easier to maintain and extend.

---

## 📁 Project Structure

```text
CodeSinc/
│
├── client/
│   ├── scripts/
│   │   └── patch-monaco-dompurify.mjs
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── ai/
│   │   │   │   ├── AIAssistantPanel.jsx
│   │   │   │   ├── AIChatInput.jsx
│   │   │   │   ├── AIChatMessage.jsx
│   │   │   │   ├── AICodeBlock.jsx
│   │   │   │   ├── AIQuickActions.jsx
│   │   │   │   └── AIAssistant.css
│   │   │   │
│   │   │   ├── OutputPanel.jsx
│   │   │   └── UsersList.jsx
│   │   │
│   │   ├── context/
│   │   │   └── SocketContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   └── EditorPage.jsx
│   │   │
│   │   ├── services/
│   │   │   └── aiService.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   └── package.json
│
├── server/
│   ├── controllers/
│   │   └── aiController.js
│   │
│   ├── routes/
│   │   └── aiRoutes.js
│   │
│   ├── services/
│   │   └── geminiService.js
│   │
│   ├── index.js
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run CodeSinc locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [Git](https://git-scm.com/)
- A configured Judge0 API endpoint and credentials, if required.
- A Google Gemini API key for AI assistance.

### 1. Clone the Repository

```bash
git clone https://github.com/iambadal/CodeSinc.git

cd CodeSinc
```

### 2. Configure the Backend

```bash
cd server

npm install
```

Create your environment file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the required backend environment variables in `server/.env`.

Use the exact variable names specified in `.env.example` and the backend implementation.

### 3. Start the Backend

```bash
npm run dev
```

### 4. Configure the Frontend

Open another terminal from the project root:

```bash
cd client

npm install
```

Create a `client/.env` file:

```env
VITE_SERVER_URL=http://localhost:5001
```

Use the actual backend port configured in your server environment.

### 5. Start the Frontend

```bash
npm run dev
```

### 6. Open CodeSinc

Visit:

```text
http://localhost:5173
```

You can now create a room, invite collaborators, write and execute code, and try the AI assistant.

---

## 🔐 Environment Configuration

| Variable / Configuration | Location | Purpose |
|---|---|---|
| `PORT` | `server/.env` | Backend listening port |
| `VITE_SERVER_URL` | `client/.env` | Backend base URL used by the frontend |
| Gemini API configuration | `server/.env` | Credentials and configuration for Gemini integration |
| Judge0 configuration | `server/.env` | Execution API endpoint and credentials, if required |

**Important:**

- Keep Gemini and other private API credentials on the backend.
- Never expose private API keys through frontend environment variables.
- Variables prefixed with `VITE_` are exposed to client-side code.
- Refer to `server/.env.example` for the exact required variable names.

---

## 📜 Available Scripts

### Frontend (`client/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |

### Backend (`server/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the backend using the configured development script |
| `npm start` | Start the backend using the configured production script |

---

## 🛡️ Engineering Considerations

- **API Key Protection:** Keep Gemini and other private API credentials on the backend.
- **Request Validation:** Validate incoming AI and execution requests on the server.
- **Error Handling:** Handle API failures and execution errors without breaking the editor experience.
- **Real-Time State:** Room information is maintained in server memory in the current architecture, so it may be lost when the server restarts.
- **Concurrent Editing:** Socket-based synchronization does not automatically provide conflict-free concurrent editing. A dedicated CRDT or Operational Transformation solution would be needed for that.
- **AI Output Review:** Treat generated code as untrusted until it has been reviewed and tested.

---

## 🗺️ Future Improvements

- [ ] CRDT-based collaboration using Yjs.
- [ ] Persistent room sessions and code history.
- [ ] User authentication and room access control.
- [ ] Collaborative chat between room participants.
- [ ] Improved cursor visualization with unique user colors and labels.
- [ ] Room ownership and session management.
- [ ] AI conversation context and session history.
- [ ] More AI coding workflows and editor-aware assistance.
- [ ] Execution rate limiting and improved error handling.
- [ ] Automated tests and CI/CD deployment workflows.

---

## 🧠 What I Learned

Developing CodeSinc provided practical experience in:

- Building a full-stack application using React, Node.js, and Express.
- Implementing real-time communication using Socket.IO.
- Managing shared state across multiple connected clients.
- Integrating Monaco Editor into a browser-based development environment.
- Connecting external code execution services through backend APIs.
- Designing modular AI integration with separate routes, controllers, and service layers.
- Integrating Google Gemini into a React application through a backend service.
- Structuring reusable React components for chat interfaces and code rendering.
- Managing environment configuration and protecting server-side credentials.

---

## 👨‍💻 Author

<div align="center">

### Badal Pujhari

B.Tech — Computer Science and Engineering

[![GitHub](https://img.shields.io/badge/GitHub-iambadal-181717?style=for-the-badge&logo=github)](https://github.com/iambadal)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/)

</div>

---

<div align="center">

### ⚡ CodeSinc

**One Room. Multiple Developers. One Intelligent Coding Experience.**

Built with ❤️ by Badal Pujhari.

⭐ If you find this project interesting, consider giving it a star!

</div>
