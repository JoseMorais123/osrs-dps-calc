import React from 'react';
import DpsCalcLogo from '@/app/components/header/DpsCalcLogo';

const Header: React.FC = () => (
  <div className="mx-auto px-3 sm:px-6 lg:px-8 bg-btns-400 dark:bg-dark-500 shadow border-b-4 border-body-500 dark:border-dark-200">
    <div className="relative flex items-center justify-between h-16">
      <div className="flex-1 flex items-center justify-between">
        <DpsCalcLogo />
      </div>
    </div>
  </div>
);

export default Header;
