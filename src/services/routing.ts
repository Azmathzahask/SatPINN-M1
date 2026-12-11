import type { MainView } from '../components/Navigation';

export type AppRoute = '/' | '/login' | '/dashboard' | '/standards' | '/comms';

export const VIEW_TO_ROUTE: Record<MainView, Exclude<AppRoute, '/' | '/login'>> = {
  cockpit: '/dashboard',
  standards: '/standards',
  comms: '/comms'
};

export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export function resolveRouteState(
  pathname: string,
  isAuthenticated: boolean
): { route: AppRoute; view: MainView; shouldReplace: boolean } {
  const normalized = normalizePathname(pathname);

  if (normalized === '/') {
    return {
      route: '/',
      view: 'cockpit',
      shouldReplace: false
    };
  }

  if (!isAuthenticated) {
    return {
      route: '/login',
      view: 'cockpit',
      shouldReplace: normalized !== '/login'
    };
  }

  switch (normalized) {
    case '/standards':
      return { route: '/standards', view: 'standards', shouldReplace: false };
    case '/comms':
      return { route: '/comms', view: 'comms', shouldReplace: false };
    case '/dashboard':
      return { route: '/dashboard', view: 'cockpit', shouldReplace: false };
    case '/login':
    default:
      return { route: '/dashboard', view: 'cockpit', shouldReplace: true };
  }
}
