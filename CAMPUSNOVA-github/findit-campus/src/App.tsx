import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CampusProvider } from './context/CampusContext';
import { CampusExplorerPage } from './pages/CampusExplorerPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AboutPage } from './pages/AboutPage';

export function App() {
  return (
    <CampusProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CampusExplorerPage />} />
          <Route path="/dashboard" element={<AdminDashboardPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </BrowserRouter>
    </CampusProvider>
  );
}

export default App;
