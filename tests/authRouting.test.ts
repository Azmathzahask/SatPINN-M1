import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizePathname,
  resolveRouteState,
  VIEW_TO_ROUTE
} from '../src/services/routing';
import {
  DEMO_OPERATOR,
  signInOperator,
  validateCredentials
} from '../src/services/auth';

describe('Route resolution and authentication helpers', () => {
  it('normalizes trailing slashes cleanly', () => {
    assert.equal(normalizePathname('/'), '/');
    assert.equal(normalizePathname('/login/'), '/login');
    assert.equal(normalizePathname('/dashboard/'), '/dashboard');
  });

  it('serves landing page at / and redirects unauthenticated protected routes to /login', () => {
    assert.deepEqual(resolveRouteState('/', false), {
      route: '/',
      view: 'cockpit',
      shouldReplace: false
    });
    assert.deepEqual(resolveRouteState('/dashboard', false), {
      route: '/login',
      view: 'cockpit',
      shouldReplace: true
    });
    assert.deepEqual(resolveRouteState('/login', false), {
      route: '/login',
      view: 'cockpit',
      shouldReplace: false
    });
  });

  it('redirects authenticated users from /login to /dashboard and preserves / and existing screens', () => {
    assert.deepEqual(resolveRouteState('/login', true), {
      route: '/dashboard',
      view: 'cockpit',
      shouldReplace: true
    });
    assert.deepEqual(resolveRouteState('/', true), {
      route: '/',
      view: 'cockpit',
      shouldReplace: false
    });
    assert.deepEqual(resolveRouteState('/dashboard', true), {
      route: '/dashboard',
      view: 'cockpit',
      shouldReplace: false
    });
    assert.deepEqual(resolveRouteState('/standards', true), {
      route: '/standards',
      view: 'standards',
      shouldReplace: false
    });
    assert.deepEqual(resolveRouteState('/comms', true), {
      route: '/comms',
      view: 'comms',
      shouldReplace: false
    });
  });

  it('maps existing main views to URL routes', () => {
    assert.equal(VIEW_TO_ROUTE.cockpit, '/dashboard');
    assert.equal(VIEW_TO_ROUTE.standards, '/standards');
    assert.equal(VIEW_TO_ROUTE.comms, '/comms');
  });

  it('validates credentials and signs in demo operator cleanly', () => {
    assert.ok(validateCredentials('', 'secret'));
    assert.ok(validateCredentials('bad-email@', 'secret'));
    assert.ok(validateCredentials('ops@satpinn.aero', '123'));
    assert.equal(validateCredentials(DEMO_OPERATOR.email, DEMO_OPERATOR.password), null);

    const user = signInOperator(DEMO_OPERATOR.email, DEMO_OPERATOR.password, false);
    assert.equal(user.email, DEMO_OPERATOR.email);
    assert.equal(user.operatorName, DEMO_OPERATOR.operatorName);
    assert.equal(user.callsign, DEMO_OPERATOR.callsign);
  });
});
