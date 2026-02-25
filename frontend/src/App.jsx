import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import CPUDetail from './components/CPUDetail';
import FanDetail from './components/FanDetail';
import DiskDetail from './components/DiskDetail';
import RAMDetail from './components/RAMDetail';
import BatteryDetail from './components/BatteryDetail';
import USBDetail from './components/USBDetail';
import KeyboardTester from './components/KeyboardTester';
import { diagnosticsAPI } from './services/api';

function App() {
    const [diagnostics, setDiagnostics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(new Date());

    const fetchDiagnostics = async () => {
        try {
            const response = await diagnosticsAPI.getAllDiagnostics();
            setDiagnostics(response.data);
            setError(null);
            setLastUpdate(new Date());
        } catch (err) {
            setError('Failed to connect to backend. Make sure the backend server is running on port 8000.');
            console.error('Error fetching diagnostics:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Initial fetch
        fetchDiagnostics();

        // Refresh every 3 seconds
        const interval = setInterval(fetchDiagnostics, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <Router>
            <div className="min-h-screen bg-dark-bg">
                <Header lastUpdate={lastUpdate} />

                <main className="container mx-auto px-6 py-8">
                    {loading && (
                        <div className="flex items-center justify-center h-96">
                            <div className="text-center">
                                <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent-blue mb-4"></div>
                                <p className="text-gray-400 text-lg">Loading diagnostics...</p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="glass rounded-2xl p-8 border-2 border-accent-red glow-red">
                            <div className="flex items-center gap-4">
                                <div className="text-5xl">⚠️</div>
                                <div>
                                    <h3 className="text-2xl font-bold text-accent-red mb-2">Connection Error</h3>
                                    <p className="text-gray-300">{error}</p>
                                    <p className="text-gray-400 mt-2 text-sm">
                                        Run: <code className="bg-dark-card px-2 py-1 rounded">python backend/src/api/main.py</code>
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {!loading && !error && diagnostics && (
                        <Routes>
                            <Route path="/" element={<Dashboard diagnostics={diagnostics} />} />
                            <Route path="/cpu" element={<CPUDetail data={diagnostics.cpu} />} />
                            <Route path="/fan" element={<FanDetail data={diagnostics.fan} />} />
                            <Route path="/disk" element={<DiskDetail data={diagnostics.disk} />} />
                            <Route path="/ram" element={<RAMDetail data={diagnostics.ram} />} />
                            <Route path="/battery" element={<BatteryDetail data={diagnostics.battery} />} />
                            <Route path="/usb" element={<USBDetail data={diagnostics.usb} />} />
                            <Route path="/keyboard" element={<KeyboardTester />} />
                        </Routes>
                    )}
                </main>
            </div>
        </Router>
    );
}

function Header({ lastUpdate }) {
    const location = useLocation();

    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/') return 'System Diagnostics';
        if (path === '/cpu') return 'CPU Diagnostics';
        if (path === '/fan') return 'Fan Diagnostics';
        if (path === '/disk') return 'Disk Health';
        if (path === '/ram') return 'RAM Status';
        if (path === '/battery') return 'Battery Health';
        if (path === '/usb') return 'USB Devices';
        if (path === '/keyboard') return 'Keyboard Tester';
        return 'System Diagnostics';
    };

    return (
        <header className="glass border-b border-dark-border sticky top-0 z-50">
            <div className="container mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="flex items-center gap-3 group">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center glow transition-smooth group-hover:scale-110">
                                <span className="text-2xl">🔧</span>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold gradient-text">{getPageTitle()}</h1>
                                <p className="text-xs text-gray-400">Hardware Monitoring & Diagnostics</p>
                            </div>
                        </Link>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="text-right">
                            <p className="text-xs text-gray-400">Last Update</p>
                            <p className="text-sm font-medium text-gray-300">
                                {lastUpdate.toLocaleTimeString()}
                            </p>
                        </div>

                        {location.pathname !== '/' && (
                            <Link
                                to="/"
                                className="px-4 py-2 rounded-lg bg-dark-card hover:bg-dark-hover border border-dark-border transition-smooth flex items-center gap-2"
                            >
                                <span>←</span>
                                <span>Dashboard</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default App;
