const express = require("express");
const { chats } = require("./data/data");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const colors = require("colors");
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const messageRoutes = require("./routes/messageRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware")
const path = require("path")

dotenv.config();
const app = express();
connectDB();

app.use(express.json());

app.use("/api/user", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/message", messageRoutes);

// ------------------ Deployment----------------------------
const __dirname1 = path.resolve();
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname1, "/client/build")));

  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname1, "client", "build", "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("API is Running Successfully");
  });
}

//---------------------------Delpoyment------------------------
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000
const server = app.listen(PORT, () => {
  console.log(`Server is running on PORT ${PORT}`.yellow.bold)
})


const io = require("socket.io")(server, {
  pingTimeout: 60000,
  cors: {
    origin: [
      "http://localhost:3000",
      "https://mern-chat-app-15.onrender.com",
    ],
              
    // credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("Connected to socket.io");
  socket.on("setup", (userData) => {
    socket.join(userData._id);
    socket.emit("connected");
  });

  socket.on("join chat", (room) => {
    socket.join(room);
    console.log("User Joined Room: " + room);
  });
  socket.on("typing", (room) => socket.in(room).emit("typing"));
  socket.on("stop typing", (room) => socket.in(room).emit("stop typing"));

  socket.on("new message", (newMessageRecieved) => {
    var chat = newMessageRecieved.chat;

    if (!chat.users) return console.log("chat.users not defined");

    chat.users.forEach((user) => {
      if (user._id == newMessageRecieved.sender._id) return;

      socket.in(user._id).emit("message recieved", newMessageRecieved);
    });
  });
  socket.on("delete message", ({ chatId, deletedMessage }) => {
    socket.to(chatId).emit("message deleted", deletedMessage);
  });


  // ==============================
  // WEBRTC CALL SIGNALING
  // ==============================

  // Send call invitation
  socket.on("call-user", ({ to, offer, from, callerName, callType }) => {
    console.log("Calling user:", to);

    io.to(String(to)).emit("incoming-call", {
      from,
      offer,
      callerName,
      callType,
    });
  });

  // Send answer to caller
  socket.on("answer-call", ({ to, answer }) => {
    console.log("Call answered by:", socket.id);

    io.to(String(to)).emit("call-answered", {
      answer,
    });
  });

  // Exchange ICE candidates
  socket.on("ice-candidate", ({ to, candidate }) => {
    io.to(String(to)).emit("ice-candidate", {
      candidate,
    });
  });

  // Reject incoming call
  socket.on("reject-call", ({ to }) => {
    console.log("Call rejected. Notifying:", to);

    io.to(String(to)).emit("call-rejected");
  });

  // End active call
  socket.on("end-call", ({ to }) => {
    console.log("Call ended. Notifying:", to);

    io.to(String(to)).emit("call-ended");
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});