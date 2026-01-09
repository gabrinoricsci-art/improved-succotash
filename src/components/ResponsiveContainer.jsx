import React from 'react';

export default function ResponsiveContainer({ children, className = '' }) {
  return (
    <div className={`mx-auto w-full px-4 sm:px-6 md:px-8 lg:px-12 ${className}`}>
      <div className="max-w-[1200px] mx-auto">
        {children}
      </div>
    </div>
  );
}
