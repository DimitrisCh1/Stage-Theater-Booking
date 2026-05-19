import React, { useState } from 'react';
import axios from 'axios';

const Register = ({ switchToLogin, onLoginSuccess }) => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/register', formData);
            
            const userData = res.data.user;
            
            localStorage.setItem('user', JSON.stringify(userData));
            if (res.data.token) localStorage.setItem('token', res.data.token);

            alert("Καλωσόρισες στο Stage.gr!");
            
            onLoginSuccess(userData); 
        } catch (err) {
            alert("Σφάλμα στην εγγραφή. Ίσως το email υπάρχει ήδη.");
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Δημιουργία Λογαριασμού</h2>
                <p style={styles.subtitle}>Συμπλήρωσε τα στοιχεία σου για να ξεκινήσεις.</p>
                
                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>ΟΝΟΜΑΤΕΠΩΝΥΜΟ</label>
                        <input 
                            type="text" 
                            placeholder="π.χ. Δημήτρης Παπαδόπουλος" 
                            style={styles.input}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                            required 
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>EMAIL</label>
                        <input 
                            type="email" 
                            placeholder="name@example.com" 
                            style={styles.input}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                            required 
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>ΚΩΔΙΚΟΣ ΠΡΟΣΒΑΣΗΣ</label>
                        <input 
                            type="password" 
                            placeholder="••••••••" 
                            style={styles.input}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                            required 
                        />
                    </div>

                    <button type="submit" style={styles.button}>ΔΗΜΙΟΥΡΓΙΑ ΛΟΓΑΡΙΑΣΜΟΥ</button>
                </form>

                <p style={styles.footerText}>
                    Έχεις ήδη λογαριασμό; <span onClick={switchToLogin} style={styles.link}>Σύνδεση</span>
                </p>
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
    },
    card: {
        backgroundColor: 'rgb(22, 22, 23)',
        padding: '40px',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '400px',
        border: '1px solid #222',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        textAlign: 'center'
    },
    title: {
        color: '#fff',
        fontSize: '26px',
        marginBottom: '10px',
        fontWeight: 'bold'
    },
    subtitle: {
        color: '#888',
        fontSize: '14px',
        marginBottom: '30px'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    inputGroup: {
        textAlign: 'left'
    },
    label: {
        display: 'block',
        color: '#bbb',
        fontSize: '11px',
        fontWeight: 'bold',
        marginBottom: '8px',
        letterSpacing: '1px'
    },
    input: {
        width: '100%',
        padding: '14px',
        borderRadius: '8px',
        border: '1px solid #333',
        backgroundColor: '#0a0a0a',
        color: '#fff',
        fontSize: '15px',
        outline: 'none',
        boxSizing: 'border-box'
    },
    button: {
        width: '100%',
        padding: '16px',
        backgroundColor: '#34a853',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '15px',
        fontWeight: 'bold',
        cursor: 'pointer',
        marginTop: '10px',
        transition: '0.3s'
    },
    footerText: {
        color: '#888',
        marginTop: '25px',
        fontSize: '14px'
    },
    link: {
        color: '#42f563',
        cursor: 'pointer',
        fontWeight: '600',
        textDecoration: 'underline'
    }
};

export default Register;