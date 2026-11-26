
import { useState } from 'react';
import Login from './pages/Login';
import Products from './pages/Products';
import './App.css';

function App() {
  const [token, setToken] = useState(
  localStorage.getItem('token') || ''
);

 const handleLogout = () => {
  localStorage.removeItem('token');
  setToken('');
};

  return (
    <div>
      {token ? (
        <>
          <nav className="navbar">
            <h2>Product Catalog</h2>
            <button onClick={handleLogout}>Logout</button>
          </nav>

          <Products token={token} />
        </>
      ) : (
        <Login setToken={setToken} />
      )}
    </div>
  );
}

export default App;
