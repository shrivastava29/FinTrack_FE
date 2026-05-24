import { useState, useEffect } from "react";
import MainIndex from "./components/MainIndex";
import Login from "./pages/login";

function App() {
  const [user, setUser] = useState(null);

  //  Load user from localStorage on refresh
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  //  When login happens
  const handleLogin = (userData) => {
    localStorage.setItem("user", JSON.stringify(userData)); //  persist here
    setUser(userData);
  };

  //  Logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <>
      {!user ? (
        <Login onLogin={handleLogin} />
      ) : (
        <MainIndex onLogout={handleLogout} user={user}  />
      )}
    </>
  );
}

export default App;