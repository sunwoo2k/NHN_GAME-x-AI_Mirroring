import React from 'react';
import { Video, MicOff, PhoneOff } from 'lucide-react';

export const VideoCallScreen: React.FC = () => (
  <div className="w-full h-full bg-neutral-900 relative overflow-hidden flex flex-col">
    {/* Main Video Area (Sophie) */}
    <div className="flex-1 relative flex items-center justify-center bg-neutral-800 border-b border-neutral-700">
      <div className="absolute inset-0 bg-neutral-900 opacity-50"></div>
      <div className="text-neutral-600 flex flex-col items-center gap-4">
        <Video size={64} className="opacity-20" />
        <span className="font-mono text-xl tracking-widest opacity-40">CONNECTING...</span>
      </div>

      <div className="absolute top-6 right-6 w-48 h-64 bg-neutral-900 border-2 border-neutral-600 rounded-lg shadow-xl overflow-hidden flex items-center justify-center z-10">
        <span className="text-neutral-600">내 카메라</span>
      </div>

      <div className="absolute top-6 left-6 flex items-center gap-4 text-white z-10">
        <span className="px-3 py-1 bg-black/60 rounded-full flex items-center gap-2 text-sm font-mono backdrop-blur-sm border border-neutral-700">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div> 03:42
        </span>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-black/60 px-8 py-4 rounded-full backdrop-blur-md border border-neutral-700 z-10">
        <button className="p-4 bg-neutral-700 hover:bg-neutral-600 rounded-full text-white transition-colors"><MicOff size={24} /></button>
        <button className="p-4 bg-red-600 hover:bg-red-700 rounded-full text-white transition-colors shadow-[0_0_15px_rgba(220,38,38,0.5)]"><PhoneOff size={24} /></button>
      </div>
    </div>
  </div>
);
