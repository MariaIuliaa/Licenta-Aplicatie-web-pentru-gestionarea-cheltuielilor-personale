import axios from 'axios';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App.js';  // Adjust path as necessary

function Logout() {
    const navigate = useNavigate();
    const { setAuthenticated } = useAuth();  // Destructure setAuthenticated from context


    useEffect(() => {
        const performLogout = async () => {
            try {
                // Recuperarea token-ului din localStorage
                const token = localStorage.getItem('token');

                // Configurarea headers pentru request
                const config = {
                    headers: {
                        'Authorization': `Token ${token}`  // Presupunând că folosești un prefix 'Token'
                    }
                };
                // Efectuarea request-ului de logout cu token-ul
                console.log(config);
                await axios.post('https://maria/api/logout', {}, config); // Corpul request-ului este gol

                // Acțiuni după logout
                localStorage.removeItem('token');
                delete axios.defaults.headers.common['Authorization']; // O bună practică de curățenie
                setAuthenticated(false);  // Actualizează starea aici
                navigate('/');
            } catch (error) {
                console.error('Logout failed:', error);
            }
        };

        performLogout();
    }, [navigate]);

    return null; // Componenta nu afișează nimic, doar efectuează o acțiune
}

export default Logout;
