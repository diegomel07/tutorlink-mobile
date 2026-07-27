// Tokens de diseño calcados 1:1 de index.css del proyecto web original.
export const colors = {
  ink: '#1B2A4A',
  inkSoft: '#3C4E73',
  paper: '#FAF7F0',
  paperCard: '#FFFFFF',
  line: '#E4DFD3',
  amber: '#E8A33D',
  amberSoft: '#FBEBD1',
  sage: '#5C8368',
  sageSoft: '#E4EEE4',
  sageHover: '#4D7358',
  coral: '#C9563F',
  coralSoft: '#F6E1DA',
  coralHover: '#F0D0C6',
};

export const radius = {
  sm: 7,
  md: 10,
  lg: 14,
};

// Familias de Google Fonts cargadas vía @expo-google-fonts/* en app/_layout.jsx.
// 'display' = Fraunces (títulos, igual que .display/h1/h2/h3 en la web).
// 'body' = Inter (texto general).
// 'mono' = JetBrainsMono (precios, fechas, badges .mono).
export const fonts = {
  display: 'Fraunces_600SemiBold',
  body: 'Inter_400Regular',
  bodySemiBold: 'Inter_600SemiBold',
  mono: 'JetBrainsMono_400Regular',
  monoBold: 'JetBrainsMono_700Bold',
};

export const statusColors = {
  PENDING: { bg: colors.amberSoft, fg: '#8A5F14' },
  CONFIRMED: { bg: colors.sageSoft, fg: colors.sage },
  CANCELLED: { bg: colors.coralSoft, fg: colors.coral },
  COMPLETED: { bg: '#EAE6F5', fg: '#5B4A9C' },
  RESCHEDULED: { bg: colors.amberSoft, fg: '#8A5F14' },
};
