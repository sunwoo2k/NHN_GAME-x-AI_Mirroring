import React from 'react';
import type { ChatMessage } from '../../game/types';

export const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isPlayer = message.sender === 'player';
  return (
    <div className={`flex w-full ${isPlayer ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[70%] p-3 rounded-2xl shadow-sm ${isPlayer ? 'bg-blue-600 text-white rounded-br-none' : 'bg-neutral-100 text-neutral-900 rounded-bl-none'}`}>
        {message.text}
        <div className={`text-xs mt-1 opacity-60 ${isPlayer ? 'text-right' : 'text-left'}`}>{message.time}</div>
      </div>
    </div>
  );
};
