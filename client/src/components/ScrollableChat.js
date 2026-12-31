
import React, { useEffect } from 'react';
import { ChatState } from '../Context/ChatProvider';
import ScrollableFeed from 'react-scrollable-feed';

import {
  isLastMessage,
  isSameSender,
  isSameSenderMargin,
  isSameUser
} from '../config/ChatLogics';

import {
  Avatar,
  Tooltip
} from '@chakra-ui/react';

import { motion } from 'framer-motion';
import ProfileModal from './miscellaneous/ProfileModal';

const MotionDiv = motion.div;

const ScrollableChat = ({
  messages = [],
  selectedMessageIds = [],
  onToggleMessage = () => {}
}) => {
  const { user } = ChatState();

  // Ensure selection is always an array
  const selectedIds = Array.isArray(selectedMessageIds)
    ? selectedMessageIds
    : [];

  useEffect(() => {
    const style = document.createElement('style');

    style.innerHTML = `
      .scrollable-chat {
        background: linear-gradient(135deg, #e0f7fa 0%, #ffffff 50%, #e3f2fd 100%);
        backdrop-filter: blur(12px);
        min-height: 100%;
        padding: 12px;
        border-radius: 18px;
        box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.05);
      }

      .scrollable-chat::-webkit-scrollbar {
        width: 6px;
      }

      .scrollable-chat::-webkit-scrollbar-thumb {
        background-color: rgba(160, 174, 192, 0.6);
        border-radius: 4px;
      }
    `;

    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleMessageSelection = (messageId) => {
    onToggleMessage(messageId);
  };

  return (
    <ScrollableFeed className="scrollable-chat">
      {messages.map((m, i) => {
        if (!m || !m.sender) return null;

        const isUserMessage = m.sender._id === user._id;
        const isSelected = selectedIds.includes(m._id);

        return (
          <MotionDiv
            key={m._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              marginBottom: isSameUser(messages, m, i, user._id) ? 4 : 12,
              justifyContent: isUserMessage ? 'flex-end' : 'flex-start',
              paddingInline: 8,
              width: '100%',
              boxSizing: 'border-box'
            }}
          >
            {/* Avatar for other sender */}
            {!isUserMessage &&
              (isSameSender(messages, m, i, user._id) ||
                isLastMessage(messages, i, user._id)) && (
                <ProfileModal user={m.sender}>
                  <Tooltip
                    label={m.sender.name}
                    placement="bottom-start"
                    hasArrow
                  >
                    <Avatar
                      mt="auto"
                      mr={2}
                      size="sm"
                      cursor="pointer"
                      name={m.sender.name}
                      src={m.sender.pic}
                      boxShadow="md"
                    />
                  </Tooltip>
                </ProfileModal>
              )}

            {/* Selectable message */}
            <div
              onClick={() => handleMessageSelection(m._id)}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleMessageSelection(m._id);
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                maxWidth: '85%',
                minWidth: 0,
                flexDirection: isUserMessage ? 'row-reverse' : 'row',
                cursor: 'pointer',
                padding: 3,
                borderRadius: 12,
                background: isSelected
                  ? 'rgba(49, 130, 206, 0.16)'
                  : 'transparent',
                outline: isSelected
                  ? '2px solid rgba(49, 130, 206, 0.45)'
                  : '2px solid transparent',
                transition: 'background 0.2s ease, outline 0.2s ease'
              }}
            >
              {/* Selection indicator */}
              {isSelected && (
                <span
                  style={{
                    width: 22,
                    height: 22,
                    minWidth: 22,
                    borderRadius: '50%',
                    background: '#3182ce',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    fontWeight: 'bold'
                  }}
                >
                  ✓
                </span>
              )}

              {/* Original message bubble */}
              <span
                style={{
                  background: isUserMessage
                    ? 'linear-gradient(135deg, #bee3f8 0%, #63b3ed 100%)'
                    : 'linear-gradient(135deg, #c6f6d5 0%, #68d391 100%)',
                  color: '#1a202c',
                  borderRadius: isUserMessage
                    ? '18px 18px 4px 18px'
                    : '18px 18px 18px 4px',
                  padding: '10px 14px',
                  maxWidth: '100%',
                  minWidth: 0,
                  fontSize: '15px',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.15)',
                  wordBreak: 'break-word',
                  marginLeft: isSameSenderMargin(
                    messages,
                    m,
                    i,
                    user._id
                  ),
                  backdropFilter: 'blur(4px)',
                  transition: 'transform 0.2s ease-in-out'
                }}
              >
                {m.content}
              </span>
            </div>
          </MotionDiv>
        );
      })}
    </ScrollableFeed>
  );
};

export default ScrollableChat;
