import React from 'react';

const AuthLayout = ({ children }) => {
  const containerStyle = {
    minHeight: '100vh',
    background: '#fafafa',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  };

  const contentWrapperStyle = {
    width: '100%',
    maxWidth: '350px',
  };

  const cardStyle = {
    backgroundColor: '#ffffff',
    border: '1px solid #dbdbdb',
    borderRadius: '1px',
    padding: '40px 40px 20px',
    marginBottom: '10px',
  };

  return (
    <div style={containerStyle}>
      <div style={contentWrapperStyle}>
        <div style={cardStyle}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;