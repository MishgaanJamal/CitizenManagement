"use client";

import { useState } from "react";
import { Database, Trash2 } from "lucide-react";
import { clearAllData, loadSampleData } from "@/lib/storage";

export default function DemoDataControls({ count }: { count: number }) {
  const [message, setMessage] = useState<string | null>(null);

  const onLoad = () => {
    loadSampleData();
    setMessage("10 sample complaints loaded.");
  };

  const onClear = () => {
    if (count === 0) return;
    if (window.confirm(`Delete all ${count} complaint(s) stored in this browser? This cannot be undone.`)) {
      clearAllData();
      setMessage("All demonstration data cleared.");
    }
  };

  return (
    <div className="flex flex-col items-start gap-2 md:items-end">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-navy" onClick={onLoad}>
          <Database className="h-4 w-4" aria-hidden />
          Load sample data
        </button>
        <button type="button" className="btn-danger" onClick={onClear} disabled={count === 0}>
          <Trash2 className="h-4 w-4" aria-hidden />
          Clear demo data
        </button>
      </div>
      <p className="min-h-4 text-xs text-slate-500" role="status">
        {message}
      </p>
    </div>
  );
}
