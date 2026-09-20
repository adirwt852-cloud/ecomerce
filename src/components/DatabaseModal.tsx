import React, { useState } from 'react';
import { X, Database, Server, HardDrive, RefreshCw, AlertCircle } from 'lucide-react';
import { DatabaseStats } from '../types.ts';

interface DatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: DatabaseStats | null;
  onResetDb: () => Promise<void>;
}

export const DatabaseModal: React.FC<DatabaseModalProps> = ({
  isOpen,
  onClose,
  stats,
  onResetDb,
}) => {
  const [isResetting, setIsResetting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleReset = async () => {
    if (!window.confirm('Reset database to default seed records?')) return;
    setIsResetting(true);
    setMessage(null);
    try {
      await onResetDb();
      setMessage('Database successfully reset to initial seed!');
    } catch (err: any) {
      setMessage('Failed to reset: ' + err.message);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-zinc-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900">Database & Backend Inspector</h3>
              <p className="text-xs text-zinc-500">Live Express API & Persistent Storage</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          {message && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl">
              <span className="text-zinc-500 font-medium">Products in DB</span>
              <p className="text-xl font-bold text-zinc-900 mt-1">
                {stats?.totalProducts ?? 0}
              </p>
            </div>

            <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl">
              <span className="text-zinc-500 font-medium">Recorded Orders</span>
              <p className="text-xl font-bold text-zinc-900 mt-1">
                {stats?.totalOrders ?? 0}
              </p>
            </div>

            <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl">
              <span className="text-zinc-500 font-medium">Total DB Revenue</span>
              <p className="text-xl font-bold text-emerald-700 mt-1">
                ${stats?.totalRevenue ? stats.totalRevenue.toFixed(2) : '0.00'}
              </p>
            </div>

            <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl">
              <span className="text-zinc-500 font-medium">Backend Server</span>
              <p className="text-sm font-bold text-zinc-900 mt-1 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Port 3000 Active
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-zinc-700 font-semibold">
              <HardDrive className="w-4 h-4 text-zinc-500" />
              <span>Storage Configuration</span>
            </div>
            <p className="text-zinc-500 text-[11px] leading-relaxed">
              {stats?.storageType || 'File-backed JSON Database with atomic read/writes'}
            </p>
            <div className="pt-2 border-t border-zinc-200 text-zinc-400 text-[11px] flex justify-between">
              <span>Last DB mutation:</span>
              <span className="font-mono text-zinc-600">
                {stats?.lastUpdated ? new Date(stats.lastUpdated).toLocaleTimeString() : 'N/A'}
              </span>
            </div>
          </div>

          {/* Reset button */}
          <div className="pt-2 flex justify-between items-center">
            <button
              onClick={handleReset}
              disabled={isResetting}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-zinc-300 hover:bg-zinc-100 rounded-xl text-zinc-700 font-semibold transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
              <span>Reset to Seed Data</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold rounded-xl transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
