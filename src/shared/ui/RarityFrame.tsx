// RarityFrame — рамка редкости с цветом и интенсивностью эффектов (§15.2)

import React from 'react';

type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

interface RarityFrameProps {
  rarity: Rarity;
  className?: string;
  children?: React.ReactNode;
}

const rarityStyles: Record<Rarity, { border: string; shadow: string; bg: string }> = {
  common: { border: 'border-purple-200', shadow: 'shadow-purple-50/50', bg: 'bg-white' },
  rare: { border: 'border-green-300', shadow: 'shadow-green-100/50', bg: 'bg-white' },
  epic: { border: 'border-purple-400', shadow: 'shadow-purple-200/50', bg: 'bg-white' },
  legendary: { border: 'border-yellow-300', shadow: 'shadow-yellow-200/50', bg: 'bg-orange-50' },
};

export const RarityFrame: React.FC<RarityFrameProps> = ({ rarity, className, children }) => {
  const style = rarityStyles[rarity];
  return (
    <div className={`rounded-xl p-2 ${style.border} ${style.shadow} ${style.bg} ${className}`}>
      {children}
    </div>
  );
};

export const getRarityColor = (rarity: Rarity): string => {
  const colors: Record<Rarity, string> = {
    common: '#7fdcff',
    rare: '#83ffad',
    epic: '#da95ff',
    legendary: '#ffcf53',
  };
  return colors[rarity];
};
