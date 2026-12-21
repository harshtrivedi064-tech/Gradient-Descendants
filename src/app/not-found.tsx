import Link from "next/link";
import { ArrowLeft, Terminal } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 pt-20">
      <div className="glass-panel rounded-3xl p-8 sm:p-12 max-w-lg text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/40 bg-violet-500/15 text-cyan-300">
          <Terminal className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-violet-400">
            Error 404 • Signal Lost
          </p>
          <h1 className="font-display text-4xl font-extrabold gradient-text">
            Route Not Found
          </h1>
          <p className="text-sm text-muted">
            The requested coordinate does not exist in the Gradient Descendants
            command matrix.
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
