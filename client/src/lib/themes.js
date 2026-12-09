/* Folder color themes. Full class names are kept literal so Tailwind can see them. */
export const folderThemes = {
  indigo: {
    gradient: 'from-indigo-500 to-blue-600',
    soft: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/20',
    text: 'text-indigo-300',
    bar: 'bg-indigo-400',
    glow: 'shadow-indigo-500/20',
  },
  violet: {
    gradient: 'from-violet-500 to-fuchsia-600',
    soft: 'bg-violet-500/15 text-violet-300 border-violet-400/20',
    text: 'text-violet-300',
    bar: 'bg-violet-400',
    glow: 'shadow-violet-500/20',
  },
  emerald: {
    gradient: 'from-emerald-500 to-teal-600',
    soft: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20',
    text: 'text-emerald-300',
    bar: 'bg-emerald-400',
    glow: 'shadow-emerald-500/20',
  },
  amber: {
    gradient: 'from-amber-400 to-orange-600',
    soft: 'bg-amber-500/15 text-amber-300 border-amber-400/20',
    text: 'text-amber-300',
    bar: 'bg-amber-400',
    glow: 'shadow-amber-500/20',
  },
  rose: {
    gradient: 'from-rose-500 to-pink-600',
    soft: 'bg-rose-500/15 text-rose-300 border-rose-400/20',
    text: 'text-rose-300',
    bar: 'bg-rose-400',
    glow: 'shadow-rose-500/20',
  },
  sky: {
    gradient: 'from-sky-500 to-blue-600',
    soft: 'bg-sky-500/15 text-sky-300 border-sky-400/20',
    text: 'text-sky-300',
    bar: 'bg-sky-400',
    glow: 'shadow-sky-500/20',
  },
  cyan: {
    gradient: 'from-cyan-400 to-teal-600',
    soft: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/20',
    text: 'text-cyan-300',
    bar: 'bg-cyan-400',
    glow: 'shadow-cyan-500/20',
  },
  orange: {
    gradient: 'from-orange-500 to-red-600',
    soft: 'bg-orange-500/15 text-orange-300 border-orange-400/20',
    text: 'text-orange-300',
    bar: 'bg-orange-400',
    glow: 'shadow-orange-500/20',
  },
};

export function themeFor(color) {
  return folderThemes[color] || folderThemes.indigo;
}

export const folderColorOptions = Object.keys(folderThemes);
