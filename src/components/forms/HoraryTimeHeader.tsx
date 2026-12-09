/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

const HoraryTimeHeader = React.memo(() => (
  <div className="p-6 border-b border-separator-border" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
    <div className="flex items-center space-x-3">
      <div className="w-12 h-12 bg-text-primary flex items-center justify-center">
        <span className="text-text-white text-lg">⏰</span>
      </div>
      <div>
        <h3 className=" text-xl font-bold text-text-primary">Custom Chart Time</h3>
        <div className="w-16 h-0.5 bg-text-primary mt-1"></div>
      </div>
    </div>
  </div>
));

HoraryTimeHeader.displayName = 'HoraryTimeHeader';

export default HoraryTimeHeader;
