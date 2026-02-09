import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Heart, Wind, Activity, Clock, ShieldAlert, ArrowLeft, Battery, User, MapPin, Wifi, WifiOff, Signal, Target } from 'lucide-react';
import EmergencyAlert from '../components/EmergencyAlert';

const LiveMonitor = () => {
    const { workerId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    // SAFE STATE INITIALIZATION
    // We default to null and handle the loading state explicitly
    const [worker, setWorker] = useState(location.state?.worker || null);
    const [loadingWorker, setLoadingWorker] = useState(!location.state?.worker);

    const [connected, setConnected] = useState(false);
    const [connecting, setConnecting] = useState(true);
    const [connectionError, setConnectionError] = useState(null);
    const socketRef = useRef(null);

    // DEFAULT DATA STATE - Prevents undefined errors
    const [data, setData] = useState({
        gasLevel: 0,
        heartRate: 75,
        motion: true,
        emergencyTriggered: false,
        battery: 100,
        signalStrength: 100,
        lastComms: new Date().toISOString()
    });

    // Session Timer Logic
    // Use passed duration (in minutes) convert to seconds, or default to 30 mins
    const initialDuration = location.state?.duration ? location.state.duration * 60 : 1800;
    const [timeLeft, setTimeLeft] = useState(initialDuration);
    const [sessionStatus, setSessionStatus] = useState('ACTIVE');
    const [emergency, setEmergency] = useState(null);

    // FETCH WORKER - Only if not already present
    useEffect(() => {
        if (!worker && workerId) {
            console.log("Fetching worker details for:", workerId);
            fetch(`http://localhost:5000/api/workers/${workerId}`)
                .then(res => {
                    if (!res.ok) throw new Error("Worker not found");
                    return res.json();
                })
                .then(fetchedWorker => {
                    // Ensure location object exists even if backend misses it
                    if (!fetchedWorker.location) {
                        fetchedWorker.location = { zone: 'Unknown', manhole_id: 'N/A', type: 'General' };
                    }
                    setWorker(fetchedWorker);
                    setLoadingWorker(false);
                })
                .catch(err => {
                    console.error("Fetch Error:", err);
                    setConnectionError("Worker ID Invalid or Not Found");
                    setLoadingWorker(false);
                });
        }
    }, [workerId, worker]);

    // SOCKET CONNECTION
    useEffect(() => {
        // Don't try to connect until we have a worker
        if (!worker) return;

        // Cleanup existing socket if any
        if (socketRef.current) {
            socketRef.current.disconnect();
        }

        // Initialize Socket
        socketRef.current = io('http://localhost:5000', {
            autoConnect: false,
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 1000
        });

        const socket = socketRef.current;

        const connectToWorker = () => {
            console.log("Connecting to worker:", worker.id);
            setConnecting(true);
            setConnectionError(null);

            socket.connect();

            // Allow time for connection
            setTimeout(() => {
                if (socket.connected) {
                    socket.emit('start-monitoring', worker.id);
                }
            }, 500);
        };

        const handleConnect = () => {
            console.log("Socket Connected");
            setConnected(true);
            setConnecting(false);
            setConnectionError(null);
            if (worker?.id) {
                socket.emit('start-monitoring', worker.id);
            }
        };

        const handleDisconnect = () => {
            console.log("Socket Disconnected");
            setConnected(false);
            setConnecting(true); // Retry UI
        };

        const handleConnectError = (err) => {
            console.error("Socket Connection Error:", err);
            // Don't show error immediately, let it retry a bit, but verify connected state
            setConnected(false);
        };

        const handleSensorUpdate = (newData) => {
            if (!newData) return; // Safety check
            setData(prev => ({ ...prev, ...newData }));
            checkThresholds(newData);
            setConnecting(false);
        };

        const handleEmergency = (alertData) => {
            if (alertData?.type) {
                setEmergency(alertData.type);
            }
        };

        socket.on('connect', handleConnect);
        socket.on('disconnect', handleDisconnect);
        socket.on('connect_error', handleConnectError);
        socket.on('sensor-update', handleSensorUpdate);
        socket.on('emergency-alert', handleEmergency);

        // Start Connection
        connectToWorker();

        return () => {
            console.log("Cleaning up socket");
            socket.off('connect', handleConnect);
            socket.off('disconnect', handleDisconnect);
            socket.off('connect_error', handleConnectError);
            socket.off('sensor-update', handleSensorUpdate);
            socket.off('emergency-alert', handleEmergency);
            socket.disconnect();
        };
    }, [worker]);

    // TIMER LOGIC
    useEffect(() => {
        if (!connected) return;
        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    triggerTimerEmergency();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [connected]);

    useEffect(() => {
        if (timeLeft === 0) setSessionStatus('EXPIRED');
        else if (timeLeft < 300) setSessionStatus('WARNING');
        else setSessionStatus('ACTIVE');
    }, [timeLeft]);

    const triggerTimerEmergency = () => {
        if (!emergency) {
            socketRef.current?.emit('trigger-emergency', 'TIMER_EXPIRED');
            setEmergency('TIMER_EXPIRED');
        }
    };

    const checkThresholds = (sensorData) => {
        if (!sensorData) return;
        if (sensorData.gasLevel > 40) setEmergency('GAS');
        if (sensorData.heartRate > 140 || sensorData.heartRate < 50) setEmergency('HEART');
    };

    const formatTime = (seconds) => {
        if (isNaN(seconds)) return "00:00";
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleEndSession = async () => {
        if (!worker) return;

        const report = {
            workerId: worker.id,
            workerName: worker.name || 'Unknown',
            duration: (location.state?.duration ? location.state.duration * 60 : 1800) - timeLeft,
            avgHeartRate: 80,
            maxGasLevel: data.gasLevel,
            alerts: emergency ? 1 : 0,
            timestamp: new Date().toISOString()
        };

        try {
            await fetch('http://localhost:5000/api/session/end', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(report)
            });
        } catch (error) {
            console.error("Failed to save report:", error);
        }
        navigate('/');
    };

    const triggerManualEmergency = () => {
        socketRef.current?.emit('trigger-emergency', 'MANUAL');
        setEmergency('MANUAL');
    };

    const resetEmergency = () => {
        socketRef.current?.emit('reset-emergency');
        setEmergency(null);
    };

    const getSignalColor = (strength) => {
        if (strength > 70) return 'text-green-500';
        if (strength > 30) return 'text-yellow-500';
        return 'text-red-500';
    };

    // --- RENDER GUARDS ---

    if (loadingWorker) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-6 text-center">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <h2 className="text-xl font-bold mb-2">Connecting to Worker Node...</h2>
                <p className="text-slate-500 font-mono text-sm">Target ID: {workerId}</p>
            </div>
        );
    }

    if (!worker || connectionError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-6 text-center animate-fade-in">
                <ShieldAlert size={64} className="text-red-500 mb-6" />
                <h2 className="text-3xl font-black mb-2 tracking-wide">CONNECTION INTERRUPTED</h2>
                <p className="text-slate-400 mb-8 max-w-md mx-auto">
                    {connectionError || "Unable to retrieve worker data. The server might be unreachable or the ID is incorrect."}
                </p>

                <div className="bg-slate-900/50 p-6 rounded-xl border border-white/10 w-full max-w-sm mb-6">
                    <label className="text-xs uppercase font-bold text-blue-400 mb-2 block text-left">Manual Override</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Enter Worker ID (e.g. W001)"
                            className="input bg-black border-slate-700 text-white flex-1 font-mono uppercase"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    window.location.href = `/monitor/${e.target.value}`;
                                }
                            }}
                        />
                        <button
                            onClick={(e) => {
                                const input = e.target.previousSibling;
                                window.location.href = `/monitor/${input.value}`;
                            }}
                            className="btn btn-primary"
                        >
                            Retry
                        </button>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button onClick={() => window.location.reload()} className="btn btn-outline border-slate-600 text-white hover:bg-slate-800">
                        Refresh Page
                    </button>
                    <button onClick={() => navigate('/worker-selection')} className="btn btn-ghost text-slate-400 hover:text-white">
                        Back to Selection
                    </button>
                </div>

                <div className="mt-8 text-xs text-slate-600 font-mono">
                    <p>Debug Code: ERR_FETCH_WORKER | Server: localhost:5000</p>
                </div>
            </div>
        );
    }

    if (connecting && !connected) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-black">
                <div className="relative w-32 h-32 mb-8">
                    <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                    <div className={`absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin`}></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Wifi size={48} className="text-blue-500 animate-pulse" />
                    </div>
                </div>
                <h2 className="text-2xl font-black tracking-widest text-blue-400 animate-pulse">
                    ESTABLISHING LINK...
                </h2>
                <div className="mt-4 text-center font-mono text-slate-500">
                    <div>TARGET: {worker?.id}</div>
                    <div>LOC: {worker?.location?.manhole_id || 'UNKNOWN'}</div>
                </div>
            </div>
        );
    }

    // DEBUG LOGGING
    console.log("LiveMonitor Rendering. State:", { worker, connected, loadingWorker, connectionError });

    if (loadingWorker) {
        return (
            <div style={{ padding: '20px', color: 'white', border: '2px solid blue', background: 'rgba(0,0,0,0.8)', zIndex: 9999, position: 'relative' }}>
                <h2 className="text-xl font-bold mb-2">Connecting to Worker Node...</h2>
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-slate-500 font-mono text-sm">Target ID: {workerId}</p>
            </div>
        );
    }

    return (
        <div className="container p-4 min-h-screen flex flex-col">
            {emergency && <EmergencyAlert type={emergency} data={data} onReset={resetEmergency} />}

            {/* HUD Header */}
            <header className="flex justify-between items-center mb-6 bg-black/60 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-lg">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/worker-selection')} className="btn btn-outline p-2 border-slate-700 hover:bg-slate-800 text-white">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500'} animate-pulse`}></span>
                            <h1 className="text-xl font-black text-white tracking-widest uppercase opacity-80">
                                SAFETY MONITOR <span className="text-blue-500">v2.0</span>
                            </h1>
                        </div>
                    </div>
                </div>

                {/* Central Location Display (HUD Style) */}
                <div className="hidden md:flex flex-col items-center justify-center flex-1 mx-8 border-x border-white/5 py-1">
                    <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-[0.2em] mb-1">
                        <Target size={14} /> Active Operation
                    </div>
                    <div className="text-2xl font-bold text-white text-shadow flex items-center gap-3">
                        {/* Defensive coding here using ?. operators */}
                        <span className="text-slate-500 font-light">{worker?.location?.zone || 'Unassigned'}</span>
                        <span className="text-slate-600">/</span>
                        <span className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{worker?.location?.manhole_id || 'MH-###'}</span>
                    </div>
                    <div className={`text-xs font-mono px-2 py-0.5 rounded mt-1 ${worker?.location?.type === 'Emergency' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-300'
                        }`}>
                        TASK: {worker?.location?.type?.toUpperCase() || 'GENERAL'}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className={`flex flex-col items-end px-4 py-1 ${sessionStatus === 'EXPIRED' ? 'text-red-500 animate-pulse' :
                        sessionStatus === 'WARNING' ? 'text-yellow-500' :
                            'text-white'
                        }`}>
                        <div className="text-[10px] uppercase font-bold flex items-center gap-1 opacity-70">
                            <Clock size={10} /> Timer
                        </div>
                        <div className="text-3xl font-mono font-bold leading-none tracking-tight">
                            {formatTime(timeLeft)}
                        </div>
                    </div>

                    <button onClick={handleEndSession} className="btn bg-red-900/20 text-red-500 border border-red-900/50 hover:bg-red-900/40 h-full text-xs px-4">
                        ABORT
                    </button>
                </div>
            </header>

            {/* Connectivity Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="md:col-span-3 bg-black/60 border border-white/10 rounded-lg p-3 flex items-center justify-between px-6 backdrop-blur-md shadow-lg">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3">
                            {connected ? <Wifi size={20} className="text-green-500" /> : <WifiOff size={20} className="text-red-500" />}
                            <div>
                                <div className="text-[10px] text-slate-400 uppercase font-bold">NodeMCU Uplink</div>
                                <div className={`font-bold text-sm ${connected ? 'text-green-400' : 'text-red-400'}`}>
                                    {connected ? "LIVE DATA STREAM" : "SEARCHING..."}
                                </div>
                            </div>
                        </div>
                        <div className="h-8 w-px bg-white/10"></div>
                        <div>
                            <div className="text-[10px] text-slate-400 uppercase font-bold">Signal</div>
                            <div className="flex items-end gap-1 h-4 mt-1">
                                {[1, 2, 3, 4, 5].map(bar => (
                                    <div key={bar}
                                        className={`w-1 rounded-sm transition-all duration-300 ${(data.signalStrength / 20) >= bar
                                            ? (data.signalStrength > 60 ? 'bg-green-500' : data.signalStrength > 30 ? 'bg-yellow-500' : 'bg-red-500')
                                            : 'bg-slate-700'
                                            }`}
                                        style={{ height: `${bar * 20}%` }}
                                    ></div>
                                ))}
                                <span className={`ml-2 text-xs font-mono ${getSignalColor(data.signalStrength)}`}>{Math.round(data.signalStrength)}%</span>
                            </div>
                        </div>
                    </div>
                    <div className="text-xs text-slate-600 font-mono hidden md:block">
                        ID: {worker?.id}
                    </div>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">

                {/* Gas Level */}
                <div className="card text-center p-6 flex flex-col justify-between relative overflow-hidden bg-black/50 border-white/10 group hover:border-blue-500/40 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-50"><Wind size={32} className="text-slate-600" /></div>
                    <div className="text-left z-10">
                        <div className="text-blue-400 text-xs uppercase font-bold tracking-widest mb-1">Atmosphere</div>
                        <div className="text-white text-lg font-bold">Gas Level</div>
                    </div>

                    <div className="my-2 relative z-10 flex items-baseline justify-center gap-2">
                        <div className="text-8xl font-black tracking-tighter drop-shadow-[0_0_15px_rgba(0,0,0,0.8)]" style={{ color: data.gasLevel > 30 ? 'var(--color-danger)' : 'white' }}>
                            {data.gasLevel}
                        </div>
                        <div className="text-sm text-slate-500 font-bold uppercase orientation-sideways">PPM</div>
                    </div>

                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden z-10 mt-4">
                        <div className="h-full transition-all duration-500 shadow-[0_0_10px_currentColor]" style={{ width: `${Math.min(100, (data.gasLevel / 50) * 100)}%`, backgroundColor: data.gasLevel > 30 ? 'var(--color-danger)' : 'var(--color-success)', color: data.gasLevel > 30 ? 'var(--color-danger)' : 'var(--color-success)' }}></div>
                    </div>
                </div>

                {/* Heart Rate */}
                <div className="card text-center p-6 flex flex-col justify-between relative overflow-hidden bg-black/50 border-white/10 group hover:border-red-500/40 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-50"><Heart size={32} className="text-slate-600" /></div>
                    <div className="text-left z-10">
                        <div className="text-red-400 text-xs uppercase font-bold tracking-widest mb-1">Biometrics</div>
                        <div className="text-white text-lg font-bold">Heart Rate</div>
                    </div>

                    <div className="my-2 relative z-10 flex items-baseline justify-center gap-2">
                        <div className="text-8xl font-black tracking-tighter drop-shadow-[0_0_15px_rgba(0,0,0,0.8)] text-white">
                            {data.heartRate}
                        </div>
                        <div className="text-sm text-slate-500 font-bold uppercase">BPM</div>
                    </div>

                    {/* ECG Visualization */}
                    <div className="h-16 w-full flex items-center justify-center overflow-hidden z-10 opacity-60">
                        <svg viewBox="0 0 100 20" className="w-full h-full stroke-red-500 fill-none drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]" preserveAspectRatio="none">
                            <path d="M0,10 L10,10 L15,2 L20,18 L25,10 L35,10 L40,2 L45,18 L50,10 L100,10" vectorEffect="non-scaling-stroke" strokeWidth="2" />
                        </svg>
                    </div>
                </div>

                {/* Motion & Battery */}
                <div className="grid grid-rows-2 gap-6">
                    <div className="card flex items-center justify-between p-6 relative overflow-hidden bg-black/50 border-white/10">
                        <div>
                            <div className="text-slate-500 text-xs uppercase font-bold tracking-wider mb-2">Worker Motion</div>
                            <div className={`text-3xl font-black tracking-wider ${data.motion ? 'text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.3)]' : 'text-red-500 animate-pulse'}`}>
                                {data.motion ? "ACTIVE" : "STATIONARY"}
                            </div>
                        </div>
                        <Activity size={48} className={data.motion ? 'text-green-500/50' : 'text-red-500/50'} />
                    </div>

                    <div className="card flex items-center justify-between p-6 relative overflow-hidden bg-black/50 border-white/10">
                        <div>
                            <div className="text-slate-500 text-xs uppercase font-bold tracking-wider mb-2">Battery</div>
                            <div className="text-4xl font-bold text-white flex items-end gap-1">
                                {data.battery}<span className="text-sm mb-1 text-slate-500">%</span>
                            </div>
                        </div>
                        <Battery size={48} className={data.battery > 20 ? 'text-green-500/50' : 'text-red-500/50'} />
                    </div>
                </div>

                {/* Emergency Controls */}
                <div className="col-span-1 md:col-span-3 mt-2">
                    <button
                        onClick={triggerManualEmergency}
                        className="btn w-full py-6 text-2xl font-black tracking-[0.2em] flex items-center justify-center gap-4 transition-all uppercase bg-gradient-to-r from-red-900/80 to-red-800/80 border border-red-500/50 hover:from-red-800 hover:to-red-700 text-white shadow-[0_0_30px_rgba(239,68,68,0.2)] hover:shadow-[0_0_50px_rgba(239,68,68,0.5)] backdrop-blur-sm"
                    >
                        <ShieldAlert size={36} className="animate-pulse" />
                        INITIATE EMERGENCY PROTOCOL
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LiveMonitor;
