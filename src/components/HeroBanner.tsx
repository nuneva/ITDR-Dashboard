import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import { BootstrapIcon } from '../theme';

// Palette from portfolio
const P = {
  bg:         '#141410',
  bgWarm:     '#1C1A13',
  column:     '#22201A',
  columnEdge: '#2E2B22',
  gold:       '#D4C99A',
  goldBright: '#E2D8B0',
  goldDim:    'rgba(212,201,154,0.35)',
  cream:      '#E2D9C8',
  creamDim:   'rgba(226,217,200,0.55)',
  creamFaint: 'rgba(226,217,200,0.25)',
  glow:       'rgba(155,138,72,0.22)',
  glowWarm:   'rgba(120,105,50,0.15)',
  border:     'rgba(212,201,154,0.18)',
};

// Roman shield with warm palette
function ScutumIcon() {
  return (
    <svg width="110" height="130" viewBox="0 0 110 130" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M55 4 C20 4 8 30 8 65 C8 95 28 118 55 126 C82 118 102 95 102 65 C102 30 90 4 55 4Z"
        fill="url(#shieldGrad)"
        stroke="url(#rimGrad)"
        strokeWidth="2.5"
      />
      <path d="M10 62 Q55 55 100 62" stroke="url(#rimGrad)" strokeWidth="1.5" fill="none" opacity="0.45" />
      <path d="M55 6 L55 124" stroke="url(#rimGrad)" strokeWidth="2" opacity="0.35" />
      <circle cx="55" cy="65" r="14" fill="url(#bossGrad)" stroke={P.gold} strokeWidth="1.5" />
      <circle cx="55" cy="65" r="7" fill={P.gold} opacity="0.85" />
      <circle cx="22" cy="40" r="3" fill={P.gold} opacity="0.5" />
      <circle cx="88" cy="40" r="3" fill={P.gold} opacity="0.5" />
      <circle cx="22" cy="90" r="3" fill={P.gold} opacity="0.5" />
      <circle cx="88" cy="90" r="3" fill={P.gold} opacity="0.5" />
      <path
        d="M55 14 C26 14 16 36 16 65 C16 91 33 112 55 119 C77 112 94 91 94 65 C94 36 84 14 55 14Z"
        fill="none" stroke={P.gold} strokeWidth="1" opacity="0.22"
      />
      <defs>
        <linearGradient id="shieldGrad" x1="0" y1="0" x2="110" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#292519" />
          <stop offset="45%"  stopColor="#1E1B12" />
          <stop offset="100%" stopColor="#141210" />
        </linearGradient>
        <linearGradient id="rimGrad" x1="0" y1="0" x2="110" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#D4C485" />
          <stop offset="50%"  stopColor="#B8A870" />
          <stop offset="100%" stopColor="#7A6C38" />
        </linearGradient>
        <radialGradient id="bossGrad" cx="50%" cy="40%" r="60%">
          <stop offset="0%"   stopColor="#C8B468" />
          <stop offset="100%" stopColor="#6A5820" />
        </radialGradient>
      </defs>
    </svg>
  );
}

// Laurel wreath half
function LaurelHalf({ flip }: { flip?: boolean }) {
  return (
    <svg
      width="72" height="150" viewBox="0 0 80 160" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ opacity: 0.5, transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <path d="M70 80 Q50 60 30 40 Q20 30 25 15 Q35 25 40 40 Q45 55 60 70Z" fill="#5A5020" />
      <path d="M70 80 Q52 62 34 44 Q24 34 29 19" stroke={P.gold} strokeWidth="0.7" fill="none" />
      <path d="M70 80 Q48 68 28 52 Q16 42 18 26 Q30 34 36 50 Q42 66 58 76Z" fill="#4E4618" />
      <path d="M70 80 Q50 75 32 65 Q18 57 17 42 Q30 46 38 60 Q46 73 62 80Z" fill="#655C22" />
      <path d="M70 80 Q52 82 36 78 Q22 74 18 60 Q32 62 42 73 Q52 83 66 85Z" fill="#5A5020" />
      <path d="M70 80 Q54 90 40 92 Q26 93 20 80 Q34 79 46 87 Q56 93 68 92Z" fill="#4E4618" />
      <path d="M70 80 Q56 96 44 104 Q30 110 22 98 Q36 94 50 99 Q60 103 70 98Z" fill="#655C22" />
      <path d="M70 80 Q58 100 48 112 Q36 122 26 113 Q40 107 52 110 Q62 112 70 107Z" fill="#5A5020" />
      <path d="M70 80 Q60 104 52 120 Q42 132 30 126 Q44 118 56 120 Q65 121 70 116Z" fill="#4E4618" />
      <path d="M70 76 Q68 80 70 84" stroke={P.gold} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// Full column silhouette — matches portfolio style
function Column({ side }: { side: 'left' | 'right' }) {
  const flip = side === 'right';
  return (
    <svg
      width="140" height="260" viewBox="0 0 140 260" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        opacity: 0.45,
        transform: flip ? 'scaleX(-1)' : undefined,
        position: 'absolute',
        bottom: 0,
        [side]: 0,
        pointerEvents: 'none',
      }}
    >
      {/* Capital top slab */}
      <rect x="8" y="10" width="124" height="12" rx="1" fill={P.columnEdge} />
      {/* Capital echinus */}
      <path d="M14 22 Q70 36 126 22 L126 38 Q70 52 14 38Z" fill={P.column} stroke={P.columnEdge} strokeWidth="0.5" />
      {/* Shaft — tapered */}
      <path d="M22 52 L18 250 L122 250 L118 52Z" fill={P.column} />
      {/* Flute lines */}
      {[32, 45, 58, 71, 84, 97, 110].map((x, i) => (
        <line key={i}
          x1={x} y1="52"
          x2={x - 2} y2="248"
          stroke={P.columnEdge} strokeWidth="1.5" opacity="0.6"
        />
      ))}
      {/* Shaft highlight */}
      <path d="M22 52 L18 250 L30 250 L34 52Z" fill={P.columnEdge} opacity="0.4" />
      {/* Base */}
      <rect x="14" y="248" width="112" height="10" rx="1" fill={P.columnEdge} />
      <rect x="8"  y="255" width="124" height="5"  rx="1" fill={P.column} />
    </svg>
  );
}

export default function HeroBanner() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        minHeight: 210,
        overflow: 'hidden',
        borderRadius: 2,
        mb: 3,
        backgroundColor: '#0D2D2D',
        backgroundImage: `
          linear-gradient(to right, rgba(8,28,18,0.95) 0%, rgba(8,28,18,0.82) 40%, rgba(8,28,18,0.25) 70%, transparent 100%),
          url('/image 1.svg')
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        border: `1px solid ${P.border}`,
        boxShadow: `0 4px 40px rgba(0,0,0,0.55), inset 0 1px 0 ${P.goldDim}`,
      }}
    >

      {/* Top accent line */}
      <Box sx={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
        background: `linear-gradient(90deg, transparent 0%, ${P.gold} 25%, ${P.goldBright} 50%, ${P.gold} 75%, transparent 100%)`,
        opacity: 0.55,
      }} />

      {/* Content */}
      <Box sx={{
        position: 'relative', zIndex: 1,
        display: 'flex', alignItems: 'center',
        px: { xs: 3, md: 6 }, py: 3,
        gap: 3,
        minHeight: 210,
      }}>

        {/* Text */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* Overline */}
          <Typography sx={{
            fontSize: '0.62rem',
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: P.gold,
            mb: 0.75,
          }}>
            Identity Threat Intelligence
          </Typography>

          {/* Headline */}
          <Typography sx={{
            fontSize: { xs: '1.2rem', md: '1.5rem' },
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: '0.045em',
            textTransform: 'uppercase',
            color: P.cream,
            mb: 1,
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}>
            Fortify Your Identity Perimeter
          </Typography>

          {/* Body */}
          <Typography sx={{
            fontSize: '0.8rem',
            color: P.creamDim,
            lineHeight: 1.65,
            maxWidth: 460,
            mb: 2,
          }}>
            Detect compromised accounts, lateral movement, and privilege escalation across your entire identity estate — before the breach.
          </Typography>

          {/* CTAs */}
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <Button
              size="small"
              variant="contained"
              startIcon={<BootstrapIcon name="shield-check" size={13} />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.78rem',
                px: 2,
                py: 0.75,
                bgcolor: P.gold,
                color: '#12100A',
                border: `1px solid ${P.goldBright}`,
                boxShadow: `0 2px 14px rgba(212,201,154,0.25)`,
                '&:hover': {
                  bgcolor: P.goldBright,
                  boxShadow: `0 4px 20px rgba(212,201,154,0.38)`,
                },
              }}
            >
              Explore Now
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              startIcon={<BootstrapIcon name="book" size={13} />}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '0.78rem',
                px: 2,
                py: 0.75,
                color: P.gold,
                borderColor: '#A89E6E',
                '&:hover': {
                  borderColor: P.gold,
                  bgcolor: 'rgba(212,201,154,0.07)',
                  color: P.cream,
                },
              }}
            >
              Documentation
            </Button>
          </Box>
        </Box>

      </Box>

      {/* Dismiss */}
      <IconButton
        size="small"
        onClick={() => setDismissed(true)}
        sx={{
          position: 'absolute', top: 10, right: 12,
          color: P.gold,
          bgcolor: 'rgba(212,201,154,0.12)',
          border: `1px solid rgba(212,201,154,0.3)`,
          borderRadius: '6px',
          width: 28, height: 28,
          '&:hover': {
            color: P.cream,
            bgcolor: 'rgba(212,201,154,0.25)',
            borderColor: P.gold,
          },
        }}
      >
        <BootstrapIcon name="x-lg" size={12} />
      </IconButton>
    </Box>
  );
}
