/**
 * Route enter transition (page-transition-animation skill): templates
 * remount on every navigation, so a single CSS enter animation on this
 * wrapper gives shelf → book → reader a consistent, interruptible
 * crossfade-rise — no FrozenRouter/AnimatePresence machinery, and the
 * global reduced-motion guard collapses it to an instant swap.
 */
export default function LocaleTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
