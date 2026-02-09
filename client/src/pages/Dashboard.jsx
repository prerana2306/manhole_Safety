import { useNavigate } from 'react-router-dom';
import { Shield, Users, FileText, ChevronRight, Activity, Globe } from 'lucide-react';

const Dashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="container p-6 min-h-screen flex flex-col justify-center animate-fade-in relative z-10">
            {/* Animated background element */}
            <div className="fixed inset-0 pointer-events-none z-[-1]" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.1), transparent 70%)' }}></div>

            <header className="text-center mb-16 relative z-20">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/20 rounded-full blur-[100px] pointer-events-none"></div>
                <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-full mb-6 border border-white/10 shadow-[0_0_50px_rgba(59,130,246,0.3)] backdrop-blur-sm">
                    <Shield size={64} className="text-blue-500" />
                </div>
                <h1 className="text-6xl font-black mb-4 tracking-tighter text-white drop-shadow-xl">
                    MANHOLE SAFETY <span className="text-blue-500">SYSTEM</span>
                </h1>
                <p className="text-xl text-blue-200/60 max-w-2xl mx-auto font-light tracking-wide">
                    Advanced real-time monitoring and hazard detection for underground industrial operations.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto w-full px-4 relative z-30">

                {/* Start Session Card */}
                <button
                    onClick={() => {
                        console.log("Navigating to Worker Selection");
                        navigate('/worker-select');
                    }}
                    className="card group hover:bg-gradient-to-br hover:from-blue-600/20 hover:to-blue-900/40 transition-all duration-300 cursor-pointer border-t-4 border-blue-500 hover:scale-[1.02] shadow-2xl text-left w-full relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors"></div>
                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3 bg-blue-500/20 rounded-lg group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                <Users size={32} className="text-blue-400 group-hover:text-white" />
                            </div>
                            <div className="text-xs text-blue-400/60 font-mono uppercase tracking-widest border border-blue-500/30 px-2 py-0.5 rounded">
                                Active Module
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold mb-3 group-hover:text-blue-300 transition-colors text-white" style={{ color: '#ffffff', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Start Monitoring</h2>
                        <p className="text-sm leading-relaxed mb-6 group-hover:text-slate-300 transition-colors" style={{ color: '#e2e8f0' }}>
                            Initialize a new safety session. Verify worker identity, assign location context, and connect to wearable NodeMCU telemetry.
                        </p>
                        <div className="flex items-center text-blue-400 font-bold uppercase tracking-widest text-sm group-hover:translate-x-2 transition-transform">
                            Initialize Session <ChevronRight size={16} className="ml-2" />
                        </div>
                    </div>
                </button>

                {/* View Reports Card */}
                <button
                    onClick={() => {
                        console.log("Navigating to Reports");
                        navigate('/reports');
                    }}
                    className="card group hover:bg-slate-800/60 transition-all duration-300 cursor-pointer border-t-4 border-slate-600 hover:scale-[1.02] opacity-80 hover:opacity-100 text-left w-full relative"
                >
                    <div className="relative z-10">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3 bg-slate-700/30 rounded-lg group-hover:bg-slate-600 group-hover:text-white transition-colors">
                                <FileText size={32} className="text-slate-400" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold mb-3 text-white" style={{ color: '#ffffff', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Session Reports</h2>
                        <p className="text-sm leading-relaxed mb-6" style={{ color: '#e2e8f0' }}>
                            Access historical data logs, incident reports, and safety compliance records for past operations.
                        </p>
                        <div className="flex items-center text-slate-400 font-bold uppercase tracking-widest text-sm group-hover:translate-x-2 transition-transform">
                            Access Database <ChevronRight size={16} className="ml-2" />
                        </div>
                    </div>
                </button>

                {/* System Status Card (Visual only) */}
                <div className="card border-t-4 border-green-500 bg-black/40">
                    <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-green-500/10 rounded-lg">
                            <Activity size={32} className="text-green-500" />
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                            <span className="text-xs text-green-500 font-bold uppercase">System Online</span>
                        </div>
                    </div>
                    <h2 className="text-xl font-bold mb-4 text-white">NodeMCU Gateway</h2>

                    <div className="space-y-4">
                        <div className="flex justify-between text-sm border-b border-white/5 pb-2">
                            <span className="text-slate-400">Connection Mode</span>
                            <span className="font-mono text-blue-400 animate-pulse">WiFi (Station)</span>
                        </div>
                        <div className="flex justify-between text-sm border-b border-white/5 pb-2">
                            <span className="text-slate-400">Active Sensors</span>
                            <span className="font-mono text-green-400">MQ-135 / Pulse</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Telemetry Port</span>
                            <span className="font-mono text-slate-300">:5000 (Socket.IO)</span>
                        </div>
                    </div>
                </div>

            </div>

            <footer className="mt-20 text-center text-slate-600 text-sm font-mono tracking-widest uppercase relative z-20">
                <p>Restricted Access - Supervisory Personnel Only</p>
                <p className="mt-2 opacity-50">v2.4.0-stable</p>
            </footer>
        </div>
    );
};

export default Dashboard;
