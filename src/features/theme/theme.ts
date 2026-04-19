export type ThemeKey =
  | 'bg'
  | 'panel'
  | 'panelAlt'
  | 'text'
  | 'muted'
  | 'accent'
  | 'border'
  | 'danger'

export type ThemePalette = Record<ThemeKey, string>

export interface ThemeField {
  key: ThemeKey
  label: string
}

export interface ThemePreset {
  name: string
  palette: ThemePalette
}

export const THEME_STORAGE_KEY = 'gitcanvas.theme'

export const THEME_FIELDS: ThemeField[] = [
  { key: 'bg', label: '背景' },
  { key: 'panel', label: '面板' },
  { key: 'panelAlt', label: '次面板' },
  { key: 'text', label: '正文' },
  { key: 'muted', label: '弱文本' },
  { key: 'accent', label: '强调' },
  { key: 'border', label: '边框' },
  { key: 'danger', label: '警示' },
]

const ORIGINAL_THEME: ThemePalette = {
  bg: '#0b0d11',
  panel: '#11151b',
  panelAlt: '#171d25',
  text: '#eef4ee',
  muted: '#8c9aa5',
  accent: '#76f7bf',
  border: '#2d3843',
  danger: '#ff8f70',
}

export const DEFAULT_THEME: ThemePalette = {
  bg: '#05080a',
  panel: '#09110d',
  panelAlt: '#0d1713',
  text: '#d9ffe5',
  muted: '#78b090',
  accent: '#7effa4',
  border: '#1a3529',
  danger: '#ff7b68',
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    name: 'GitCanvas Original',
    palette: ORIGINAL_THEME,
  },
  {
    name: 'Phosphor',
    palette: DEFAULT_THEME,
  },
  {
    name: 'Amber CRT',
    palette: {
      bg: '#110b05',
      panel: '#171008',
      panelAlt: '#21160b',
      text: '#ffe2a6',
      muted: '#c59b57',
      accent: '#ffba4d',
      border: '#4b3415',
      danger: '#ff7965',
    },
  },
  {
    name: 'Ice Shell',
    palette: {
      bg: '#071016',
      panel: '#0b171f',
      panelAlt: '#10202a',
      text: '#dbf7ff',
      muted: '#74a6ba',
      accent: '#63dcff',
      border: '#1f4250',
      danger: '#ff7d96',
    },
  },
  {
    name: 'Nord',
    palette: {
      bg: '#2e3440',
      panel: '#3b4252',
      panelAlt: '#434c5e',
      text: '#e5e9f0',
      muted: '#81a1c1',
      accent: '#88c0d0',
      border: '#4c566a',
      danger: '#bf616a',
    },
  },
  {
    name: 'Dracula',
    palette: {
      bg: '#282a36',
      panel: '#303341',
      panelAlt: '#343746',
      text: '#f8f8f2',
      muted: '#6272a4',
      accent: '#ff79c6',
      border: '#44475a',
      danger: '#ff5555',
    },
  },
  {
    name: 'Ayu Dark',
    palette: {
      bg: '#0a0e14',
      panel: '#11151c',
      panelAlt: '#1b202a',
      text: '#b3b1ad',
      muted: '#7a8699',
      accent: '#ffcc66',
      border: '#253340',
      danger: '#f07178',
    },
  },
  {
    name: 'One Dark Pro',
    palette: {
      bg: '#282c34',
      panel: '#2c313c',
      panelAlt: '#313743',
      text: '#abb2bf',
      muted: '#7f848e',
      accent: '#61afef',
      border: '#3e4451',
      danger: '#e06c75',
    },
  },
  {
    name: 'Atom One Dark',
    palette: {
      bg: '#1f232b',
      panel: '#262b33',
      panelAlt: '#2d333d',
      text: '#abb2bf',
      muted: '#5c6370',
      accent: '#56b6c2',
      border: '#3b414d',
      danger: '#e06c75',
    },
  },
  {
    name: 'Quiet Light',
    palette: {
      bg: '#f5f5f5',
      panel: '#fbfbfb',
      panelAlt: '#efefef',
      text: '#333333',
      muted: '#6c7480',
      accent: '#0451a5',
      border: '#d4d4d4',
      danger: '#a31515',
    },
  },
  {
    name: 'Milkshake',
    palette: {
      bg: '#1a1320',
      panel: '#23192c',
      panelAlt: '#2d2238',
      text: '#ffeef9',
      muted: '#c4a4c9',
      accent: '#ff9de1',
      border: '#523963',
      danger: '#ff6f91',
    },
  },
  {
    name: 'Mint',
    palette: {
      bg: '#0f1414',
      panel: '#15201f',
      panelAlt: '#1b2c2a',
      text: '#dffaf2',
      muted: '#8db8ae',
      accent: '#72f1b8',
      border: '#305148',
      danger: '#ff7a90',
    },
  },
  {
    name: 'Tokyo Night',
    palette: {
      bg: '#1a1b26',
      panel: '#1f2335',
      panelAlt: '#24283b',
      text: '#c0caf5',
      muted: '#7aa2f7',
      accent: '#bb9af7',
      border: '#414868',
      danger: '#f7768e',
    },
  },
  {
    name: 'Gruvbox Dark',
    palette: {
      bg: '#282828',
      panel: '#32302f',
      panelAlt: '#3c3836',
      text: '#ebdbb2',
      muted: '#a89984',
      accent: '#fabd2f',
      border: '#504945',
      danger: '#fb4934',
    },
  },
  {
    name: 'Monokai',
    palette: {
      bg: '#272822',
      panel: '#2d2e27',
      panelAlt: '#34352e',
      text: '#f8f8f2',
      muted: '#a6a39a',
      accent: '#a6e22e',
      border: '#5b5d4e',
      danger: '#f92672',
    },
  },
  {
    name: 'Night Owl',
    palette: {
      bg: '#011627',
      panel: '#0b2034',
      panelAlt: '#10263d',
      text: '#d6deeb',
      muted: '#7fdbca',
      accent: '#82aaff',
      border: '#1d3b53',
      danger: '#ef5350',
    },
  },
  {
    name: 'Palenight',
    palette: {
      bg: '#292d3e',
      panel: '#2f3448',
      panelAlt: '#353c53',
      text: '#d0d0e0',
      muted: '#8796b0',
      accent: '#c792ea',
      border: '#444267',
      danger: '#f07178',
    },
  },
  {
    name: 'Solarized Dark',
    palette: {
      bg: '#002b36',
      panel: '#073642',
      panelAlt: '#0d4857',
      text: '#93a1a1',
      muted: '#657b83',
      accent: '#2aa198',
      border: '#23424c',
      danger: '#dc322f',
    },
  },
  {
    name: 'Solarized Light',
    palette: {
      bg: '#fdf6e3',
      panel: '#eee8d5',
      panelAlt: '#e5ddc7',
      text: '#586e75',
      muted: '#93a1a1',
      accent: '#268bd2',
      border: '#d6cfb9',
      danger: '#dc322f',
    },
  },
  {
    name: 'Catppuccin Mocha',
    palette: {
      bg: '#1e1e2e',
      panel: '#181825',
      panelAlt: '#313244',
      text: '#cdd6f4',
      muted: '#a6adc8',
      accent: '#89b4fa',
      border: '#45475a',
      danger: '#f38ba8',
    },
  },
]

export function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    return saved ? ({ ...DEFAULT_THEME, ...(JSON.parse(saved) as ThemePalette) }) : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

export function persistTheme(theme: ThemePalette) {
  localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme))
}

export function applyTheme(theme: ThemePalette) {
  const root = document.documentElement
  root.style.setProperty('--gc-bg', theme.bg)
  root.style.setProperty('--gc-panel', theme.panel)
  root.style.setProperty('--gc-panel-alt', theme.panelAlt)
  root.style.setProperty('--gc-text', theme.text)
  root.style.setProperty('--gc-muted', theme.muted)
  root.style.setProperty('--gc-accent', theme.accent)
  root.style.setProperty('--gc-border', theme.border)
  root.style.setProperty('--gc-danger', theme.danger)
}

export function isSamePalette(left: ThemePalette, right: ThemePalette) {
  return Object.entries(left).every(([key, value]) => right[key as ThemeKey] === value)
}
