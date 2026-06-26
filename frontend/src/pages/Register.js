import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/Register.css';

function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const handleRegister = async () => {
        if (password !== passwordConfirm) {
            setErrors({ passwordConfirm: 'Passwords do not match' });
            return;
        }

        try {
            const response = await axios.post('https://maria/api/register', {
                username,
                email,
                password
            });
            alert('Registration successful!');
            navigate('/login');
        } catch (error) {
            if (error.response) {
                setErrors(error.response.data);
            } else {
                console.error('Registration failed:', error);
            }
        }
    };

    return (
        <div className="register-container">
            <div className="register-box">
                <h2>Register</h2>

                <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="Username"
                />
                {errors.username && <p className="error-message">{errors.username}</p>}

                <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Email"
                />
                {errors.email && <p className="error-message">{errors.email}</p>}

                <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Password"
                />
                {errors.password && <p className="error-message">{errors.password}</p>}

                <input
                    type="password"
                    value={passwordConfirm}
                    onChange={e => setPasswordConfirm(e.target.value)}
                    placeholder="Confirm Password"
                />
                {errors.passwordConfirm && <p className="error-message">{errors.passwordConfirm}</p>}

                {errors.non_field_errors && <p className="error-message">{errors.non_field_errors}</p>}

                <button onClick={handleRegister}>Register</button>
            </div>
        </div>
    );

}

export default Register;
