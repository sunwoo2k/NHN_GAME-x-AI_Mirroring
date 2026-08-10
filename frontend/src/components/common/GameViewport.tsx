import React from 'react';

export const GameViewport: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => (
  <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-black">
    <main
      className="relative overflow-hidden bg-black font-sans shadow-2xl"
      style={{
        width: 'min(100vw, calc(100vh * 16 / 9))',
        height: 'min(100vh, calc(100vw * 9 / 16))',
      }}
    >
      {children}
    </main>
  </div>
);
