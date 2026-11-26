'use client';

import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import LayoutCard from './UI/LayoutCard';
import Header from './Header';
import MainNavigation from './MainNavigation';
import Footer from './Footer';
import Background from './UI/Background';
import Media from './UI/Media';
import AnalyticsProvider from './AnalyticsProvider';

const LayoutWrapper = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);

  function toggleMenu() {
    setIsOpen(!isOpen);
  }


  return (
    <div className="relative overflow-hidden">
      <AnalyticsProvider />
      {!isOpen && <Media />}
      <LayoutCard>
        <Header
          toggleMenu={toggleMenu}
          isOpen={isOpen}
        />

        <div className="lg:hidden">
          <MainNavigation
            toggleMenu={toggleMenu}
            isOpen={isOpen}
          />
        </div>

        {!isOpen && (
          <div className="w-full">
            {children}
          </div>
        )}
      </LayoutCard>
      <div className="hidden lg:block">
        <Background />
      </div>
      {!isOpen && <Footer />}
    </div>
  );
};

export default LayoutWrapper;