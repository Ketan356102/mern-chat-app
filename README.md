# Converxa – Real-Time Chat & Communication Platform

<p align="center">
  <strong>Connect. Communicate. Collaborate.</strong>
  <br/>
  A full-stack real-time communication platform featuring instant messaging, group conversations and audio/video calling.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-blue?logo=react" />
  <img src="https://img.shields.io/badge/Node.js-Backend-green?logo=node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-brightgreen?logo=mongodb" />
  <img src="https://img.shields.io/badge/Socket.IO-Real--Time-black?logo=socket.io" />
  <img src="https://img.shields.io/badge/WebRTC-Communication-orange?logo=webrtc" />
</p>

---

## Project Overview

**Converxa** is a full-stack real-time communication application designed to bring messaging and communication into a unified platform.

Built using the MERN stack, the application enables users to communicate through individual and group conversations. Socket.IO powers real-time messaging and signalling, while WebRTC provides the foundation for real-time audio and video communication.

## Key Features

| Feature | Description |
|:---|:---|
| Individual Chat | Real-time one-to-one messaging between users. |
| Group Chat | Create and manage group conversations. |
| Real-Time Messaging | Instant message communication using Socket.IO. |
| Message Management | Message deletion and conversation management. |
| Audio Calling | Audio communication interface between users. |
| Video Calling | Real-time video communication using WebRTC. |
| Chat Search | Search through available conversations. |
| Responsive Interface | Interactive chat dashboard and messaging interface. |

## Tech Stack

| Layer | Technology Used |
|:---|:---|
| Frontend | React.js, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Real-Time Communication | Socket.IO |
| Audio / Video | WebRTC |
| API Communication | REST APIs |
| Version Control | Git, GitHub |

## Application Screenshots

### Main Chat Dashboard

![Converxa Chat Dashboard](docs/screenshots/chat-dashboard.png)

### Individual Conversation

![Converxa Individual Chat](docs/screenshots/individual-chat.png)

### Group Conversation

![Converxa Group Chat](docs/screenshots/group-chat.png)

### Audio / Video Calling

![Converxa Video Call](docs/screenshots/video-call.png)

## User Flow

```mermaid
flowchart TD
    A([Open Converxa]) --> B[Access Chat Dashboard]
    B --> C{Choose Action}

    C --> D[Search Conversations]
    C --> E[Open Individual Chat]
    C --> F[Create Group Chat]

    D --> E
    E --> G[View Conversation]
    F --> H[Add Group Members]
    H --> G

    G --> I{Communication Type}
    I --> J[Send Text Message]
    I --> K[Start Audio Call]
    I --> L[Start Video Call]

    J --> M[Real-Time Message Delivery]
    K --> N[Audio Communication]
    L --> O[WebRTC Video Communication]
```

## Architecture Overview

Converxa follows a client-server architecture that separates frontend interaction, backend processing, real-time event handling, persistent storage and media communication.

### System Architecture

```mermaid
flowchart TB
    subgraph CLIENT["CLIENT LAYER"]
        A["React Frontend - User A"]
        B["React Frontend - User B"]
    end

    subgraph BACKEND["BACKEND LAYER"]
        C["Node.js + Express"]
        D["Socket.IO Server"]
        E["Application Logic"]
    end

    F[("MongoDB Database")]
    G["WebRTC Peer Connection"]

    A <-->|HTTP / REST APIs| C
    B <-->|HTTP / REST APIs| C
    A <-->|Real-Time Events| D
    B <-->|Real-Time Events| D
    C <--> E
    D <--> E
    E <-->|Persistent Data| F
    A <-->|Audio / Video Media| G
    B <-->|Audio / Video Media| G
```

### Real-Time Messaging Flow

```mermaid
sequenceDiagram
    autonumber
    participant A as Sender
    participant R as React Frontend
    participant S as Node.js + Socket.IO
    participant DB as MongoDB
    participant B as Receiver

    A->>R: Compose message
    R->>S: Emit message event
    S->>DB: Persist message
    DB-->>S: Saved message
    S->>B: Deliver message event
    B-->>R: Update conversation UI
    R-->>A: Display updated message state
```

### Audio / Video Calling Flow

```mermaid
sequenceDiagram
    autonumber
    participant A as Caller
    participant S as Socket.IO Server
    participant B as Receiver

    A->>S: Initiate call
    S->>B: Incoming call notification
    B->>S: Accept call
    S->>A: Call accepted
    A->>S: Send SDP Offer
    S->>B: Forward SDP Offer
    B->>S: Send SDP Answer
    S->>A: Forward SDP Answer
    A->>S: Send ICE Candidates
    S->>B: Forward ICE Candidates
    B->>S: Send ICE Candidates
    S->>A: Forward ICE Candidates

    Note over A,B: WebRTC establishes media connection
    A<<->>B: Audio and Video Streams
```

> Socket.IO handles signalling and real-time application events, while WebRTC handles the actual audio and video media communication.

## Prerequisites

Before running Converxa locally, make sure you have the following installed:

| Requirement | Purpose |
|:---|:---|
| Node.js | Run the backend and frontend development environment. |
| npm | Install and manage project dependencies. |
| MongoDB | Store application data, users and conversations. |
| Git | Clone and manage the project repository. |
| Modern Web Browser | Access and run the application. |
| Camera & Microphone | Required for audio and video calling. |

**Additional requirements:**
- A MongoDB connection string, either from MongoDB Atlas or a local MongoDB instance.
- Internet connectivity for installing dependencies and accessing cloud services.
- Camera and microphone permissions enabled in the browser for calling features.

## Getting Started

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd Converxa
```

### 2. Install Dependencies

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

### 3. Environment Configuration

Create a `.env` file in the backend directory and configure the required environment variables.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Add any additional environment variables required by your implementation. Never commit real credentials or secrets to GitHub.

### 4. Run the Application

Start the backend in one terminal:

```bash
cd server
npm run dev
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Open the frontend URL displayed in your terminal.

*Update the directory names, environment variable names, ports and npm commands to match your actual repository configuration.*

## Engineering Highlights

- Integrated REST APIs with real-time event-driven communication.
- Used Socket.IO for bidirectional communication between connected clients.
- Implemented WebRTC-based audio/video communication.
- Used MongoDB for persistent application data.
- Designed separate communication flows for individual and group conversations.
- Built an interactive messaging interface with dedicated communication controls.

## Future Enhancements

- Online/offline user presence.
- Typing indicators.
- Message delivery and read receipts.
- File and media sharing.
- Improved reconnection and call recovery.
- Automated testing and performance improvements.

## Author

**Ketan Suthar**

- GitHub: [Ketan356102](https://github.com/Ketan356102)
- LinkedIn: [Ketan Suthar](https://www.linkedin.com/)

---

<p align="center">
  <strong>Converxa – Bringing people closer through real-time communication.</strong>
</p>
