import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import WorkerSelection from './pages/WorkerSelection';
import LiveMonitor from './pages/LiveMonitor';
import Reports from './pages/Reports';

function App() {
  const [user, setUser] = useState(null);

  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route
            path="/"
            element={user ? <Dashboard user={user} /> : <Navigate to="/login" />}
          />
          <Route
            path="/worker-select"
            element={user ? <WorkerSelection /> : <Navigate to="/login" />}
          />
          <Route
            path="/monitor"
            element={<Navigate to="/worker-select" replace />}
          />
          <Route
            path="/monitor/:workerId"
            element={user ? <LiveMonitor /> : <Navigate to="/login" />}
          />
          <Route
            path="/reports"
            element={user ? <Reports /> : <Navigate to="/login" />}
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
