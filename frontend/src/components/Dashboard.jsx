import React from 'react';
import { Link } from 'react-router-dom';
import StatusCard from './StatusCard';
import SystemInfoBanner from './SystemInfoBanner';

function Dashboard({ diagnostics }) {
    const components = [
        {
            name: 'CPU',
            icon: '🖥️',
            path: '/cpu',
            data: diagnostics.cpu,
            gradient: 'from-blue-500 to-cyan-500'
        },
        {
            name: 'Fan',
            icon: '🌀',
            path: '/fan',
            data: diagnostics.fan,
            gradient: 'from-cyan-500 to-teal-500'
        },
        {
            name: 'Disk',
            icon: '💾',
            path: '/disk',
            data: diagnostics.disk,
            gradient: 'from-purple-500 to-pink-500'
        },
        {
            name: 'RAM',
            icon: '🧠',
            path: '/ram',
            data: diagnostics.ram,
            gradient: 'from-pink-500 to-rose-500'
        },
        {
            name: 'Battery',
            icon: '🔋',
            path: '/battery',
            data: diagnostics.battery,
            gradient: 'from-green-500 to-emerald-500'
        },
        {
            name: 'USB',
            icon: '🔌',
            path: '/usb',
            data: diagnostics.usb,
            gradient: 'from-yellow-500 to-orange-500'
        }
    ];

    return (
        <div className="space-y-8">
            {/* System Info Banner */}
            <SystemInfoBanner />

            {/* System Overview */}
            <div className="glass rounded-2xl p-8 border border-dark-border">
                <h2 className="text-3xl font-bold mb-2 gradient-text">System Health Overview</h2>
                <p className="text-gray-400">Real-time hardware monitoring and diagnostics</p>
            </div>

            {/* Status Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {components.map((component) => (
                    <StatusCard
                        key={component.name}
                        name={component.name}
                        icon={component.icon}
                        path={component.path}
                        data={component.data}
                        gradient={component.gradient}
                    />
                ))}

                {/* Keyboard Tester Card */}
                <Link
                    to="/keyboard"
                    className="glass rounded-2xl p-6 border border-dark-border hover:border-accent-purple transition-smooth group cursor-pointer"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className={`w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-3xl group-hover:scale-110 transition-smooth`}>
                            ⌨️
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-400">Testing Tool</p>
                            <p className="text-2xl font-bold text-white">Keyboard</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <p className="text-gray-300">Test keyboard functionality</p>
                        <p className="text-sm text-gray-400">Interactive key testing tool</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                        <span className="text-accent-purple font-medium">Open Tester →</span>
                    </div>
                </Link>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass rounded-xl p-6 border border-dark-border">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-accent-blue/20 flex items-center justify-center text-2xl">
                            📊
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Monitoring</p>
                            <p className="text-2xl font-bold text-white">{components.length} Components</p>
                        </div>
                    </div>
                </div>

                <div className="glass rounded-xl p-6 border border-dark-border">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-accent-green/20 flex items-center justify-center text-2xl">
                            ✅
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Status</p>
                            <p className="text-2xl font-bold text-accent-green">
                                {components.filter(c => c.data.status === 'GREEN').length} Healthy
                            </p>
                        </div>
                    </div>
                </div>

                <div className="glass rounded-xl p-6 border border-dark-border">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-accent-yellow/20 flex items-center justify-center text-2xl">
                            ⚡
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Updates</p>
                            <p className="text-2xl font-bold text-white">Every 3s</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
