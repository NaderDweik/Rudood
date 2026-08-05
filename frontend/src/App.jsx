import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { DirectionProvider } from '@radix-ui/react-direction'
import { useLanguage } from './i18n/useLanguage'
import { TooltipRoot } from './components/ui/ClayTooltip'
import { ToastProvider } from './components/ui/Toast'
import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'
import GuestRoute from './components/auth/GuestRoute'
import { AuthProvider } from './features/auth/AuthProvider'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUpPage'
import InboxPage from './pages/InboxPage'
import OrdersPage from './pages/OrdersPage'
import CatalogPage from './pages/CatalogPage'
import CustomersPage from './pages/CustomersPage'
import AnalyticsPage from './pages/AnalyticsPage'
import SettingsPage, { SettingsIndexRedirect } from './pages/SettingsPage'
import GeneralSettingsPanel from './features/settings/panels/GeneralSettingsPanel'
import BrandingSettingsPanel from './features/settings/panels/BrandingSettingsPanel'
import ChannelsSettingsPanel from './features/settings/panels/ChannelsSettingsPanel'
import DeliverySettingsPanel from './features/settings/panels/DeliverySettingsPanel'
import PersonalitySettingsPanel from './features/settings/panels/PersonalitySettingsPanel'
import PaymentsSettingsPanel from './features/settings/panels/PaymentsSettingsPanel'
import QuickRepliesSettingsPanel from './features/settings/panels/QuickRepliesSettingsPanel'
import AutomationSettingsPanel from './features/settings/panels/AutomationSettingsPanel'
import NotFoundPage from './pages/NotFoundPage'

/** App-wide providers that must react to the active language/direction. */
function AppProviders({ children }) {
  const { dir } = useLanguage()
  return (
    <DirectionProvider dir={dir}>
      <TooltipRoot>
        <ToastProvider>{children}</ToastProvider>
      </TooltipRoot>
    </DirectionProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProviders>
          <Routes>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <GuestRoute>
                <SignUpPage />
              </GuestRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Navigate to="/inbox" replace />} />
            <Route path="/inbox" element={<InboxPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/stock" element={<Navigate to="/catalog" replace />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />}>
              <Route index element={<SettingsIndexRedirect />} />
              <Route path="general" element={<GeneralSettingsPanel />} />
              <Route path="branding" element={<BrandingSettingsPanel />} />
              <Route path="channels" element={<ChannelsSettingsPanel />} />
              <Route path="delivery" element={<DeliverySettingsPanel />} />
              <Route path="products" element={<Navigate to="/catalog" replace />} />
              <Route path="ai" element={<PersonalitySettingsPanel />} />
              <Route path="payments" element={<PaymentsSettingsPanel />} />
              <Route path="quick-replies" element={<QuickRepliesSettingsPanel />} />
              <Route path="automation" element={<AutomationSettingsPanel />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppProviders>
      </AuthProvider>
    </BrowserRouter>
  )
}
