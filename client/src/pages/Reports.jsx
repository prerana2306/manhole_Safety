import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, AlertTriangle, CheckCircle, Calendar } from 'lucide-react';

const Reports = () => {
    const [reports, setReports] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetch('http://localhost:5000/api/history')
            .then(res => res.json())
            .then(data => setReports(data))
            .catch(err => console.error("Failed to fetch reports", err));
    }, []);

    const formatDate = (isoString) => {
        if (!isoString) return 'N/A';
        return new Date(isoString).toLocaleString();
    };

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    return (
        <div className="container p-6 min-h-screen bg-black/60">
            <header className="flex items-center justify-between mb-8 animate-fade-in">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/')} className="btn btn-outline border-slate-600 text-white hover:bg-slate-800">
                        <ArrowLeft size={16} className="mr-2" /> Dashboard
                    </button>
                    <h1 className="text-3xl font-black text-white uppercase tracking-widest flex items-center gap-3">
                        <FileText size={32} className="text-blue-500" />
                        Session Logs <span className="text-slate-600 text-lg align-top font-mono">DB_V2</span>
                    </h1>
                </div>
                <div className="text-xs text-slate-500 font-mono text-right">
                    <div>TOTAL ENTRIES</div>
                    <div className="text-xl text-white font-bold">{reports.length}</div>
                </div>
            </header>

            {reports.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 border border-dashed border-slate-700 rounded-xl bg-white/5 animate-slide-up">
                    <FileText size={48} className="text-slate-600 mb-4" />
                    <div className="text-slate-400 font-bold uppercase tracking-widest">No Log Data Available</div>
                    <p className="text-xs text-slate-600 mt-2 font-mono">Run a monitoring session to generate reports.</p>
                </div>
            ) : (
                <div className="grid gap-4 animate-slide-up">
                    {reports.map((report, index) => (
                        <div key={index} className="card p-0 overflow-hidden bg-black/40 border-white/10 hover:border-blue-500/30 transition-all hover:bg-black/60 group">
                            <div className="flex flex-col md:flex-row items-stretch">
                                {/* Status Strip */}
                                <div className={`w-2 md:w-2 ${report.alerts > 0 ? 'bg-red-500' : 'bg-green-500'} shadow-[0_0_15px_currentColor]`}></div>

                                <div className="p-6 flex-1 flex flex-col gap-4">
                                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                        <div className="flex-1 w-full md:w-auto">
                                            <div className="flex items-baseline gap-3 mb-1">
                                                <h3 className="text-lg font-bold text-white uppercase tracking-wider" style={{ color: 'white' }}>{report.workerName}</h3>
                                                <span className="text-xs font-mono text-blue-400 bg-blue-900/20 px-2 py-0.5 rounded border border-blue-500/20">{report.workerId}</span>
                                            </div>
                                            <div className="text-xs text-slate-500 font-mono uppercase flex items-center gap-2">
                                                <Calendar size={12} /> {formatDate(report.timestamp)}
                                            </div>
                                        </div>

                                        <div className="flex gap-8 text-center border-x border-white/5 px-8 w-full md:w-auto justify-center md:justify-start">
                                            <div>
                                                <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-1">Duration</div>
                                                <div className="text-xl font-mono text-white leading-none">{formatDuration(report.duration)}</div>
                                            </div>
                                            <div>
                                                <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-1">Avg Rate</div>
                                                <div className="text-xl font-mono text-white leading-none flex items-end gap-1 justify-center">
                                                    {Math.round(report.avgHeartRate)} <span className="text-[10px] mb-1">BPM</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-1">Peak Gas</div>
                                                <div className={`text-xl font-mono leading-none flex items-end gap-1 justify-center ${report.maxGasLevel > 30 ? 'text-red-400' : 'text-green-400'}`}>
                                                    {report.maxGasLevel} <span className="text-[10px] mb-1">PPM</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-end min-w-[120px] w-full md:w-auto">
                                            {report.alerts > 0 ? (
                                                <div className="flex items-center gap-2 text-white font-bold bg-red-600 px-4 py-2 rounded shadow-lg shadow-red-500/20 w-full justify-center md:w-auto">
                                                    <AlertTriangle size={18} className="animate-pulse" />
                                                    <span>{report.alerts} ALERTS</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-white font-bold bg-green-600 px-4 py-2 rounded shadow-lg shadow-green-500/20 w-full justify-center md:w-auto">
                                                    <CheckCircle size={18} />
                                                    <span>CLEAR</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Expanded Details / Notes Section */}
                                    {report.notes && (
                                        <div className="pt-4 border-t border-white/10 flex items-start gap-3">
                                            <div className="text-slate-400 whitespace-nowrap text-xs font-bold uppercase tracking-wider mt-0.5">Session Status:</div>
                                            <p className="text-sm text-slate-200 font-mono leading-relaxed bg-white/5 px-3 py-1 rounded w-full">
                                                {report.notes}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Reports;
