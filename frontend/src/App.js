import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Logout from './pages/Logout';
import AddExpense from './pages/AddExpense';
import Edit from './pages/Edit';
import ExpenseStats from './pages/ExpenseStats';
import Account from './pages/Account';
import Notifications from './pages/Notifications';
import { NotificationProvider } from './pages/NotificationContext';
import '@fortawesome/fontawesome-free/css/all.min.css';
import FinancialGoals from './pages/FinancialGoals';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

function App() {
  const [isAuthenticated, setAuthenticated] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (token && token !== 'undefined' && token !== '') {
      axios.defaults.headers.common['Authorization'] = `Token ${token}`;
      setAuthenticated(true);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      setAuthenticated(false);
    }

    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        if (error.response && error.response.status === 401) {
          console.warn('Token invalid sau expirat. Se face logout automat...');
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
          setAuthenticated(false);
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);



  if (isAuthenticated === null) {
    return null;
  }


  return (
    <Router>
      <AuthContext.Provider value={{ isAuthenticated, setAuthenticated }}>
        <NotificationProvider>
          <Navbar isAuthenticated={isAuthenticated} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/logout" element={<Logout />} />
            <Route path="/mydashboard" element={<Dashboard />} />
            <Route path="/add_expense" element={<AddExpense />} />
            <Route path="/edit" element={<Edit />} />
            <Route path="/stats" element={<ExpenseStats />} />
            <Route path="/user_details" element={<Account />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/goals" element={<FinancialGoals />} />
          </Routes>
        </NotificationProvider>
      </AuthContext.Provider>
    </Router>
  );
}

export default App;
