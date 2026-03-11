import React from 'react';

function TestApp() {
  return (
    <div style={{ 
      height: '100vh', 
      background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', 
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚡</div>
      <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>VLSI Droid</h1>
      <p style={{ fontSize: '1.2rem', color: '#3b82f6', marginBottom: '2rem' }}>AI-powered Verilog IDE</p>
      
      <div style={{ 
        background: '#334155', 
        padding: '2rem', 
        borderRadius: '8px',
        maxWidth: '600px',
        textAlign: 'center'
      }}>
        <h2>🎉 React App is Working!</h2>
        <p>This is a test to verify that React is rendering correctly.</p>
        <p>Current time: {new Date().toLocaleTimeString()}</p>
        
        <div style={{ marginTop: '1rem' }}>
          <button style={{
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '4px',
            cursor: 'pointer',
            marginRight: '10px'
          }} onClick={() => alert('Button clicked!')}>
            Test Button
          </button>
          
          <button style={{
            background: '#10b981',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '4px',
            cursor: 'pointer'
          }} onClick={() => window.location.reload()}>
            Reload App
          </button>
        </div>
      </div>
      
      <div style={{ marginTop: '2rem', fontSize: '0.8rem', color: '#64748b' }}>
        <p>If you can see this, React is working correctly!</p>
        <p>Next step: Load the full VLSI Droid interface</p>
      </div>
    </div>
  );
}

export default TestApp;
