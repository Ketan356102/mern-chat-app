
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import ScrollableChat from "./ScrollableChat";
import animationData from "../animations/typing.json";
import Lottie from "lottie-react";
import { ChatState } from "../Context/ChatProvider";
import { getSender, getSenderFull } from "../config/ChatLogics";
import "./styles.css";
import ProfileModal from "./miscellaneous/ProfileModal";
import UpdateGroupChatModal from "./miscellaneous/UpdateGroupChatModal";

import {
  FormControl,
  IconButton,
  Input,
  Spinner,
  Text,
  Box,
  Button,
  useToast,
  Flex,
  Avatar,
  Icon,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from "@chakra-ui/react";

import {
  ArrowBackIcon,
  PhoneIcon,
  SearchIcon,
  HamburgerIcon,
  DeleteIcon,
} from "@chakra-ui/icons";

import io from "socket.io-client";

const ENDPOINT =
  process.env.REACT_APP_BACKEND_URL ||
  window.location.origin;

var socket, selectedChatCompare;

const SingleChat = ({ fetchAgain, setFetchAgain }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [istyping, setIsTyping] = useState(false);

  // Message selection
  const [selectedMessageIds, setSelectedMessageIds] = useState([]);

  // WebRTC call states
  const [callStatus, setCallStatus] = useState("idle");
  const [incomingCall, setIncomingCall] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [callPeerId, setCallPeerId] = useState(null);
  const [activeCallType, setActiveCallType] = useState(null);

  // WebRTC references
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const pendingCandidatesRef = useRef([]);

  const rtcConfiguration = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
    ],
  };

  const toast = useToast();

  const {
    selectedChat,
    setSelectedChat,
    user,
    notification,
    setNotification,
  } = ChatState();

  // Fetch messages
  const fetchMessages = async () => {
    if (!selectedChat) return;

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      setLoading(true);

      const { data } = await axios.get(
        `/api/message/${selectedChat._id}`,
        config
      );

      setMessages(data);

      if (socket) {
        socket.emit("join chat", selectedChat._id);
      }
    } catch (error) {
      toast({
        title: "Error Occured!",
        description: "Failed to Load the Messages",
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "bottom",
      });
    } finally {
      setLoading(false);
    }
  };

  // Select or deselect a message
  const toggleMessageSelection = (messageId) => {
    setSelectedMessageIds((prev) =>
      prev.includes(messageId)
        ? prev.filter((id) => id !== messageId)
        : [...prev, messageId]
    );
  };

  // Cancel message selection
  const cancelMessageSelection = () => {
    setSelectedMessageIds([]);
  };

  // Delete selected messages for me
  const deleteSelectedMessagesForMe = async () => {
    if (selectedMessageIds.length === 0) return;

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const idsToDelete = [...selectedMessageIds];

      await Promise.all(
        idsToDelete.map((messageId) =>
          axios.delete(`/api/message/${messageId}/me`, config)
        )
      );

      setMessages((prevMessages) =>
        prevMessages.filter(
          (message) => !idsToDelete.includes(message._id)
        )
      );

      setSelectedMessageIds([]);

      toast({
        title: "Messages deleted for you",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
    } catch (error) {
      console.error("Delete messages for me error:", error);

      toast({
        title: "Failed to delete messages",
        description: "Please try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Check whether every selected message belongs to current user
  const canDeleteSelectedForEveryone =
    selectedMessageIds.length > 0 &&
    selectedMessageIds.every((messageId) =>
      messages.some(
        (message) =>
          message._id === messageId &&
          message.sender?._id === user._id
      )
    );

  // Delete selected messages for everyone
  const deleteSelectedMessagesForEveryone = async () => {
    if (
      selectedMessageIds.length === 0 ||
      !canDeleteSelectedForEveryone
    ) {
      return;
    }

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      const idsToDelete = [...selectedMessageIds];

      const responses = await Promise.all(
        idsToDelete.map((messageId) =>
          axios.delete(
            `/api/message/${messageId}/everyone`,
            config
          )
        )
      );

      const deletedMessages = new Map();

      idsToDelete.forEach((messageId, index) => {
        deletedMessages.set(
          messageId,
          responses[index].data.deletedMessage
        );
      });

      setMessages((prevMessages) =>
        prevMessages.map((message) =>
          deletedMessages.has(message._id)
            ? deletedMessages.get(message._id)
            : message
        )
      );

      setSelectedMessageIds([]);

      toast({
        title: "Messages deleted for everyone",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
    } catch (error) {
      console.error("Delete messages for everyone error:", error);

      toast({
        title: "Failed to delete messages",
        description: "Please try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // Send message
  const sendMessage = async (event) => {
    if (
      event.key === "Enter" &&
      newMessage.trim() &&
      selectedChat
    ) {
      socket.emit("stop typing", selectedChat._id);

      try {
        const config = {
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
        };

        const messageContent = newMessage;
        setNewMessage("");

        const { data } = await axios.post(
          "/api/message",
          {
            content: messageContent,
            chatId: selectedChat,
          },
          config
        );

        socket.emit("new message", data);
        setMessages((prevMessages) => [...prevMessages, data]);
      } catch (error) {
        toast({
          title: "Error Occured!",
          description: "Failed to send the Message",
          status: "error",
          duration: 5000,
          isClosable: true,
          position: "bottom",
        });
      }
    }
  };

  // Stop camera and microphone and close peer connection
  const cleanupCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        track.stop();
      });

      localStreamRef.current = null;
    }

    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    setLocalStream(null);
    setRemoteStream(null);
    setCallPeerId(null);
    setIncomingCall(null);
    setCallStatus("idle");
    setActiveCallType(null);

    pendingCandidatesRef.current = [];
  };

  // Create WebRTC peer connection
  const createPeerConnection = (peerId) => {
    const peer = new RTCPeerConnection(rtcConfiguration);

    peerConnectionRef.current = peer;

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        peer.addTrack(track, localStreamRef.current);
      });
    }

    peer.ontrack = (event) => {
      setRemoteStream(event.streams[0]);
      setCallStatus("connected");
    };

    peer.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit("ice-candidate", {
          to: peerId,
          candidate: event.candidate,
        });
      }
    };

    peer.onconnectionstatechange = () => {
      if (peer.connectionState === "connected") {
        setCallStatus("connected");
      }

      if (peer.connectionState === "failed") {
        toast({
          title: "Call connection failed",
          status: "error",
          duration: 4000,
        });

        cleanupCall();
      }
    };

    return peer;
  };

  // Start audio or video call
  const startCall = async (callType) => {
    if (!selectedChat || selectedChat.isGroupChat) {
      toast({
        title: "One-to-one calls only for now",
        status: "warning",
      });
      return;
    }

    if (callStatus !== "idle") {
      toast({
        title: "A call is already active",
        status: "warning",
      });
      return;
    }

    try {
      const receiver = selectedChat.users.find(
        (chatUser) => chatUser._id !== user._id
      );

      if (!receiver) {
        throw new Error("Receiver not found");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callType === "video",
      });

      localStreamRef.current = stream;
      setLocalStream(stream);

      setCallPeerId(receiver._id);
      setActiveCallType(callType);
      setCallStatus("calling");

      const peer = createPeerConnection(receiver._id);

      const offer = await peer.createOffer();

      await peer.setLocalDescription(offer);

      socket.emit("call-user", {
        to: receiver._id,
        from: user._id,
        offer: peer.localDescription,
        callerName: user.name,
        callType,
      });
    } catch (error) {
      console.error("Start call error:", error);

      toast({
        title: "Unable to start call",
        description: error.message,
        status: "error",
      });

      cleanupCall();
    }
  };

  // Accept incoming call
  const acceptCall = async () => {
    if (!incomingCall) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: incomingCall.callType === "video",
      });

      localStreamRef.current = stream;
      setLocalStream(stream);

      setActiveCallType(incomingCall.callType);
      setCallPeerId(incomingCall.from);

      const peer = createPeerConnection(incomingCall.from);

      await peer.setRemoteDescription(
        new RTCSessionDescription(incomingCall.offer)
      );

      for (const candidate of pendingCandidatesRef.current) {
        await peer.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
      }

      pendingCandidatesRef.current = [];

      const answer = await peer.createAnswer();

      await peer.setLocalDescription(answer);

      socket.emit("answer-call", {
        to: incomingCall.from,
        answer: peer.localDescription,
      });

      setIncomingCall(null);
      setCallStatus("connecting");
    } catch (error) {
      console.error("Accept call error:", error);

      toast({
        title: "Unable to accept call",
        description: error.message,
        status: "error",
      });

      cleanupCall();
    }
  };

  // End active call
  const endCall = () => {
    if (callPeerId && socket) {
      socket.emit("end-call", {
        to: callPeerId,
      });
    }

    cleanupCall();
  };

  // Reject incoming call
  const rejectCall = () => {
    if (incomingCall && socket) {
      socket.emit("reject-call", {
        to: incomingCall.from,
      });
    }

    cleanupCall();
  };

  // Attach media streams
  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
    }

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }

    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = remoteStream;
    }
  }, [localStream, remoteStream, callStatus, activeCallType]);

  // Socket connection
  useEffect(() => {
    socket = io(ENDPOINT);

    socket.emit("setup", user);

    socket.on("connected", () => {
      setSocketConnected(true);
    });

    socket.on("typing", () => {
      setIsTyping(true);
    });

    socket.on("stop typing", () => {
      setIsTyping(false);
    });

    const handleMessageReceived = (newMessageReceived) => {
      if (
        !selectedChatCompare ||
        selectedChatCompare._id !== newMessageReceived.chat._id
      ) {
        setNotification((prevNotifications) => {
          if (
            prevNotifications.some(
              (message) => message._id === newMessageReceived._id
            )
          ) {
            return prevNotifications;
          }

          return [newMessageReceived, ...prevNotifications];
        });

        setFetchAgain((prev) => !prev);
      } else {
        setMessages((prevMessages) => [
          ...prevMessages,
          newMessageReceived,
        ]);
      }
    };

    socket.on("message recieved", handleMessageReceived);

    socket.on("incoming-call", (callData) => {
      setIncomingCall(callData);
    });

    socket.on("call-answered", async ({ answer }) => {
      try {
        if (!peerConnectionRef.current) return;

        await peerConnectionRef.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        );

        setCallStatus("connecting");

        for (const candidate of pendingCandidatesRef.current) {
          await peerConnectionRef.current.addIceCandidate(
            new RTCIceCandidate(candidate)
          );
        }

        pendingCandidatesRef.current = [];
      } catch (error) {
        console.error("Answer error:", error);
      }
    });

    socket.on("ice-candidate", async ({ candidate }) => {
      try {
        if (peerConnectionRef.current?.remoteDescription) {
          await peerConnectionRef.current.addIceCandidate(
            new RTCIceCandidate(candidate)
          );
        } else {
          pendingCandidatesRef.current.push(candidate);
        }
      } catch (error) {
        console.error("ICE candidate error:", error);
      }
    });

    socket.on("call-rejected", () => {
      cleanupCall();

      toast({
        title: "Call rejected",
        status: "warning",
      });
    });

    socket.on("call-ended", () => {
      cleanupCall();

      toast({
        title: "Call ended",
        status: "info",
      });
    });

    return () => {
      socket.off("connected");
      socket.off("typing");
      socket.off("stop typing");
      socket.off("message recieved", handleMessageReceived);

      socket.off("incoming-call");
      socket.off("call-answered");
      socket.off("ice-candidate");
      socket.off("call-rejected");
      socket.off("call-ended");

      socket.disconnect();
      setSocketConnected(false);
    };

    // eslint-disable-next-line
  }, []);

  // Fetch messages when selected chat changes
  useEffect(() => {
    setSelectedMessageIds([]);

    if (selectedChat) {
      fetchMessages();
    } else {
      setMessages([]);
    }

    selectedChatCompare = selectedChat || null;

    // eslint-disable-next-line
  }, [selectedChat]);

  // Typing handler
  const typingHandler = (e) => {
    setNewMessage(e.target.value);

    if (!socketConnected || !selectedChat) return;

    if (!typing) {
      setTyping(true);
      socket.emit("typing", selectedChat._id);
    }

    const lastTypingTime = new Date().getTime();
    const timerLength = 3000;

    setTimeout(() => {
      const timeNow = new Date().getTime();
      const timeDiff = timeNow - lastTypingTime;

      if (timeDiff >= timerLength) {
        socket.emit("stop typing", selectedChat._id);
        setTyping(false);
      }
    }, timerLength);
  };

  return (
    <>
      {selectedChat ? (
        <Box
          display="flex"
          flexDirection="column"
          width="100%"
          height="100%"
          minH={0}
          minW={0}
        >
          {/* Chat header */}
          <Flex
            align="center"
            justify="space-between"
            p={3}
            bg="white"
            borderRadius="lg"
            mb={2}
            w="100%"
          >
            <Flex align="center" gap={3}>
              <IconButton
                d={{ base: "flex", md: "none" }}
                icon={<ArrowBackIcon />}
                onClick={() => setSelectedChat("")}
                aria-label="Back"
              />

              <Avatar
                size="md"
                name={
                  selectedChat.isGroupChat
                    ? selectedChat.chatName
                    : getSender(user, selectedChat.users)
                }
                src={
                  !selectedChat.isGroupChat
                    ? getSenderFull(user, selectedChat.users)?.pic
                    : ""
                }
              />

              <Box>
                <Text fontSize="lg" fontWeight="semibold">
                  {selectedChat.isGroupChat
                    ? selectedChat.chatName
                    : getSender(user, selectedChat.users)}
                </Text>

                <Text fontSize="xs" color="gray.500">
                  {selectedChat.isGroupChat ? "Group chat" : "Converxa"}
                </Text>
              </Box>

              {!selectedChat.isGroupChat ? (
                <ProfileModal
                  user={getSenderFull(user, selectedChat.users)}
                />
              ) : (
                <UpdateGroupChatModal
                  fetchMessages={fetchMessages}
                  fetchAgain={fetchAgain}
                  setFetchAgain={setFetchAgain}
                />
              )}
            </Flex>

            {/* Header buttons */}
            <Flex align="center" gap={{ base: 1, md: 3 }}>
              {/* Message selection and deletion toolbar */}
              {selectedMessageIds.length > 0 && (
                <>
                  <Text
                    fontSize="sm"
                    fontWeight="semibold"
                    whiteSpace="nowrap"
                  >
                    {selectedMessageIds.length} selected
                  </Text>

                  <Menu>
                    <MenuButton
                      as={IconButton}
                      aria-label="Delete selected messages"
                      icon={<DeleteIcon />}
                      colorScheme="red"
                      variant="ghost"
                    />

                    <MenuList zIndex={10}>
                      <MenuItem
                        icon={<DeleteIcon />}
                        onClick={deleteSelectedMessagesForMe}
                      >
                        Delete for me
                      </MenuItem>

                      <MenuItem
                        icon={<DeleteIcon />}
                        onClick={deleteSelectedMessagesForEveryone}
                        isDisabled={!canDeleteSelectedForEveryone}
                      >
                        Delete for everyone
                      </MenuItem>

                      <MenuItem
                        onClick={cancelMessageSelection}
                      >
                        Cancel selection
                      </MenuItem>
                    </MenuList>
                  </Menu>
                </>
              )}

              <IconButton
                aria-label="Video call"
                variant="ghost"
                icon={
                  <Icon viewBox="0 0 24 24" boxSize={6}>
                    <path
                      fill="currentColor"
                      d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3l6 4V4l-6 4Z"
                    />
                  </Icon>
                }
                onClick={() => startCall("video")}
                isDisabled={selectedChat.isGroupChat}
              />

              <IconButton
                aria-label="Audio call"
                variant="ghost"
                icon={<PhoneIcon boxSize={5} />}
                onClick={() => startCall("audio")}
                isDisabled={selectedChat.isGroupChat}
              />

              <IconButton
                aria-label="Search messages"
                variant="ghost"
                icon={<SearchIcon boxSize={5} />}
              />

              <IconButton
                aria-label="More options"
                variant="ghost"
                icon={<HamburgerIcon boxSize={5} />}
              />
            </Flex>
          </Flex>

          {/* Incoming call interface */}
          {incomingCall && (
            <Box
              bg="white"
              p={4}
              borderRadius="lg"
              mb={3}
              boxShadow="md"
            >
              <Text fontSize="lg" fontWeight="bold">
                Incoming {incomingCall.callType} call
              </Text>

              <Text mb={3}>
                {incomingCall.callerName} is calling you.
              </Text>

              <Flex gap={3}>
                <Button
                  colorScheme="green"
                  onClick={acceptCall}
                >
                  Accept
                </Button>

                <Button
                  colorScheme="red"
                  onClick={rejectCall}
                >
                  Reject
                </Button>
              </Flex>
            </Box>
          )}

          {/* Active audio/video call interface */}
          {callStatus !== "idle" && (
            <Box
              bg="gray.900"
              color="white"
              p={4}
              borderRadius="lg"
              mb={3}
            >
              <Text fontSize="xl" fontWeight="bold" mb={2}>
                {activeCallType === "video"
                  ? "Video Call"
                  : "Audio Call"}
              </Text>

              <Text mb={3}>
                {callStatus === "calling"
                  ? "Calling..."
                  : callStatus === "connecting"
                  ? "Connecting..."
                  : "Connected"}
              </Text>

              {/* Video call screen */}
              {activeCallType === "video" && (
                <Flex gap={3} wrap="wrap">
                  <Box flex="1" minW="200px">
                    <Text mb={1}>You</Text>

                    <video
                      ref={localVideoRef}
                      autoPlay
                      muted
                      playsInline
                      style={{
                        width: "100%",
                        borderRadius: "10px",
                        background: "black",
                      }}
                    />
                  </Box>

                  <Box flex="1" minW="200px">
                    <Text mb={1}>Other person</Text>

                    <video
                      ref={remoteVideoRef}
                      autoPlay
                      playsInline
                      style={{
                        width: "100%",
                        borderRadius: "10px",
                        background: "black",
                      }}
                    />
                  </Box>
                </Flex>
              )}

              {/* Audio call screen */}
              {activeCallType === "audio" && (
                <Box textAlign="center" p={5}>
                  <Avatar
                    size="2xl"
                    name="Audio call"
                    mb={3}
                  />

                  <Text>Audio call in progress</Text>

                  <audio
                    ref={remoteAudioRef}
                    autoPlay
                  />
                </Box>
              )}

              <Button
                colorScheme="red"
                mt={4}
                onClick={endCall}
              >
                End call
              </Button>
            </Box>
          )}

          {/* Messages container */}
          <Box
            display="flex"
            flexDir="column"
            justifyContent="flex-end"
            p={3}
            bg="#E8E8E8"
            w="100%"
            flex="1"
            minH={0}
            borderRadius="lg"
            overflowY="hidden"
          >
            {loading ? (
              <Spinner
                size="xl"
                w={20}
                h={20}
                alignSelf="center"
                margin="auto"
              />
            ) : (
              <div className="messages">
                <ScrollableChat
                  messages={messages}
                  selectedMessageIds={selectedMessageIds}
                  onToggleMessage={toggleMessageSelection}
                />
              </div>
            )}

            <FormControl
              onKeyDown={sendMessage}
              id="first-name"
              isRequired
              mt={3}
            >
              {istyping && (
                <div>
                  <Lottie
                    animationData={animationData}
                    loop
                    style={{
                      width: 70,
                      marginBottom: 15,
                    }}
                  />
                </div>
              )}

              <Input
                variant="filled"
                bg="#E0E0E0"
                placeholder="Enter a message.."
                value={newMessage}
                onChange={typingHandler}
              />
            </FormControl>
          </Box>
        </Box>
      ) : (
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          h="100%"
        >
          <Text
            fontSize="3xl"
            pb={3}
            fontFamily="Work sans"
          >
            Click on a user to start chatting
          </Text>
        </Box>
      )}
    </>
  );
};

export default SingleChat;

