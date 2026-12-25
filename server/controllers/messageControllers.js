const asyncHandler = require("express-async-handler");
const Message = require("../models/messageModel");
const User = require("../models/userModel");
const Chat = require("../models/chatModel");

const allMessages = asyncHandler(async (req, res) => {
    try {
        const messages = await Message.find({ chat: req.params.chatId })
            .populate("sender", "name pic email")
            .populate("chat")
        res.json(messages);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

const sendMessage = asyncHandler(async (req, res) => {
    const { content, chatId } = req.body;

    if (!content || !chatId) {
        console.log("Invalid data passed into request");
        return res.sendStatus(400);
    }

    var newMessage = {
        sender: req.user._id,
        content: content,
        chat: chatId,
    };

    try {
        var message = await Message.create(newMessage);

        message = await message.populate("sender", "name pic")
        message = await message.populate("chat")
        message = await User.populate(message, {
            path: "chat.users",
            select: "name pic email",
        });

        await Chat.findByIdAndUpdate(req.body.chatId, { latestMessage: message });

        res.json(message);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

// Delete message for me
const deleteMessageForMe = asyncHandler(async (req, res) => {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);

    if (!message) {
        return res.status(404).json({
            message: "Message not found",
        });
    }
    const chat = await Chat.findOne({
        _id: message.chat,
        users: req.user._id,
    });
    if (!chat) {
        return res.status(403).json({
            message: "You are not a participant of this chat",
        });
    }
    await Message.findByIdAndUpdate(messageId, {
        $addToSet: {
            deletedFor: req.user._id,
        },
    });
    res.json({
        message: "Message deleted for you",
    });
});
// Delete message for everyone
const deleteMessageForEveryone = asyncHandler(async (req, res) => {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);

    if (!message) {
        return res.status(404).json({
            message: "Message not found",
        });
    }

    const chat = await Chat.findOne({
        _id: message.chat,
        users: req.user._id,
    });

    if (!chat) {
        return res.status(403).json({
            message: "You are not a participant of this chat",
        });
    }

    // Only the original sender can delete for everyone
    if (message.sender.toString() !== req.user._id.toString()) {
        return res.status(403).json({
            message: "Only the sender can delete this message",
        });
    }

    if (message.isDeleted) {
        return res.status(400).json({
            message: "Message is already deleted",
        });
    }

    message.content = "This message was deleted";
    message.isDeleted = true;

    await message.save();

    res.json({
        message: "Message deleted for everyone",
        deletedMessage: message,
    });
});
module.exports = { allMessages, sendMessage, deleteMessageForMe, deleteMessageForEveryone };