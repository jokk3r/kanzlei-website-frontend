import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';

const MainLayout: React.FC = () => {
  return (
    <div className="main">
      <Header />
      <main className="main__container">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
