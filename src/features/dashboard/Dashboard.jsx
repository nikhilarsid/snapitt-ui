import React from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  return (
    <div style={{padding:40, fontFamily: 'Inter, system-ui, -apple-system, sans-serif'}}>
      <h1 style={{fontSize:28, color:'#2d3748'}}>Dashboard (Dummy)</h1>
      <p style={{color:'#4a5568'}}>You are logged in — this is a placeholder dashboard page.</p>
      <div style={{marginTop:20}}>
        <button
          onClick={() => navigate('/login')}
          style={{padding:'8px 12px', borderRadius:6, border:'none', background:'#8b3d55', color:'#fff'}}
        >
          Sign out (go to login)
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
