import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { StationsProvider } from "./context/StationsContext";
import { PreferencesProvider } from "./context/PreferencesContext";
import Layout from "./components/layout/Layout";
import HomePage from "./pages/HomePage";
import FindStationsPage from "./pages/FindStationsPage";
import StationDetailPage from "./pages/StationDetailPage";
import HowToChargePage from "./pages/HowToChargePage";
import BusinessPage from "./pages/BusinessPage";
import SavedPage from "./pages/SavedPage";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";

/** Routes, without the router — lets tests use a MemoryRouter. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="stations" element={<FindStationsPage />} />
        <Route path="stations/:id" element={<StationDetailPage />} />
        <Route path="how-to-charge" element={<HowToChargePage />} />
        <Route path="business" element={<BusinessPage />} />
        <Route path="saved" element={<SavedPage />} />
        <Route path="about" element={<AboutPage />} />

        {/* Original URLs keep working. */}
        <Route path="Find-Stations" element={<Navigate to="/stations" replace />} />
        <Route path="howtocharge" element={<Navigate to="/how-to-charge" replace />} />
        <Route path="Customer-Profile" element={<Navigate to="/saved" replace />} />
        <Route path="Vendor-Profile" element={<Navigate to="/business#host-form" replace />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function AppProviders({ children }) {
  return (
    <StationsProvider>
      <PreferencesProvider>{children}</PreferencesProvider>
    </StationsProvider>
  );
}

export default function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProviders>
  );
}
