import React, { useState } from 'react';
import axios from 'axios';

const Login = ({ onLoginSuccess, switchToRegister }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            onLoginSuccess(res.data.user); 
        } catch (err) {
            alert("Λάθος στοιχεία σύνδεσης.");
        }
    };

    return (
        <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            padding: '20px' 
        }}>
            <div style={{ 
                backgroundColor: '#161617',
                padding: '40px', 
                borderRadius: '16px', 
                width: '450px', 
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                border: '1px solid #222',
                textAlign: 'center'
            }}>
                <h2 style={{ color: '#fff', fontSize: '28px', marginBottom: '10px' }}>Σύνδεση</h2>
                <p style={{ color: '#666', marginBottom: '30px', fontSize: '14px' }}>
                    Καλώς ορίσατε πίσω! Παρακαλώ συνδεθείτε.
                </p>

                <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ color: '#bbb', fontSize: '12px', fontWeight: 'bold', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>EMAIL</label>
                        <input 
                            type="email" 
                            placeholder="name@example.com" 
                            onChange={e => setEmail(e.target.value)} 
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px 15px', 
                                borderRadius: '8px', 
                                border: '1px solid #333', 
                                backgroundColor: '#000', 
                                color: '#fff',
                                outline: 'none',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '30px' }}>
                        <label style={{ color: '#bbb', fontSize: '12px', fontWeight: 'bold', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>ΚΩΔΙΚΟΣ ΠΡΟΣΒΑΣΗΣ</label>
                        <input 
                            type="password" 
                            placeholder="••••••••" 
                            onChange={e => setPassword(e.target.value)} 
                            required 
                            style={{ 
                                width: '100%', 
                                padding: '12px 15px', 
                                borderRadius: '8px', 
                                border: '1px solid #333', 
                                backgroundColor: '#000', 
                                color: '#fff',
                                outline: 'none',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>

                    <button 
                        type="submit" 
                        style={{ 
                            width: '100%', 
                            padding: '14px', 
                            backgroundColor: '#34a853', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '8px', 
                            fontWeight: 'bold', 
                            fontSize: '16px',
                            cursor: 'pointer',
                            transition: '0.3s'
                        }}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#2d8e47'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#34a853'}
                    >
                        ΕΙΣΟΔΟΣ
                    </button>
                </form>

                <p style={{ color: '#666', marginTop: '25px', fontSize: '14px' }}>
                    Νέος χρήστης; {' '}
                    <span 
                        onClick={switchToRegister} 
                        style={{ cursor: 'pointer', color: '#42f563', fontWeight: 'bold', textDecoration: 'underline' }}
                    >
                        Εγγραφή εδώ
                    </span>
                </p>
            </div>
        </div>
    );
};

export default Login;