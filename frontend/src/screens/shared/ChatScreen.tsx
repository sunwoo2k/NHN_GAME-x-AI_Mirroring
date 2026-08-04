import React from 'react';
import { ChevronLeft, Video, PhoneOff, MoreHorizontal, Paperclip, Send } from 'lucide-react';
import type { ChatMessage } from '../../game/types';
import { ChatBubble } from '../../components/chat/ChatBubble';

export const ChatScreen: React.FC<{ initialMessages: ChatMessage[] }> = ({ initialMessages }) => (
  <div className="w-full h-full bg-[#e5ddd5] flex flex-col font-sans">
    <div className="bg-[#075e54] text-white p-4 flex items-center gap-4 shadow-md z-10">
      <button><ChevronLeft size={24} /></button>
      <div className="w-10 h-10 bg-neutral-300 rounded-full flex items-center justify-center overflow-hidden border-2 border-white/20">
        <span className="text-neutral-500 text-xs">Sophie</span>
      </div>
      <div className="flex-1">
        <h2 className="font-bold text-lg leading-tight">소피</h2>
        <span className="text-xs text-green-200">온라인</span>
      </div>
      <div className="flex gap-4">
        <Video size={20} />
        <PhoneOff size={20} className="rotate-90" />
        <MoreHorizontal size={20} />
      </div>
    </div>

    <div className="flex-1 overflow-y-auto p-4 bg-opacity-50">
      {initialMessages.map(msg => <ChatBubble key={msg.id} message={msg} />)}
    </div>

    <div className="bg-[#f0f0f0] p-3 flex items-center gap-2 z-10 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <button className="p-2 text-neutral-500 hover:text-neutral-700 transition-colors"><Paperclip size={24} /></button>
      <input type="text" placeholder="메시지를 입력하세요" className="flex-1 rounded-full px-4 py-2 border border-neutral-300 focus:outline-none focus:border-blue-500 bg-white text-neutral-800" />
      <button className="p-2 bg-[#128c7e] text-white rounded-full hover:bg-[#075e54] transition-colors"><Send size={20} className="ml-1" /></button>
    </div>
  </div>
);
