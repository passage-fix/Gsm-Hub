import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import Home from './pages/Home.jsx';
import StateMessage from './components/StateMessage.jsx';

// Pages other than the home page are loaded only when someone visits them,
// so the first download is smaller and the home page appears sooner.
const Services = lazy(() => import('./pages/Services.jsx'));
const Inventory = lazy(() => import('./pages/Inventory.jsx'));
const ImeiService = lazy(() => import('./pages/ImeiService.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const Wallet = lazy(() => import('./pages/Wallet.jsx'));
const Orders = lazy(() => import('./pages/Orders.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  return (
    <Suspense fallback={<StateMessage>Loading…</StateMessage>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="services" element={<Services />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="account" element={<Account />} />
          <Route
            path="wallet"
            element={
              <RequireAuth>
                <Wallet />
              </RequireAuth>
            }
          />
          <Route
            path="orders"
            element={
              <RequireAuth>
                <Orders />
              </RequireAuth>
            }
          />
          <Route path="login" element={<Navigate to="/account" replace />} />
          <Route path="register" element={<Navigate to="/account?mode=register" replace />} />
          <Route
            path="imei"
            element={
              <RequireAuth>
                <ImeiService />
              </RequireAuth>
            }
          />
          <Route
            path="admin"
            element={
              <RequireAuth role="admin">
                <Admin />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
