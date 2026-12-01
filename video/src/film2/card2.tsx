import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeOutBack, clamp} from '../engine/util';

/** Плашки только на ключевых местах ролика про Цезаря. */
const KEEP = new Set(['THE PIRATES ARE LAUGHING', '38 DAYS', 'JULIUS CAESAR', '100 BCE', 'GAUL', 'ALESIA', '2 WALLS', '49 BCE', '"THE DIE IS CAST"', 'PHARSALUS', 'CLEOPATRA',
  '"VENI, VIDI, VICI"', '445 DAYS', 'THE IDES OF MARCH', '23 WOUNDS', '?', 'CROSS IT?', 'TURN AROUND?', 'LIKE  AND  SUBSCRIBE']);
export const Card: React.FC<{f: number; top: string; bottom?: string; pos?: 'top' | 'mid' | 'low'; out?: number; size?: number; dx?: number}> = ({f, top, bottom, pos = 'top', out = 9999, size = 96, dx = 0}) => {
  if (!KEEP.has(top)) return null;
  const k = easeOutBack(clamp((f + 2) / 9));
  const o = (1 - clamp((f - out) / 7)) * clamp((f + 3) / 4);
  const y = pos === 'top' ? 110 : pos === 'mid' ? 340 : 600;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: o}}>
      {pos === 'top' && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: 'linear-gradient(180deg, rgba(10,4,2,0.8) 0%, rgba(10,4,2,0.5) 55%, rgba(10,4,2,0) 100%)'}} />}
      <div style={{position: 'absolute', left: 80 + dx, right: 80 - dx, top: y, textAlign: 'center', transform: `scale(${0.84 + k * 0.16})`}}>
        <div style={{fontFamily: 'YihSerif', fontWeight: 900, fontSize: size, lineHeight: 1.02, color: '#FFE9BC', letterSpacing: 3, textShadow: '0 6px 0 #1a0a04, 0 0 40px rgba(10,4,2,0.95), 4px 4px 0 #1a0a04, -4px 4px 0 #1a0a04, 4px -4px 0 #1a0a04, -4px -4px 0 #1a0a04'}}>{top}</div>
        {bottom && <div style={{fontFamily: 'YihSerif', fontWeight: 800, fontStyle: 'italic', fontSize: Math.round(size * 0.5), marginTop: 10, color: '#FFC24A', textShadow: '0 4px 0 #1a0a04, 0 0 30px rgba(10,4,2,0.95), 3px 3px 0 #1a0a04, -3px 3px 0 #1a0a04'}}>{bottom}</div>}
      </div>
    </AbsoluteFill>
  );
};
