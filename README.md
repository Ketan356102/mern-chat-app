# Converxa – Real-Time Chat & Communication Platform

<p align="center">
  <strong>Connect. Communicate. Collaborate.</strong>
  <br/>
  A full-stack communication platform featuring authentication, real-time messaging, group conversations and audio/video calling.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-blue?logo=react" />
  <img src="https://img.shields.io/badge/Node.js-Backend-green?logo=node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-brightgreen?logo=mongodb" />
  <img src="https://img.shields.io/badge/Socket.IO-Real--Time-black?logo=socket.io" />
  <img src="https://img.shields.io/badge/WebRTC-Communication-orange?logo=webrtc" />
  <img src="https://img.shields.io/badge/Google-OAuth-red?logo=google" />
</p>

---

## Project Overview

**Converxa** is a full-stack real-time communication application designed to provide users with a unified platform for messaging and communication.

Built using the MERN stack, the application enables users to create accounts, authenticate using Google, communicate through individual and group conversations, and make audio and video calls.

Socket.IO powers real-time messaging, typing indicators and signalling, while WebRTC provides real-time audio and video communication. MongoDB is used for persistent application data storage.

## Key Features

| Feature | Description |
|:---|:---|
| User Registration | Create a new account to access the platform. |
| User Login | Authenticate using registered account credentials. |
| Google Authentication | Sign in or register using a Google account. |
| Individual Chat | Real-time one-to-one messaging between users. |
| Group Chat | Create and manage group conversations. |
| Real-Time Messaging | Instant message communication using Socket.IO. |
| Typing Indicators | See when another user is typing in a conversation. |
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
| Authentication | Account Authentication, Google Authentication |
| Real-Time Communication | Socket.IO |
| Audio / Video | WebRTC |
| API Communication | REST APIs |
| Version Control | Git, GitHub |

## Application Screenshots

### Authentication

![Converxa Login](docs/screenshots/login.png)

![Converxa Signup](docs/screenshots/signup.png)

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
    A([Open Converxa]) --> B{Existing User?}

    B -->|No| C[Create Account / Signup]
    B -->|Yes| D[Login]

    C --> E[Authentication]
    D --> E

    E --> F{Authentication Method}
    F -->|Credentials| G[Verify Credentials]
    F -->|Google| H[Google Authentication]

    G --> I[Access Chat Dashboard]
    H --> I

    I --> J{Choose Action}
    J --> K[Search Conversations]
    J --> L[Open Individual Chat]
    J --> M[Create Group Chat]

    K --> L
    L --> N[Open Conversation]
    M --> O[Add Group Members]
    O --> N

    N --> P{Communication Type}
    P --> Q[Send Message]
    P --> R[Audio Call]
    P --> S[Video Call]

    Q --> T[Real-Time Message Delivery]
    Q --> U[Typing Indicator Updates]
    R --> V[Audio Communication]
    S --> W[WebRTC Video Communication]
```

## Architecture Overview

Converxa follows a client-server architecture separating frontend interaction, authentication, backend processing, real-time event handling, persistent storage and media communication.

### System Architecture

```mermaid
flowchart TB
    subgraph CLIENT["CLIENT LAYER"]
        A["React Frontend - User A"]
        B["React Frontend - User B"]
    end

    subgraph BACKEND["BACKEND LAYER"]
        C["Node.js + Express"]
        D["Authentication Logic"]
        E["Socket.IO Server"]
        F["Application Logic"]
    end

    G[("MongoDB Database")]
    H["Google Authentication"]
    I["WebRTC Peer Connection"]

    A <-->|REST APIs| C
    B <-->|REST APIs| C

    A <-->|Authentication Requests| D
    B <-->|Authentication Requests| D

    D <-->|Google Sign-In| H
    D <-->|User Data| G

    A <-->|Messages, Typing and Signalling| E
    B <-->|Messages, Typing and Signalling| E

    C <--> F
    E <--> F
    F <--> G

    A <-->|Audio / Video Media| I
    B <-->|Audio / Video Media| I
```

### Real-Time Messaging and Typing Indicator Flow

```mermaid
sequenceDiagram
    autonumber
    participant A as Sender
    participant R as React Frontend
    participant S as Node.js + Socket.IO
    participant DB as MongoDB
    participant B as Receiver

    A->>R: Start typing
    R->>S: Emit typing event
    S->>B: Forward typing status
    B-->>R: Display typing indicator

    A->>R: Send message
    R->>S: Emit message event
    S->>DB: Persist message
    DB-->>S: Saved message
    S->>B: Deliver message event
    S->>B: Update typing status
    B-->>R: Update conversation UI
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

> Socket.IO handles real-time events and WebRTC signalling, while WebRTC handles actual audio and video media communication.

## Prerequisites

| Requirement | Purpose |
|:---|:---|
| Node.js | Run frontend and backend environments. |
| npm | Install and manage dependencies. |
| MongoDB | Store users, conversations and messages. |
| Git | Clone and manage the repository. |
| Modern Web Browser | Access the application. |
| Google OAuth Credentials | Configure Google sign-in. |
| Camera & Microphone | Required for audio and video calling. |

Additional requirements:
- MongoDB Atlas connection string or local MongoDB instance.
- Configured Google authentication credentials.
- Internet connectivity.
- Camera and microphone permissions enabled.

## Getting Started

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd Converxa
```

### 2. Install Dependencies

Backend:

```bash
cd server
npm install
```

Frontend:

```bash
cd ../client
npm install
```

### 3. Environment Configuration

Create a `.env` file in the backend directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
CLIENT_URL=http://localhost:5173
```

Configure the appropriate Google OAuth credentials and redirect URI in Google Cloud Console.

Never commit real credentials or `.env` files to GitHub.

### 4. Run the Application

Start the backend:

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

*Adjust commands, environment variable names and ports to match your actual implementation.*

## Engineering Highlights

- Implemented account registration, login and Google authentication.
- Integrated REST APIs with event-driven communication.
- Implemented real-time messaging and typing indicators using Socket.IO.
- Integrated WebRTC for audio and video communication.
- Used MongoDB for persistent application data.
- Designed individual and group conversation workflows.
- Built an interactive messaging interface.

## Future Enhancements

- Online/offline user presence.
- Message delivery and read receipts.
- File and media sharing.
- Improved reconnection and call recovery.
- Automated testing and performance improvements.

## Author

**Ketan Suthar**

- GitHub: [Ketan356102](https://github.com/Ketan356102)
- LinkedIn: [Connect with me](https://www.linkedin.com/)

---

<p align="center">
  <strong>Converxa – Bringing people closer through real-time communication.</strong>
</p>
