import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = ({ setUser }) => {
    console.log("Rendering Login Component"); // Debug Log

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();
            if (data.success) {
                setUser(data.user);
                navigate('/');
            } else {
                setError(data.message);
            }
        } catch (err) {
            console.error("Login Error:", err);
            setError('Failed to connect to server. Ensure backend is running on :5000');
        }
    };

    return (
        <div className="flex flex-col justify-center items-center min-h-screen bg-black/80 backdrop-blur-sm p-4 relative z-50">
            <div className="text-white mb-8 text-center animate-fade-in">
                <h1 className="text-4xl font-black tracking-tighter mb-2 text-shadow uppercase">
                    Manhole Safety <span className="text-blue-500">System</span>
                </h1>
                <p className="text-slate-400 font-mono text-sm tracking-widest border-t border-slate-700/50 pt-2 inline-block">
                    AUTHORIZED ACCESS ONLY
                </p>
            </div>

            <div className="card w-full max-w-md p-8 animate-slide-up bg-black/60 border border-white/10 shadow-2xl relative overflow-hidden group">
                {/* Decorative Glow */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl group-hover:bg-blue-500/30 transition-all duration-700"></div>

                <h2 className="text-xl font-bold mb-6 text-white uppercase tracking-wider border-b border-white/5 pb-4">
                    Supervisor Login
                </h2>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/40 text-red-200 p-3 rounded mb-6 text-sm flex items-center justify-center font-mono">
                        ⚠️ {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="flex flex-col gap-5 relative z-10">
                    <div>
                        <label className="text-xs uppercase font-bold text-slate-500 mb-1 block">Username</label>
                        <input
                            type="text"
                            placeholder="admin"
                            className="input bg-black/40 border-slate-600 focus:border-blue-500 text-white placeholder:text-slate-700 font-mono"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="text-xs uppercase font-bold text-slate-500 mb-1 block">Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className="input bg-black/40 border-slate-600 focus:border-blue-500 text-white placeholder:text-slate-700 font-mono"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-full py-4 mt-2 text-lg font-bold tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-lg shadow-blue-900/20">
                        AUTHENTICATE
                    </button>

                    <div className="text-center mt-4">
                        <p className="text-[10px] text-slate-600 font-mono uppercase">
                            System Version 2.0.1
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
