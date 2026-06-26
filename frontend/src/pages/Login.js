import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../App.js';
import '../css/Login.css';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const navigate = useNavigate();
    const { setAuthenticated } = useAuth();

    const handleLogin = async () => {
        try {
            const response = await axios.post('https://maria/api/login', { username, password });
            localStorage.setItem('token', response.data.token);
            axios.defaults.headers.common['Authorization'] = `Token ${response.data.token}`;
            setAuthenticated(true);
            navigate('/mydashboard');

        } catch (error) {
            console.error('Login failed:', error);
            setAuthenticated(false);
            if (error.response?.status === 400) {
                setErrorMessage('Nume de utilizator sau parolă incorectă.');
            } else {
                setErrorMessage('A apărut o eroare. Încearcă din nou mai târziu.');
            }
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <h2>Login</h2>
                <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
                <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
                {errorMessage && <p className="error-message">{errorMessage}</p>}
                <button onClick={handleLogin}>Login</button>
            </div>
        </div>
    );
}

export default Login;
