import React, { useState, useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

export const ErrorBoundary: React.FC<ErrorBoundaryProps> = ({ children }) => {
  const [hasError, setHasError] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    const errorHandler = (event: ErrorEvent) => {
      console.error('Captured Global Window Error:', event.error || event.message);
      setHasError(true);
      setErrorMsg(event.message || 'Error occurred during runtime');
    };

    const rejectionHandler = (event: PromiseRejectionEvent) => {
      console.error('Captured Unhandled Rejection:', event.reason);
      setHasError(true);
      setErrorMsg(typeof event.reason === 'string' ? event.reason : event.reason?.message || 'Unhandled Promise Error');
    };

    window.addEventListener('error', errorHandler);
    window.addEventListener('unhandledrejection', rejectionHandler);

    return () => {
      window.removeEventListener('error', errorHandler);
      window.removeEventListener('unhandledrejection', rejectionHandler);
    };
  }, []);

  const handleReload = () => {
    window.location.reload();
  };

  const handleReset = () => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.reload();
  };

  if (hasError) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 text-center">
          <div className="w-16 h-16 bg-rose-500/20 text-rose-400 rounded-2xl flex items-center justify-center mx-auto border border-rose-500/30">
            <AlertTriangle className="w-8 h-8" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Terjadi Kendala Memuat Aplikasi</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Aplikasi mendeteksi kendala pada inisialisasi browser.
            </p>
          </div>

          {errorMsg && (
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-left font-mono text-[11px] text-rose-300 overflow-x-auto max-h-40">
              <p className="font-bold">{errorMsg}</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleReload}
              className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Muat Ulang Halaman</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              <span>Bersihkan Cache & Reset</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
