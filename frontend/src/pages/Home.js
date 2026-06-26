import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import '../css/Home.css';

function Home() {
    const { isAuthenticated } = useAuth();


    return (
        <div className="home-page">

            <section className="hero-section">
                <div className="hero-text">
                    <h1>Controlează-ți bugetul într-un mod modern și eficient</h1>
                    <p>
                        Urmărește cheltuielile, setează un buget lunar, gestionează economiile
                        și construiește obiective financiare într-o aplicație clară și ușor de folosit.
                    </p>

                    {!isAuthenticated ? (
                        <div className="hero-buttons">
                            <Link to="/register" className="primary-btn">Începe acum</Link>
                            <Link to="/login" className="secondary-btn">Conectează-te</Link>
                        </div>
                    ) : (
                        <div className="hero-buttons">
                            <Link to="/mydashboard" className="primary-btn">Mergi în Dashboard</Link>
                        </div>
                    )}
                </div>


            </section>

            {!isAuthenticated && (
                <section className="features-section">
                    <div className="feature-card">
                        <div className="feature-icon">📊</div>
                        <h3>Monitorizare cheltuieli</h3>
                        <p>Vezi rapid unde se duc banii tăi și organizează totul pe categorii.</p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">💰</div>
                        <h3>Buget lunar clar</h3>
                        <p>Setează limite lunare și primește avertismente când depășești bugetul.</p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">🎯</div>
                        <h3>Obiective financiare</h3>
                        <p>Economisește mai ușor pentru planurile tale și urmărește progresul.</p>
                    </div>
                </section>
            )}
        </div>
    );
}

export default Home;