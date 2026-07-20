import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { roleNavigation, studentProfile } from '../product-model';
import { useProductStore } from '../product-store';

export function ProductShell({ role, route, navigate, children }) {
  const { snapshot, actions } = useProductStore();
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return window.localStorage.getItem('aurelia-theme') === 'dark' ? 'dark' : 'light';
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' ? true : navigator.onLine);
  const nav = roleNavigation[role] || roleNavigation.student;
  const searchResults = nav.filter(([path, label]) => `${label} ${path}`.toLowerCase().includes(searchQuery.toLowerCase()));
  useEffect(() => { if (typeof window !== 'undefined') window.localStorage.setItem('aurelia-theme', theme); }, [theme]);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => { window.removeEventListener('online', goOnline); window.removeEventListener('offline', goOffline); };
  }, []);

  return <div className={`product-app ${theme}`}>
    <a className="product-skip" href="#product-main">Skip to content</a>
    <header className="product-nav">
      <button className="product-brand" onClick={() => navigate('home')} aria-label="Back to Aurelia landing page">
        <span>A</span><b>AURELIA</b><small>{role === 'student' ? 'VCE METHODS' : role.toUpperCase()}</small>
      </button>
      <nav className={menuOpen ? 'open' : ''} aria-label={`${role} navigation`}>
        {nav.map(([path, label]) => <button key={path} className={route === path || route.startsWith(`${path}/`) ? 'active' : ''} onClick={() => { navigate(path); setMenuOpen(false); }}>{label}</button>)}
      </nav>
      <div className="product-nav-actions">
        <button className="icon-action search-action" onClick={() => { setSearchOpen(!searchOpen); setAccountOpen(false); }} aria-label="Search" aria-expanded={searchOpen}><Search /></button>
        <button className="icon-action" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle theme">{theme === 'light' ? <Moon /> : <Sun />}</button>
        <button className="role-avatar" onClick={() => setAccountOpen(!accountOpen)} aria-expanded={accountOpen} aria-label="Open account menu">{role === 'student' ? (snapshot.session?.profile?.initials || studentProfile.initials) : role === 'tutor' ? (snapshot.session?.profile?.initials || 'SP') : (snapshot.session?.profile?.initials || 'AD')}<ChevronDown /></button>
        <button className="mobile-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        {searchOpen && <div className="search-panel"><label><Search /><input autoFocus value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="Search your workspace" /></label>{searchResults.length ? searchResults.map(([path, label]) => <button key={path} onClick={() => { navigate(path); setSearchOpen(false); setSearchQuery(''); }}><span>{label}</span><small>{path.split('/').slice(1).join(' · ')}</small><ArrowRight /></button>) : <p>No destinations match that search.</p>}</div>}
        {accountOpen && <div className="account-menu"><span>WORKSPACE</span><button className={role === 'student' ? 'active' : ''} onClick={() => { setAccountOpen(false); actions.signIn({ role: 'student' }); navigate('student/home'); }}>Student</button><button className={role === 'tutor' ? 'active' : ''} onClick={() => { setAccountOpen(false); actions.signIn({ role: 'tutor' }); navigate('tutor/overview'); }}>Tutor</button><button className={role === 'admin' ? 'active' : ''} onClick={() => { setAccountOpen(false); actions.signIn({ role: 'admin' }); navigate('admin/overview'); }}>Admin</button><i /><button onClick={() => { setAccountOpen(false); navigate(`${role}/settings`); }}>Settings</button><button onClick={() => { setAccountOpen(false); actions.signOut(); navigate('auth/sign-in'); }}>Sign out</button></div>}
      </div>
    </header>
    {!online && <div className="offline-notice" role="status"><span>Offline mode</span><small>Your work is saved on this device and will sync when you reconnect.</small></div>}
    <main id="product-main" className="product-main">{children}</main>
  </div>;
}

export function AuthShell({ children, navigate }) {
  return <div className="product-app light auth-shell"><header className="auth-nav"><button className="product-brand" onClick={() => navigate('home')}><span>A</span><b>AURELIA</b></button><button className="quiet-link" onClick={() => navigate('home')}><ArrowLeft /> Back to Aurelia</button></header><main>{children}</main></div>;
}

export function PageHeading({ eyebrow, title, description, action }) {
  return <header className="page-heading"><div><p className="product-eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</header>;
}

export function SectionHeading({ eyebrow, title, aside }) {
  return <header className="product-section-heading"><div>{eyebrow && <p className="product-eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>{aside && <span>{aside}</span>}</header>;
}

export function ProgressBar({ value, label }) {
  return <div className="product-progress" aria-label={label || `${value}% complete`}><i><em style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></i>{label && <span>{label}</span>}</div>;
}

export function Status({ children, tone = 'neutral' }) {
  return <span className={`product-status ${tone}`}>{children}</span>;
}

export function PrimaryButton({ children, onClick, quiet = false, disabled = false }) {
  return <button className={quiet ? 'product-button quiet' : 'product-button'} onClick={onClick} disabled={disabled}>{children}</button>;
}

/**
 * Every unfinished page should use this pattern rather than filler lorem ipsum.
 * It tells the next model exactly what outcome, data and edge states to build.
 */
export function BuildBrief({ title, outcome, data, states }) {
  return null;
}
