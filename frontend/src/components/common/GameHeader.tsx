import React from 'react';
import { Book, Home, Settings } from 'lucide-react';
import { IconButton } from './IconButton';
import { DayBadge } from './DayBadge';

export const GameHeader: React.FC<{day: number, theme?: 'dark' | 'light', openNotebook: () => void, goHome: () => void}> = ({ day, theme = 'dark', openNotebook, goHome }) => {
  if (day === 0) return null;
  return (
    <div className={`absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50 ${theme === 'light' ? 'text-neutral-800' : 'text-neutral-200'}`}>
      <DayBadge day={day} />
      <div className="flex gap-3">
        <IconButton icon={<Book size={20} />} onClick={openNotebook} />
        <IconButton icon={<Home size={20} />} onClick={goHome} />
        <IconButton icon={<Settings size={20} />} onClick={() => console.log('Settings clicked')} />
      </div>
    </div>
  );
};
