import React from 'react';

export const IconButton: React.FC<{icon: React.ReactNode, onClick: () => void}> = ({ icon, onClick }) => (
  <button
    onClick={onClick}
    className="p-3 bg-neutral-800/80 hover:bg-neutral-700 backdrop-blur-sm rounded-full text-white transition-all shadow-md active:scale-95 focus:outline-none focus:ring-2 focus:ring-neutral-500"
  >
    {icon}
  </button>
);
