/**
 * GroundlyX Color Palette
 * Centralized color definitions for consistent theming
 */

export const colors = {
  // Background
  background: {
    primary: '#0B0F14', // Dark base background
    secondary: '#1A1F2E',
    tertiary: '#252A3A',
  },

  // Primary accent
  primary: {
    main: '#00FF7F', // Neon green
    light: '#33FF99',
    dark: '#00CC66',
    glow: 'rgba(0, 255, 127, 0.3)',
  },

  // Text
  text: {
    primary: '#FFFFFF',
    secondary: '#9CABBA', // Muted gray
    tertiary: '#666666',
    disabled: '#444444',
  },

  // Status colors
  error: {
    main: '#FF4444',
    light: '#FF6666',
    dark: '#CC0000',
    soft: 'rgba(255, 68, 68, 0.2)',
  },

  success: {
    main: '#00FF7F', // Neon green
    light: '#33FF99',
    glow: 'rgba(0, 255, 127, 0.3)',
  },

  warning: {
    main: '#FFA500',
    light: '#FFB733',
  },

  // UI Elements
  border: {
    primary: 'rgba(0, 255, 127, 0.3)',
    secondary: 'rgba(255, 255, 255, 0.1)',
    focus: '#00FF7F',
  },

  // Glassmorphism
  glass: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(255, 255, 255, 0.1)',
    blur: 'rgba(0, 0, 0, 0.2)',
  },

  // Card
  card: {
    background: 'rgba(0, 255, 127, 0.1)',
    border: 'rgba(0, 255, 127, 0.3)',
    selected: 'rgba(0, 255, 127, 0.2)',
  },
};

export default colors;

