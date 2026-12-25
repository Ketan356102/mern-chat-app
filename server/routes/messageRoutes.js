const express = require("express");
const {
  allMessages,
  sendMessage,
  deleteMessageForMe,
  deleteMessageForEveryone,
} = require("../controllers/messageControllers");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.route("/:chatId").get(protect, allMessages);
router.route("/").post(protect, sendMessage);
router.delete("/:messageId/me", protect, deleteMessageForMe);
router.delete("/:messageId/everyone", protect, deleteMessageForEveryone);

module.exports = router;