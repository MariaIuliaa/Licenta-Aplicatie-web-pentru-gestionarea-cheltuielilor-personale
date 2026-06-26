import React from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../pages/NotificationContext';
import '../css/Navbar.css';

function Navbar({ isAuthenticated }) {
    const { notificationCount } = useNotifications();

    return (
        <nav className="navbar">
            <div className="nav-links">
                {!isAuthenticated && <Link to="/">Home</Link>}
                {isAuthenticated && (
                    <>
                        <Link to="/mydashboard">Pagina principală</Link>
                        <Link to="/stats">Statistici</Link>
                        <Link to="/edit">Editează</Link>
                        <Link to="/user_details">Contul meu</Link>
                        <Link to="/goals">Obiective</Link>
                        <Link to="/notifications" className="notification-container">
                            <i className="fas fa-bell"></i>
                            {notificationCount > 0 && (
                                <span className="notification-badge">{notificationCount}</span>
                            )}
                        </Link>
                    </>
                )}
            </div>

            <div className="auth-links">
                {isAuthenticated ? (
                    <Link to="/logout">Logout</Link>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;