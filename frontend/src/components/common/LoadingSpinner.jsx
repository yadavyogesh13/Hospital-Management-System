import React from 'react';

const LoadingSpinner = ({ size = 'medium' }) => {
  const sizes = {
    small: '1rem',
    medium: '2rem',
    large: '3rem'
  };

  return (
    <div className="loading">
      <div 
        className="spinner"
        style={{
          width: sizes[size],
          height: sizes[size]
        }}
      />
    </div>
  );
};

export default LoadingSpinner;