import React from 'react';
import { TooltipProvider } from '@radix-ui/react-tooltip';
import { Toaster } from 'react-hot-toast';
import { Toaster as Sonner } from 'sonner';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import Index from './pages/Index';
import NotFound from './pages/NotFound';
import ServicesPage from './pages/ServicesPage';
import TeamPage from './pages/TeamPage';
import KuriosesPage from './pages/KuriosesPage';
import DatenschutzPage from './pages/DatenschutzPage';

import MainLayout from './layouts/MainLayout';
import Kontakten from './pages/Kontakten';
import Impressum from './pages/Impressum';

import './scss/app.scss';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Index />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/kurioses" element={<KuriosesPage />} />
            <Route path="/datenschutz" element={<DatenschutzPage />} />
            <Route path="/impressum" element={<Impressum />} />
            <Route path="/kontakte" element={<Kontakten />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
