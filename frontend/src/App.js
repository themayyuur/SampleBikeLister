import React from 'react';

function App() {
  // Redirect to the static HTML page
  React.useEffect(() => {
    window.location.replace('/index.html');
  }, []);
  
  return null;
}

export default App;
