import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Activity, AlertTriangle, ArrowLeft, Search, Calendar, ChevronRight, MapPin, Briefcase, Hash, Edit3, CheckCircle } from 'lucide-react';

const WorkerSelection = () => {
    const [workers, setWorkers] = useState([]);
    const [searchId, setSearchId] = useState('');
    const [selectedWorker, setSelectedWorker] = useState(null);
    const [error, setError] = useState('');

    // Job Assignment State
    const [assignedLocation, setAssignedLocation] = useState('');
    const [taskType, setTaskType] = useState('Inspection');
    const [sessionDuration, setSessionDuration] = useState(30); // Default 30 mins
    const [isEditing, setIsEditing] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        fetch('http://localhost:5000/api/workers')
            .then(res => res.json())
            .then(data => setWorkers(data))
            .catch(err => console.error("Failed to fetch workers", err));
    }, []);

    const handleVerify = (e) => {
        e.preventDefault();
        setError('');
        const worker = workers.find(w => w.id === searchId.trim().toUpperCase());

        if (worker) {
            setSelectedWorker(worker);
            // Pre-fill location data
            setAssignedLocation(worker.location ? `${worker.location.manhole_id} - ${worker.location.zone}` : '');
            setTaskType(worker.location?.type || 'Inspection');
            setSessionDuration(30); // Reset duration on new worker selection
            setIsEditing(false);
        } else {
            setSelectedWorker(null);
            setError('Worker ID not found in database.');
        }
    };

    const handleStartSession = () => {
        // Update worker object with new assignment
        const updatedWorker = {
            ...selectedWorker,
            location: {
                ...selectedWorker.location,
                manhole_id: assignedLocation.split(' - ')[0] || assignedLocation, // Simple parsing
                zone: assignedLocation.includes(' - ') ? assignedLocation.split(' - ')[1] : 'Assigned Zone',
                type: taskType
            }
        };

        navigate(`/monitor/${updatedWorker.id}`, {
            state: {
                worker: updatedWorker,
                duration: sessionDuration // Pass the supervisor defined duration
            }
        });
    };

    const getRiskColor = (risk) => {
        if (risk === 'High') return 'var(--color-danger)';
        if (risk === 'Medium') return 'var(--color-warning)';
        return 'var(--color-success)';
    };

    const getInitials = (name) => {
        return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    };

    if (selectedWorker) {
        return (
            <div className="container p-6 animate-fade-in min-h-screen flex flex-col justify-center">
                <button onClick={() => setSelectedWorker(null)} className="btn btn-outline mb-6 w-fit bg-black/40 backdrop-blur-md border-slate-600 text-white">
                    <ArrowLeft size={16} className="mr-2" /> Cancel & Back
                </button>

                <div className="card max-w-5xl mx-auto overflow-hidden animate-slide-up border-t-4 shadow-2xl bg-black/60" style={{ borderColor: getRiskColor(selectedWorker.risk_category) }}>
                    <div className="flex flex-col md:flex-row">
                        {/* Profile Section (Left) */}
                        <div className="md:w-1/3 p-8 text-center border-r border-slate-700/50 relative overflow-hidden flex flex-col items-center justify-center bg-gradient-to-b from-transparent to-black/40">
                            {/* Initials Avatar */}
                            <div className="relative inline-flex items-center justify-center w-36 h-36 mb-6 rounded-full border-4 bg-slate-800/80 shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                                style={{ borderColor: getRiskColor(selectedWorker.risk_category) }}>
                                <span className="text-5xl font-black text-slate-400 tracking-widest drop-shadow-md">{getInitials(selectedWorker.name)}</span>
                                <div className={`absolute bottom-0 right-0 px-4 py-1.5 rounded-full text-xs font-bold uppercase shadow-lg border border-white/10 ${selectedWorker.risk_category === 'High' ? 'bg-red-600 text-white' :
                                    selectedWorker.risk_category === 'Medium' ? 'bg-yellow-500 text-black' :
                                        'bg-green-600 text-white'
                                    }`}>
                                    {selectedWorker.risk_category} Risk
                                </div>
                            </div>

                            <h2 className="text-3xl font-bold mb-1 text-white text-shadow">{selectedWorker.name}</h2>
                            <div className="text-mono text-blue-300 mb-6 bg-blue-900/30 px-4 py-1 rounded border border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                                {selectedWorker.id}
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm w-full">
                                <div className="p-3 bg-white/5 rounded backdrop-blur-sm border border-white/5">
                                    <div className="text-slate-400 text-xs uppercase mb-1">Age</div>
                                    <div className="font-bold text-white">{selectedWorker.age}</div>
                                </div>
                                <div className="p-3 bg-white/5 rounded backdrop-blur-sm border border-white/5">
                                    <div className="text-slate-400 text-xs uppercase mb-1">Experience</div>
                                    <div className="font-bold text-white">{selectedWorker.experience_years} Yrs</div>
                                </div>
                            </div>
                        </div>

                        {/* Details Section (Right) */}
                        <div className="md:w-2/3 p-8 flex flex-col">

                            {/* Editable Job Assignment Module */}
                            <div className="mb-8 p-6 bg-gradient-to-r from-blue-900/10 to-transparent rounded-xl border border-blue-500/30 relative group">
                                <div className="flex justify-between items-center mb-4 border-b border-blue-500/30 pb-2">
                                    <h3 className="text-sm uppercase font-bold text-blue-400 flex items-center gap-2">
                                        <Briefcase size={16} /> Job Assignment
                                    </h3>
                                    {!isEditing ? (
                                        <button onClick={() => setIsEditing(true)} className="text-xs text-blue-300 hover:text-white flex items-center gap-1 transition-colors">
                                            <Edit3 size={12} /> Edit Assignment
                                        </button>
                                    ) : (
                                        <button onClick={() => setIsEditing(false)} className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1 transition-colors">
                                            <CheckCircle size={12} /> Done
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <div className="text-slate-400 text-xs uppercase mb-1 font-bold">Site / Location</div>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                className="input bg-black/50 border-blue-500/50 focus:border-blue-400 text-white"
                                                value={assignedLocation}
                                                onChange={(e) => setAssignedLocation(e.target.value)}
                                            />
                                        ) : (
                                            <div className="font-bold text-xl flex items-center gap-2 text-white">
                                                <MapPin size={18} className="text-red-400" />
                                                {assignedLocation || 'Unassigned'}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <div className="text-slate-400 text-xs uppercase mb-1 font-bold">Task Type</div>
                                        {isEditing ? (
                                            <select
                                                className="input bg-black/50 border-blue-500/50 focus:border-blue-400 text-white"
                                                value={taskType}
                                                onChange={(e) => setTaskType(e.target.value)}
                                            >
                                                <option value="Inspection">Inspection</option>
                                                <option value="Cleaning">Cleaning</option>
                                                <option value="Repair">Repair</option>
                                                <option value="Emergency">Emergency</option>
                                            </select>
                                        ) : (
                                            <div className="font-bold text-xl flex items-center gap-2 text-white">
                                                <span className={`w-3 h-3 rounded-full ${taskType === 'Emergency' ? 'bg-red-500 animate-pulse' :
                                                    taskType === 'Cleaning' ? 'bg-blue-500' :
                                                        'bg-green-500'
                                                    }`}></span>
                                                {taskType}
                                            </div>
                                        )}
                                    </div>

                                    {/* New Session Duration Input */}
                                    <div className="md:col-span-2 border-t border-blue-500/20 pt-4 mt-2">
                                        <div className="text-slate-400 text-xs uppercase mb-1 font-bold flex items-center gap-2">
                                            <Calendar size={12} /> Max Session Duration (Minutes)
                                        </div>
                                        {isEditing ? (
                                            <div className="flex items-center gap-4">
                                                <input
                                                    type="number"
                                                    min="5"
                                                    max="240"
                                                    className="input bg-black/50 border-blue-500/50 focus:border-blue-400 text-white w-24 text-center font-mono text-lg"
                                                    value={sessionDuration}
                                                    onChange={(e) => setSessionDuration(parseInt(e.target.value) || 30)}
                                                />
                                                <span className="text-slate-500 text-sm">minutes allowed</span>
                                            </div>
                                        ) : (
                                            <div className="font-bold text-xl flex items-center gap-2 text-white font-mono">
                                                {sessionDuration} <span className="text-sm text-slate-500 font-sans mt-1">MINUTES</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                {isEditing && <p className="text-xs text-blue-300/70 mt-3 animate-pulse">Update the job details before starting the session.</p>}
                            </div>

                            {/* Medical & Safety Grid */}
                            <div className="flex-1">
                                <h3 className="text-sm uppercase font-bold text-slate-500 mb-4 border-b border-slate-700/50 pb-2">
                                    Safety Profile
                                </h3>

                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    <div className="bg-white/5 p-4 rounded border border-white/5 hover:bg-white/10 transition-colors">
                                        <div className="flex items-center gap-2 text-slate-400 text-xs uppercase mb-1">
                                            <Activity size={14} /> Medical Conditions
                                        </div>
                                        <div className="font-medium text-white">
                                            {selectedWorker.medical_conditions ? selectedWorker.medical_conditions.join(", ") : "None"}
                                        </div>
                                    </div>

                                    <div className="bg-white/5 p-4 rounded border border-white/5 hover:bg-white/10 transition-colors">
                                        <div className="flex items-center gap-2 text-slate-400 text-xs uppercase mb-1">
                                            <AlertTriangle size={14} /> Incidents
                                        </div>
                                        <div className={`font-medium ${selectedWorker.incidents_count > 0 ? 'text-warning' : 'text-success'}`}>
                                            {selectedWorker.incidents_count} Past Alerts
                                        </div>
                                    </div>

                                    <div className="bg-white/5 p-4 rounded border border-white/5 hover:bg-white/10 transition-colors">
                                        <div className="flex items-center gap-2 text-slate-400 text-xs uppercase mb-1">
                                            <User size={14} /> Fitness Status
                                        </div>
                                        <div className={`font-medium ${selectedWorker.fitness_status === 'Fit' ? 'text-success' : 'text-warning'}`}>
                                            {selectedWorker.fitness_status?.toUpperCase()}
                                        </div>
                                    </div>

                                    <div className="bg-white/5 p-4 rounded border border-white/5 hover:bg-white/10 transition-colors">
                                        <div className="flex items-center gap-2 text-slate-400 text-xs uppercase mb-1">
                                            <Calendar size={14} /> Last Shift
                                        </div>
                                        <div className="font-medium text-white">
                                            {selectedWorker.last_work_date || 'N/A'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleStartSession}
                                className="btn btn-primary w-full flex justify-center items-center gap-2 text-lg py-5 shadow-[0_0_25px_rgba(59,130,246,0.3)] hover:shadow-[0_0_40px_rgba(59,130,246,0.5)] hover:scale-[1.02] transition-all font-bold tracking-wide uppercase bg-gradient-to-r from-blue-600 to-blue-500 border-none text-white border-t border-white/20"
                            >
                                Confirm Assignment & Start <ChevronRight strokeWidth={3} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Search Mode (Initial View)
    return (
        <div className="container p-6 flex flex-col items-center justify-center min-h-[85vh]">
            <button
                onClick={() => navigate('/')}
                className="absolute top-6 left-6 btn btn-outline bg-black/40 backdrop-blur-md text-white border-white/20 hover:bg-white/10"
            >
                <ArrowLeft size={16} className="mr-2" /> Dashboard
            </button>

            <div className="text-center mb-10 animate-fade-in relative z-10">
                <div className="inline-flex items-center justify-center p-5 bg-blue-500/10 rounded-full mb-6 border border-blue-400/30 shadow-[0_0_30px_rgba(59,130,246,0.15)] ring-1 ring-blue-500/20">
                    <Search size={40} className="text-blue-400" />
                </div>
                <h1 className="text-6xl font-black mb-4 text-white tracking-tighter drop-shadow-lg">
                    IDENTIFY WORKER
                </h1>
                <p className="text-xl text-blue-200/60 max-w-lg mx-auto font-light">
                    Enter the assigned ID to retrieve safety profile and work location details.
                </p>
            </div>

            <div className="card w-full max-w-lg p-10 animate-slide-up bg-black/60 backdrop-blur-xl border border-white/10 shadow-2xl relative overflow-hidden group">
                {/* Decorative background glow */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"></div>

                <form onSubmit={handleVerify} className="space-y-6 relative z-10">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="WORKER ID (e.g. W001)"
                            className="input relative z-10 text-center text-3xl tracking-[0.2em] uppercase font-mono py-6 bg-black/40 border-slate-600 focus:border-blue-400 transition-all placeholder:text-slate-600 focus:shadow-[0_0_30px_rgba(59,130,246,0.15)] text-white"
                            value={searchId}
                            onChange={(e) => setSearchId(e.target.value)}
                            autoFocus
                        />
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/40 text-red-200 p-4 rounded text-center font-bold flex items-center justify-center gap-2 animate-shake shadow-inner">
                            <AlertTriangle size={20} /> {error}
                        </div>
                    )}

                    <button type="submit" className="btn w-full py-5 text-xl font-bold tracking-widest uppercase bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40 hover:shadow-blue-600/40 transition-all duration-300 border-t border-white/10">
                        Verify Identity
                    </button>
                </form>
            </div>
        </div>
    );
};

export default WorkerSelection;
