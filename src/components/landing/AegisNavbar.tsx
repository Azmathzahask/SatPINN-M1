import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { AegisLogo } from './AegisLogo';

interface AegisNavbarProps {
  isAuthenticated: boolean;
  onNavigateMissionControl: () => void;
  onNavigateLogin: () => void;
}

const SECTION_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#invisible-threat' },
  { label: 'Technology', href: '#intelligence' },
  { label: 'How It Works', href: '#workflow' },
  { label: 'Results', href: '#results' }
];

export const AegisNavbar: React.FC<AegisNavbarProps> = ({
  isAuthenticated,
  onNavigateMissionControl,
  onNavigateLogin
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-6 pointer-events-none">
      <nav
        aria-label="Primary Navigation"
        className={`pointer-events-auto max-w-6xl mx-auto rounded-2xl transition-all duration-300 ${
          scrolled
            ? 'bg-[#040814]/82 backdrop-blur-2xl border border-cyan-500/25 shadow-[0_12px_40px_-12px_rgba(6,182,212,0.28)]'
            : 'bg-[#040814]/45 backdrop-blur-xl border border-white/10'
        }`}
      >
        <div className="px-4 sm:px-5 h-15 flex items-center justify-between gap-4">
          {/* Mission Aegis Logo */}
          <a
            href="#hero"
            onClick={e => handleAnchorClick(e, '#hero')}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <AegisLogo className="w-9 h-9 transition-transform duration-300 group-hover:scale-105" />
            <div className="leading-none">
              <span className="font-orbitron font-bold text-sm tracking-[0.14em] text-white block">
                MISSION AEGIS
              </span>
              <span className="font-space text-[10px] tracking-[0.2em] text-cyan-300/80 uppercase block mt-0.5">
                Predict &middot; Protect &middot; Prolong
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1">
            {SECTION_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={e => handleAnchorClick(e, link.href)}
                className="px-3 py-1.5 rounded-lg text-xs font-space font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right Action Links: Mission Control & Login */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onNavigateMissionControl}
              className="px-3.5 py-1.5 rounded-xl text-xs font-space font-medium text-cyan-200 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>Mission Control</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onNavigateLogin}
              className="px-3.5 py-1.5 rounded-xl text-xs font-space font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 shadow-[0_0_20px_-4px_rgba(34,211,238,0.6)] transition-all cursor-pointer"
            >
              {isAuthenticated ? 'Dashboard' : 'Login'}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(prev => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-xl text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 px-4 py-4 flex flex-col gap-1.5 bg-[#040814]/95 rounded-b-2xl">
            {SECTION_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={e => handleAnchorClick(e, link.href)}
                className="px-3 py-2 rounded-xl text-sm font-space text-slate-200 hover:bg-white/5 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-3 mt-1 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateMissionControl();
                }}
                className="py-2 px-3 rounded-xl text-xs font-space font-medium text-cyan-200 bg-cyan-500/10 border border-cyan-400/30 cursor-pointer"
              >
                Mission Control
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateLogin();
                }}
                className="py-2 px-3 rounded-xl text-xs font-space font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-500 cursor-pointer"
              >
                {isAuthenticated ? 'Dashboard' : 'Login'}
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
