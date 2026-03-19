import React from "react";

export interface BootstrapIconProps {
  /** Icon name from Bootstrap Icons (e.g., "house", "person", "gear") */
  name: string;
  /** Icon size - can be a number (pixels) or CSS value */
  size?: number | string;
  /** Icon color - defaults to currentColor */
  color?: string;
  /** Additional CSS class names */
  className?: string;
  /** Accessible label for screen readers */
  "aria-label"?: string;
  /** Click handler */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Additional inline styles */
  style?: React.CSSProperties;
}

/**
 * BootstrapIcon - A wrapper for Bootstrap Icons that makes them easy to use in React.
 *
 * Browse all icons at: https://icons.getbootstrap.com/
 *
 * @example
 * ```tsx
 * import { BootstrapIcon } from '@beyond-identity/machina-design-theme';
 *
 * // Basic usage
 * <BootstrapIcon name="house" />
 *
 * // With size and color
 * <BootstrapIcon name="person-fill" size={24} color="#6366F1" />
 *
 * // In a button
 * <Button startIcon={<BootstrapIcon name="send" />}>Send</Button>
 * ```
 */
export function BootstrapIcon({
  name,
  size = "1em",
  color = "currentColor",
  className = "",
  "aria-label": ariaLabel,
  onClick,
  style,
  ...props
}: BootstrapIconProps) {
  const iconClass = `bi bi-${name}`;

  const combinedStyle: React.CSSProperties = {
    fontSize: typeof size === "number" ? `${size}px` : size,
    color,
    lineHeight: 1,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    ...style,
  };

  return (
    <i
      className={`${iconClass} ${className}`.trim()}
      style={combinedStyle}
      aria-label={ariaLabel}
      aria-hidden={!ariaLabel}
      role={ariaLabel ? "img" : undefined}
      onClick={onClick}
      {...props}
    />
  );
}

// Common icon presets for convenience
export const Icons = {
  // Navigation
  Home: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="house" {...props} />
  ),
  HomeFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="house-fill" {...props} />
  ),
  House: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="house" {...props} />
  ),
  HouseFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="house-fill" {...props} />
  ),
  Menu: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="list" {...props} />
  ),
  Search: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="search" {...props} />
  ),
  Settings: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="gear" {...props} />
  ),
  SettingsFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="gear-fill" {...props} />
  ),
  Layout: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="layout-sidebar" {...props} />
  ),
  LayoutFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="layout-sidebar-inset" {...props} />
  ),

  // Actions
  Add: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="plus-lg" {...props} />
  ),
  Remove: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="dash-lg" {...props} />
  ),
  Close: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="x-lg" {...props} />
  ),
  Check: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="check-lg" {...props} />
  ),
  Edit: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="pencil" {...props} />
  ),
  Delete: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="trash" {...props} />
  ),
  DeleteFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="trash-fill" {...props} />
  ),
  Copy: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="clipboard" {...props} />
  ),
  Download: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="download" {...props} />
  ),
  Upload: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="upload" {...props} />
  ),
  Share: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="share" {...props} />
  ),
  Send: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="send" {...props} />
  ),
  SendFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="send-fill" {...props} />
  ),

  // User
  Person: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="person" {...props} />
  ),
  PersonFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="person-fill" {...props} />
  ),
  PersonBadge: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="person-badge" {...props} />
  ),
  PersonBadgeFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="person-badge-fill" {...props} />
  ),
  People: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="people" {...props} />
  ),
  PeopleFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="people-fill" {...props} />
  ),

  // Status
  CheckCircle: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="check-circle" {...props} />
  ),
  CheckCircleFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="check-circle-fill" {...props} />
  ),
  XCircle: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="x-circle" {...props} />
  ),
  XCircleFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="x-circle-fill" {...props} />
  ),
  ExclamationCircle: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="exclamation-circle" {...props} />
  ),
  ExclamationCircleFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="exclamation-circle-fill" {...props} />
  ),
  InfoCircle: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="info-circle" {...props} />
  ),
  InfoCircleFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="info-circle-fill" {...props} />
  ),
  QuestionCircle: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="question-circle" {...props} />
  ),

  // Communication
  Bell: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="bell" {...props} />
  ),
  BellFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="bell-fill" {...props} />
  ),
  Envelope: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="envelope" {...props} />
  ),
  EnvelopeFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="envelope-fill" {...props} />
  ),
  Chat: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="chat" {...props} />
  ),
  ChatFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="chat-fill" {...props} />
  ),

  // Security
  Lock: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="lock" {...props} />
  ),
  LockFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="lock-fill" {...props} />
  ),
  Unlock: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="unlock" {...props} />
  ),
  UnlockFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="unlock-fill" {...props} />
  ),
  Shield: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="shield" {...props} />
  ),
  ShieldFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="shield-fill" {...props} />
  ),
  ShieldCheck: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="shield-check" {...props} />
  ),
  ShieldLock: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="shield-lock" {...props} />
  ),
  Key: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="key" {...props} />
  ),
  KeyFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="key-fill" {...props} />
  ),
  Fingerprint: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="fingerprint" {...props} />
  ),

  // Arrows
  ArrowUp: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="arrow-up" {...props} />
  ),
  ArrowDown: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="arrow-down" {...props} />
  ),
  ArrowLeft: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="arrow-left" {...props} />
  ),
  ArrowRight: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="arrow-right" {...props} />
  ),
  ChevronUp: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="chevron-up" {...props} />
  ),
  ChevronDown: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="chevron-down" {...props} />
  ),
  ChevronLeft: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="chevron-left" {...props} />
  ),
  ChevronRight: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="chevron-right" {...props} />
  ),

  // UI
  Eye: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="eye" {...props} />
  ),
  EyeFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="eye-fill" {...props} />
  ),
  EyeSlash: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="eye-slash" {...props} />
  ),
  EyeSlashFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="eye-slash-fill" {...props} />
  ),
  Star: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="star" {...props} />
  ),
  StarFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="star-fill" {...props} />
  ),
  Heart: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="heart" {...props} />
  ),
  HeartFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="heart-fill" {...props} />
  ),
  Bookmark: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="bookmark" {...props} />
  ),
  BookmarkFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="bookmark-fill" {...props} />
  ),
  Filter: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="funnel" {...props} />
  ),
  FilterFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="funnel-fill" {...props} />
  ),
  Sort: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="sort-down" {...props} />
  ),

  // Media
  Play: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="play" {...props} />
  ),
  PlayFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="play-fill" {...props} />
  ),
  Pause: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="pause" {...props} />
  ),
  PauseFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="pause-fill" {...props} />
  ),
  Stop: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="stop" {...props} />
  ),
  StopFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="stop-fill" {...props} />
  ),

  // Files & Folders
  File: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="file-earmark" {...props} />
  ),
  FileFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="file-earmark-fill" {...props} />
  ),
  Folder: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="folder" {...props} />
  ),
  FolderFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="folder-fill" {...props} />
  ),
  Image: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="image" {...props} />
  ),
  ImageFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="image-fill" {...props} />
  ),

  // Misc
  Calendar: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="calendar" {...props} />
  ),
  CalendarFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="calendar-fill" {...props} />
  ),
  Clock: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="clock" {...props} />
  ),
  ClockFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="clock-fill" {...props} />
  ),
  Link: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="link-45deg" {...props} />
  ),
  Globe: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="globe" {...props} />
  ),
  Cloud: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="cloud" {...props} />
  ),
  CloudFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="cloud-fill" {...props} />
  ),
  Database: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="database" {...props} />
  ),
  DatabaseFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="database-fill" {...props} />
  ),
  Code: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="code-slash" {...props} />
  ),
  Terminal: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="terminal" {...props} />
  ),
  TerminalFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="terminal-fill" {...props} />
  ),

  // Theme
  Sun: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="sun" {...props} />
  ),
  SunFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="sun-fill" {...props} />
  ),
  Moon: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="moon" {...props} />
  ),
  MoonFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="moon-fill" {...props} />
  ),

  // More actions
  ThreeDots: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="three-dots" {...props} />
  ),
  ThreeDotsVertical: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="three-dots-vertical" {...props} />
  ),
  Grip: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="grip-vertical" {...props} />
  ),
  Refresh: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="arrow-clockwise" {...props} />
  ),
  ExternalLink: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="box-arrow-up-right" {...props} />
  ),
  Logout: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="box-arrow-right" {...props} />
  ),
  BoxArrowRight: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="box-arrow-right" {...props} />
  ),
  Login: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="box-arrow-in-right" {...props} />
  ),

  // Charts & Data
  BarChart: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="bar-chart" {...props} />
  ),
  BarChartLine: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="bar-chart-line" {...props} />
  ),
  GraphUp: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="graph-up" {...props} />
  ),
  PieChart: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="pie-chart" {...props} />
  ),

  // Documents
  Book: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="book" {...props} />
  ),
  BookFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="book-fill" {...props} />
  ),
  Journal: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="journal" {...props} />
  ),
  FileText: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="file-text" {...props} />
  ),

  // Misc UI
  Rocket: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="rocket" {...props} />
  ),
  RocketFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="rocket-takeoff-fill" {...props} />
  ),
  Grid: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="grid" {...props} />
  ),
  GridFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="grid-fill" {...props} />
  ),
  Layers: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="layers" {...props} />
  ),
  LayersFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="layers-fill" {...props} />
  ),
  Box: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="box" {...props} />
  ),
  BoxFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="box-fill" {...props} />
  ),
  Palette: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="palette" {...props} />
  ),
  PaletteFill: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="palette-fill" {...props} />
  ),
  Magic: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="magic" {...props} />
  ),
  Speedometer: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="speedometer2" {...props} />
  ),
  Tools: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="tools" {...props} />
  ),
  Wrench: (props: Omit<BootstrapIconProps, "name">) => (
    <BootstrapIcon name="wrench" {...props} />
  ),
} as const;
