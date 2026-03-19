import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { BootstrapIcon } from '../theme';
import { useAppContext, LANGUAGES } from '../context/AppContext';

export default function TopBar() {
  const theme = useTheme();
  const { themeMode, toggleTheme, language, setLanguage } = useAppContext();
  const [langAnchor, setLangAnchor] = useState<null | HTMLElement>(null);

  const isDark = themeMode === 'dark';
  const borderColor = 'rgba(255,255,255,0.06)';
  const bgColor = '#0D2D2D';
  const textMuted = '#D4C99A';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: bgColor,
        borderBottom: `1px solid ${borderColor}`,
        zIndex: theme.zIndex.appBar,
      }}
    >
      <Toolbar sx={{ minHeight: '64px !important', px: { xs: 1.5, sm: 3 }, display: 'flex', alignItems: 'center' }}>

        {/* Title — flex center, shrinks and hides on small screens */}
        <Typography
          variant="subtitle2"
          sx={{
            flex: 1,
            textAlign: 'center',
            fontFamily: 'Georgia, serif',
            fontWeight: 700,
            textTransform: 'uppercase',
            fontSize: { sm: '0.75rem', md: '0.875rem', lg: '0.95rem' },
            letterSpacing: { sm: '0.08em', md: '0.13em', lg: '0.18em' },
            color: 'rgba(212,201,154,0.85)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: { xs: 'none', sm: 'block' },
            mx: 1,
          }}
        >
          Identity Threat Detection and Response
        </Typography>

        {/* Right side actions */}
        <Stack direction="row" alignItems="center" gap={0.5} sx={{ ml: { xs: 'auto', sm: 0 }, flexShrink: 0 }}>

        {/* Resources — icon only on small, text on md+ */}
        <Tooltip title="Resources">
          <Button
            href="#"
            size="small"
            startIcon={<BootstrapIcon name="book" size={14} />}
            sx={{
              textTransform: 'none',
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: textMuted,
              minWidth: 0,
              '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
              '& .MuiButton-startIcon': { mr: { xs: 0, md: 0.5 } },
            }}
          >
            <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>Resources</Box>
          </Button>
        </Tooltip>

        {/* Support — icon only on small, text on md+ */}
        <Tooltip title="Support">
          <Button
            href="#"
            size="small"
            startIcon={<BootstrapIcon name="question-circle" size={14} />}
            sx={{
              textTransform: 'none',
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: textMuted,
              minWidth: 0,
              '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
              '& .MuiButton-startIcon': { mr: { xs: 0, md: 0.5 } },
            }}
          >
            <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>Support</Box>
          </Button>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1.25, borderColor }} />

        {/* Language picker */}
        <Tooltip title="Change language">
          <Button
            size="small"
            onClick={(e) => setLangAnchor(e.currentTarget)}
            endIcon={<Box component="span" sx={{ display: { xs: 'none', sm: 'flex' } }}><BootstrapIcon name="chevron-down" size={11} /></Box>}
            sx={{
              textTransform: 'none',
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: textMuted,
              gap: 0.5,
              minWidth: 0,
              px: { xs: 0.5, sm: 1 },
              '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
            }}
          >
            <span style={{ fontSize: '1rem', lineHeight: 1 }}>{language.flag}</span>
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{language.label}</Box>
          </Button>
        </Tooltip>

        <Menu
          anchorEl={langAnchor}
          open={Boolean(langAnchor)}
          onClose={() => setLangAnchor(null)}
          PaperProps={{ elevation: 3, sx: { mt: 1, minWidth: 160, bgcolor: bgColor, border: `1px solid ${borderColor}` } }}
        >
          {LANGUAGES.map((lang) => (
            <MenuItem
              key={lang.code}
              selected={lang.code === language.code}
              onClick={() => { setLanguage(lang); setLangAnchor(null); }}
              sx={{ fontSize: '0.8125rem', gap: 1.5, color: textMuted }}
            >
              <span style={{ fontSize: '1.1rem' }}>{lang.flag}</span>
              <Typography variant="body2" sx={{ color: textMuted }}>{lang.label}</Typography>
            </MenuItem>
          ))}
        </Menu>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1.25, borderColor }} />

        {/* Theme toggle */}
        <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          <IconButton
            size="small"
            onClick={toggleTheme}
            sx={{
              color: textMuted,
              '&:hover': { color: 'primary.main', bgcolor: 'transparent' },
            }}
          >
            <BootstrapIcon name={isDark ? 'sun-fill' : 'moon-fill'} size={16} />
          </IconButton>
        </Tooltip>

        </Stack>
      </Toolbar>
    </AppBar>
  );
}
