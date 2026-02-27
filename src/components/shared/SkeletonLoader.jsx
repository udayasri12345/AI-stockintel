import React from 'react';

export default function SkeletonLoader({ type = 'card' }) {
    if (type === 'card') {
        return (
            <div className="card p-5 h-full">
                <div className="flex items-center justify-between mb-4">
                    <div className="skeleton h-6 w-24"></div>
                    <div className="skeleton h-8 w-8 rounded-full"></div>
                </div>
                <div className="skeleton h-10 w-32 mb-4"></div>
                <div className="skeleton h-4 w-48 mb-2"></div>
                <div className="skeleton h-4 w-40"></div>
            </div>
        );
    }

    if (type === 'metric') {
        return (
            <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] relative overflow-hidden">
                <div className="skeleton h-4 w-20 mb-2"></div>
                <div className="skeleton h-8 w-24"></div>
            </div>
        );
    }

    if (type === 'news') {
        return (
            <div className="card p-4 flex gap-4">
                <div className="flex-1">
                    <div className="skeleton h-4 w-24 mb-3"></div>
                    <div className="skeleton h-5 w-full mb-2"></div>
                    <div className="skeleton h-5 w-3/4 mb-3"></div>
                    <div className="skeleton h-3 w-full mb-1"></div>
                    <div className="skeleton h-3 w-5/6"></div>
                </div>
            </div>
        );
    }

    if (type === 'chart') {
        return (
            <div className="card p-6 h-[400px] flex flex-col">
                <div className="flex justify-between mb-6">
                    <div className="skeleton h-6 w-32"></div>
                    <div className="flex gap-2">
                        <div className="skeleton h-8 w-12"></div>
                        <div className="skeleton h-8 w-12"></div>
                        <div className="skeleton h-8 w-12"></div>
                    </div>
                </div>
                <div className="flex-1 skeleton rounded-lg"></div>
            </div>
        );
    }

    return <div className="skeleton h-32 w-full"></div>;
}
