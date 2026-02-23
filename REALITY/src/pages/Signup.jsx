import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Envelope, Lock as LockIcon, ArrowRight, Warning, CheckCircle, Briefcase } from '@phosphor-icons/react';
import { authService } from '../services/api';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const Signup = () => {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('Client');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [registrationEnabled, setRegistrationEnabled] = useState(true);
    const [checkingSettings, setCheckingSettings] = useState(true);

    useEffect(() => {
        const checkSettings = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/settings`);
                setRegistrationEnabled(res.data.publicRegistration);
            } catch (err) {
                console.warn("Failed to check registration settings, defaulting to enabled.");
            } finally {
                setCheckingSettings(false);
            }
        };
        checkSettings();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await authService.signup({ name, email, password, role });
            setSuccess(true);
            setTimeout(() => {
                navigate('/login');
            }, 4000);
        } catch (err) {
            console.error("Signup Error:", err);
            setError(err.response?.data?.message || 'Failed to create account. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #f8faff 0%, #e8efff 100%)', position: 'fixed', top: 0, left: 0, zIndex: 9999
        }}>
            {/* Background Decoration */}
            <div style={{
                position: 'fixed', width: '600px', height: '600px', borderRadius: '50%',
                background: 'radial-gradient(circle, var(--pivot-blue-soft) 0%, transparent 70%)',
                top: '-10%', right: '-10%', zIndex: -1, opacity: 0.5
            }}></div>
            <div style={{
                position: 'fixed', width: '400px', height: '400px', borderRadius: '50%',
                background: 'radial-gradient(circle, var(--pivot-blue-soft) 0%, transparent 70%)',
                bottom: '-5%', left: '-5%', zIndex: -1, opacity: 0.3
            }}></div>

            <div className="card" style={{
                width: '100%', maxWidth: '450px', padding: '3rem', display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: '2rem', boxShadow: '0 20px 50px rgba(0, 71, 171, 0.1)',
                background: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.5)', animation: 'fadeInUp 0.6s cubic-bezier(0.165, 0.84, 0.44, 1)'
            }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                        width: '70px', height: '70px',
                        borderRadius: '18px',
                        background: '#ffffff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        marginBottom: '1.2rem',
                        boxShadow: '0 8px 30px rgba(0, 71, 171, 0.15)',
                        border: '1px solid rgba(0, 71, 171, 0.1)'
                    }}>
                        <img src="/logo/AI-Auto.png" alt="AI-AUTO Logo" style={{ width: '45px', height: '45px', objectFit: 'contain' }} />
                    </div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#003380', letterSpacing: '-0.5px' }}>AI-AUTO</h1>
                    <p style={{ color: '#2c3e50', fontSize: '1rem', fontWeight: 600 }}>Create your account</p>
                </div>

                {error && (
                    <div style={{
                        width: '100%', padding: '12px', background: '#fff5f5', border: '1px solid #feb2b2',
                        borderRadius: '8px', color: '#c53030', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px'
                    }}>
                        <Warning size={18} weight="bold" />
                        {error}
                    </div>
                )}

                {success && (
                    <div style={{
                        width: '100%', padding: '1.5rem', background: '#f0fdf4', border: '1px solid #dcfce7',
                        borderRadius: '16px', color: '#166534', fontSize: '0.95rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px',
                        boxShadow: '0 4px 12px rgba(22, 101, 52, 0.08)'
                    }}>
                        <CheckCircle size={40} weight="bold" color="#22c55e" />
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '4px' }}>Registration Successful!</div>
                            <div style={{ fontSize: '0.85rem', lineHeight: '1.4', opacity: 0.9 }}>
                                Your account is currently <strong>Pending Admin Approval</strong>.
                                Please wait for an administrator to activate your access.
                            </div>
                        </div>
                    </div>
                )}

                {checkingSettings ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', fontWeight: 600 }}>
                        Verifying system access...
                    </div>
                ) : !registrationEnabled ? (
                    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                        <div style={{
                            width: '60px', height: '60px', borderRadius: '50%', background: '#fff1f2',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <LockIcon size={32} color="#ef4444" weight="bold" />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#991b1b', margin: 0 }}>Registration Disabled</h3>
                            <p style={{ fontSize: '0.9rem', color: '#b91c1c', lineHeight: '1.5', margin: 0 }}>
                                Public account creation is currently restricted. Please contact your administrator for an invitation.
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/login')}
                            style={{
                                width: '100%', padding: '12px', borderRadius: '10px', background: '#0f172a',
                                color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer'
                            }}
                        >
                            Return to Login
                        </button>
                    </div>
                ) : !success ? (
                    <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2c3e50' }}>Full Name</label>
                            <div className="input-field" style={{
                                display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px',
                                background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', transition: 'all 0.2s'
                            }}>
                                <User size={20} color="#2c3e50" opacity={0.5} />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your name"
                                    required
                                    style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem' }}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2c3e50' }}>Email Address</label>
                            <div className="input-field" style={{
                                display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px',
                                background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', transition: 'all 0.2s'
                            }}>
                                <Envelope size={20} color="#2c3e50" opacity={0.5} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    required
                                    style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem' }}
                                />
                            </div>
                        </div>

                        <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2c3e50' }}>Role</label>
                            <div className="input-field" style={{
                                display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px',
                                background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', transition: 'all 0.2s'
                            }}>
                                <Briefcase size={20} color="#2c3e50" opacity={0.5} />
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    required
                                    style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem', background: 'transparent', cursor: 'pointer', color: '#334155' }}
                                >
                                    <option value="Client">Client/Buyer</option>
                                    <option value="Builder">Builder</option>
                                    <option value="Civil Engineer">Civil Engineer</option>
                                    <option value="Site Manager">Site Manager</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>
                        </div>

                        <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2c3e50' }}>Password</label>
                            <div className="input-field" style={{
                                display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px',
                                background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', transition: 'all 0.2s'
                            }}>
                                <LockIcon size={20} color="#2c3e50" opacity={0.5} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.95rem' }}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                padding: '14px', borderRadius: '10px', background: '#0047AB',
                                color: 'white', border: 'none', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s', boxShadow: '0 8px 20px rgba(0, 71, 171, 0.2)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                opacity: loading ? 0.7 : 1
                            }}
                        >
                            {loading ? 'Creating Account...' : 'Get Started'}
                            {!loading && <ArrowRight size={20} weight="bold" />}
                        </button>
                    </form>
                ) : null}

                <div style={{ marginTop: '1rem', borderTop: '1px solid #eee', width: '100%', paddingTop: '1rem', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
                        Already have an account? <span onClick={() => navigate('/login')} style={{ color: '#0047AB', fontWeight: 700, cursor: 'pointer' }}>Login</span>
                    </p>
                </div>
            </div>

            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .input-field:focus-within {
                    border-color: #0047AB !important;
                    box-shadow: 0 0 0 4px rgba(0, 71, 171, 0.1);
                }
            `}</style>
        </div>
    );
};

export default Signup;
