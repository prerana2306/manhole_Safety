import { AlertTriangle, Clock, Activity, Wind } from 'lucide-react';

const EmergencyAlert = ({ type, data, onReset }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center animate-pulse-red" style={{ backgroundColor: 'rgba(20, 0, 0, 0.95)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backdropFilter: 'blur(10px)' }}>
            <div className="bg-black/80 p-8 rounded-2xl shadow-2xl text-center border-2 border-red-600 relative overflow-hidden" style={{ maxWidth: '700px', width: '90%' }}>

                {/* Background Stripes Animation */}
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, #ff0000 10px, #ff0000 20px)' }}></div>

                <div className="relative z-10">
                    <AlertTriangle size={120} className="mx-auto mb-6 text-red-500 animate-bounce" />

                    <h1 className="text-6xl font-black text-red-500 mb-2 tracking-tighter" style={{ textShadow: '0 0 20px rgba(255,0,0,0.5)' }}>DANGER</h1>
                    <h2 className="text-3xl font-bold text-white mb-8 border-b-2 border-red-800 pb-4 inline-block px-10">
                        {type === 'GAS' && <span className="flex items-center gap-4"><Wind size={36} /> CRITICAL GAS LEVEL</span>}
                        {type === 'HEART' && <span className="flex items-center gap-4"><Activity size={36} /> ABNORMAL VITALS</span>}
                        {type === 'MOTION' && <span className="flex items-center gap-4"><Activity size={36} /> NO MOVEMENT</span>}
                        {type === 'MANUAL' && <span className="flex items-center gap-4"><AlertTriangle size={36} /> EMERGENCY BUTTON</span>}
                        {type === 'TIMER_EXPIRED' && <span className="flex items-center gap-4"><Clock size={36} /> SESSION EXPIRED</span>}
                    </h2>

                    <div className="text-xl font-mono text-red-300 mb-8 bg-black/50 p-4 rounded border border-red-900/50">
                        {type === 'GAS' && `Reading: ${data.gasLevel} PPM (Safe Limit: 30)`}
                        {type === 'HEART' && `Heart Rate: ${data.heartRate} BPM`}
                        {type === 'MOTION' && `Worker has been stationary for too long`}
                        {type === 'TIMER_EXPIRED' && `Safety Session Timer has reached 00:00`}
                        {type === 'MANUAL' && `Supervisor triggered manual alarm`}
                    </div>

                    <div className="text-2xl font-bold text-white mb-8 p-4 bg-red-900/30 rounded border border-red-600 blink-text">
                        ACTION: INITIATE RESCUE PROTOCOL
                    </div>

                    <button
                        onClick={onReset}
                        className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded hover:bg-white hover:text-black transition-all text-lg tracking-widest uppercase"
                    >
                        ACKNOWLEDGE & RESET
                    </button>
                </div>
            </div>
            <style>{`
        .blink-text { animation: blink 1s linear infinite; }
        @keyframes blink { 50% { opacity: 0.5; } }
      `}</style>
        </div>
    );
};

export default EmergencyAlert;
