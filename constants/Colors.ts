// Theme colors for the scaffold (tabs) routes — kept in sync with the
// WarmEarth tokens in src/theme/tokens.ts so the template screens don't
// flash cold neutral before the BO-themed onboarding lands.

const tintWarm = '#a07259';  // BO.primary (terracotta)
const tintCream = '#f6e9d6'; // BO surface-on-dark

export default {
  light: {
    text: '#291f19',         // BO.text
    background: '#f0dcc4',   // BO.bg (sandstone)
    tint: tintWarm,
    tabIconDefault: '#8a7565', // BO.textTer
    tabIconSelected: tintWarm,
  },
  dark: {
    text: '#f6e9d6',
    background: '#291f19',   // BO.text inverted
    tint: tintCream,
    tabIconDefault: '#8a7565',
    tabIconSelected: tintCream,
  },
};
