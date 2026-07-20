import React from 'react';
import { ProductShell } from './components/ProductShell';
import { AdminRouter } from './pages/AdminPages';
import { AuthRouter } from './pages/AuthPages';
import { StudentRouter } from './pages/StudentPages';
import { TutorRouter } from './pages/TutorPages';
import { normalizeProductRoute, roleFromRoute } from './routes';
import { ProductStoreProvider, useProductStore } from './product-store';
import './product.css';

function ProductAppContent({ route, navigate }) {
  const normalizedRoute = normalizeProductRoute(route);
  const role = roleFromRoute(normalizedRoute);
  const { snapshot, hydrating } = useProductStore();
  if (role !== 'auth' && !snapshot.session.signedIn) return <AuthRouter route="auth/sign-in" navigate={navigate} />;
  if (role !== 'auth' && snapshot.session.role !== role) return <AccessBoundary expectedRole={role} actualRole={snapshot.session.role} navigate={navigate} />;
  if (role !== 'auth' && hydrating) return <WorkspaceLoading />;
  return role === 'auth' ? <AuthRouter route={normalizedRoute} navigate={navigate} /> : <ProductShell role={role} route={normalizedRoute} navigate={navigate}>
      {role === 'student' && <StudentRouter route={normalizedRoute} navigate={navigate} />}
      {role === 'tutor' && <TutorRouter route={normalizedRoute} navigate={navigate} />}
      {role === 'admin' && <AdminRouter route={normalizedRoute} navigate={navigate} />}
    </ProductShell>;
}

function WorkspaceLoading() {
  return <div className="product-app light auth-shell"><main><section className="workspace-loading" role="status" aria-live="polite"><span className="product-eyebrow">AURELIA</span><h1>Opening your learning space.</h1><p>Restoring your lessons, progress and permissions…</p><i aria-hidden="true" /></section></main></div>;
}

function AccessBoundary({ expectedRole, actualRole, navigate }) {
  const label = expectedRole === 'admin' ? 'admin workspace' : expectedRole === 'tutor' ? 'tutor workspace' : 'student workspace';
  const current = actualRole === 'admin' ? 'admin/overview' : actualRole === 'tutor' ? 'tutor/overview' : 'student/home';
  return <div className="product-app light auth-shell"><main><section className="auth-page access-boundary"><div><p className="product-eyebrow">WORKSPACE BOUNDARY</p><h1>This space belongs to your {actualRole} account.</h1><p>You tried to open the {label}. Switch workspace from your account menu or return to the space you are signed into.</p><button className="product-button" onClick={() => navigate(current)}>Return to my workspace</button></div></section></main></div>;
}

export function ProductApp({ route, navigate }) {
  return <ProductErrorBoundary navigate={navigate}><ProductStoreProvider><ProductAppContent route={route} navigate={navigate} /></ProductStoreProvider></ProductErrorBoundary>;
}

class ProductErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error('Aurelia product route failed', error); }
  render() {
    if (!this.state.error) return this.props.children;
    return <div className="product-app light auth-shell"><main><section className="auth-page access-boundary"><div><p className="product-eyebrow">AURELIA RECOVERY</p><h1>That learning space needs a refresh.</h1><p>Your local work is safe. Try the route again, or return to your workspace while we recover the view.</p><button className="product-button" onClick={() => this.setState({ error: null })}>Try again</button><button className="quiet-link" onClick={() => { this.setState({ error: null }); this.props.navigate('student/home'); }}>Return to workspace</button></div></section></main></div>;
  }
}
