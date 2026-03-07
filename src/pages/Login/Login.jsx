import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthService } from '../../services/auth.service';
import logo from '../../assets/logo.PNG';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const { currentUser } = useAuth();

    // If already logged in, redirect
    if (currentUser) {
        return <Navigate to="/" replace />;
    }

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            setError('Please fill in both fields.');
            return;
        }
        setError('');
        setIsLoading(true);

        const result = await AuthService.login(email, password);
        if (result.error) {
            setError(result.error);
            setIsLoading(false);
        } else {
            navigate('/');
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#0F172A] p-4 sm:p-8 relative overflow-x-hidden overflow-y-auto">
            {/* Background decorative elements */}
            <div className="absolute top-0 right-0 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-indigo-600/10 blur-[80px] sm:blur-[120px] rounded-full -mr-32 -mt-32 sm:-mr-64 sm:-mt-64"></div>
            <div className="absolute bottom-0 left-0 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-purple-600/10 blur-[80px] sm:blur-[120px] rounded-full -ml-32 -mb-32 sm:-ml-64 sm:-mb-64"></div>

            <div className="bg-white/95 backdrop-blur-xl p-6 sm:p-10 rounded-[30px] sm:rounded-[40px] shadow-2xl w-full max-w-md border border-white/20 relative z-10 my-8">
                <div className="text-center mb-6 sm:mb-10">
                    <div className="flex flex-col items-center gap-1">
                        <img src={logo} alt="Logo" className="w-16 h-16 sm:w-20 sm:h-20 mb-3 sm:mb-4 object-contain" />
                        <span className="font-black text-2xl sm:text-3xl tracking-tighter text-indigo-600 leading-none">Geo-Fenced Ai</span>
                        <span className="font-bold text-[10px] sm:text-xs tracking-[0.3em] text-slate-400 uppercase">Attendance System</span>
                    </div>
                    <div className="mt-6 sm:mt-8">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900">Admin Portal</h2>
                        <p className="text-slate-500 text-xs sm:text-sm mt-1">Please authenticate to continue.</p>
                    </div>
                </div>

                {error && (
                    <div className="bg-rose-50 border border-rose-100 text-rose-600 text-[10px] sm:text-xs font-bold p-3 sm:p-4 rounded-xl sm:rounded-2xl mb-6 sm:mb-8 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                        <div className="w-1.5 h-1.5 bg-rose-500 rounded-full shrink-0"></div>
                        {error}
                    </div>
                )}

                <form className="space-y-4 sm:space-y-6" onSubmit={handleLogin}>
                    <div>
                        <label className="block text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 sm:mb-2 ml-1">Access Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 sm:px-5 py-3.5 sm:py-4 bg-slate-50 border border-slate-100 rounded-xl sm:rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-xs sm:text-sm font-medium text-slate-800"
                            placeholder="name@company.com"
                        />
                    </div>
                    <div>
                        <label className="block text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 sm:mb-2 ml-1">Security Key</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 sm:px-5 py-3.5 sm:py-4 bg-slate-50 border border-slate-100 rounded-xl sm:rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-xs sm:text-sm font-medium text-slate-800"
                            placeholder="••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black uppercase tracking-widest text-[10px] sm:text-xs py-4 sm:py-5 rounded-xl sm:rounded-2xl transition-all shadow-xl shadow-indigo-200 mt-2 sm:mt-4 active:scale-[0.98]"
                    >
                        {isLoading ? 'Verifying...' : 'Authenticate Access'}
                    </button>
                </form>

                <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-slate-50 text-center">
                    <p className="text-[9px] sm:text-[10px] text-slate-300 font-bold uppercase tracking-[0.2em]">Secure Cloud Infrastructure</p>
                </div>
            </div>
        </div>
    );

};

export default Login;
