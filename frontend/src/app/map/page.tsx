"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Globe,
  Loader2,
  AlertCircle,
  MapPin,
  Upload,
} from "lucide-react";
import { API_URL } from "@/lib/api";
import Button from "@/components/ui/Button";

const MapViewer = dynamic(
  () => import("@/components/map/MapViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading map...
      </div>
    ),
  }
);

interface GeoFile {
  path: string;
  filename: string;
  size_bytes: number;
  modified_at: string;
  workflow_id?: string;
  run_id?: string;
}

export default function MapPage() {
  const [files, setFiles] = useState<GeoFile[]>([]);
  const [selectedPath, setSelectedPath] = useState("");
  const [manualPath, setManualPath] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [geoData, setGeoData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingFiles, setLoadingFiles] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch available geo files on mount
  useEffect(() => {
    fetch(`${API_URL}/api/geo/files`)
      .then((r) => r.json())
      .then((data) => setFiles(data.files || []))
      .catch(() => setFiles([]))
      .finally(() => setLoadingFiles(false));
  }, []);

  const loadGeoJSON = async (path: string) => {
    if (!path.trim()) return;
    setLoading(true);
    setError("");
    try {
      const r = await fetch(
        `${API_URL}/api/geo/serve?path=${encodeURIComponent(path.trim())}`
      );
      if (!r.ok) {
        const err = await r.json().catch(() => ({ detail: r.statusText }));
        throw new Error(err.detail || `Failed: ${r.status}`);
      }
      const data = await r.json();
      setGeoData(data);
      setSelectedPath(path.trim());
    } catch (e: unknown) {
      const err = e as Error;
      setError(err.message || "Failed to load file");
      setGeoData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const r = await fetch(`${API_URL}/api/geo/upload`, {
        method: "POST",
        body: formData,
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({ detail: r.statusText }));
        throw new Error(err.detail || `Upload failed: ${r.status}`);
      }
      const data = await r.json();
      setGeoData(data);
      setSelectedPath(file.name);
    } catch (e: unknown) {
      const err = e as Error;
      setError(err.message || "Failed to upload file");
      setGeoData(null);
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes > 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
    return `${(bytes / 1_000).toFixed(1)} KB`;
  };

  return (
    <div className="flex h-full flex-col bg-paper">
      {/* Header and controls */}
      <div className="shrink-0 border-b border-rule bg-surface px-4 py-4 md:px-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-[24px] font-medium leading-[30px] tracking-[-0.02em] text-ink">Map</h1>
          <p className="text-[14px] leading-5 text-mute">Show GeoJSON from a workflow run, or a file of your own.</p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {/* File selector */}
          <select
            aria-label="Choose a map file from a workflow run"
            title="Choose a map file from a workflow run"
            className="h-10 rounded-lg border border-rule-2 bg-surface px-3 text-[14px] text-ink outline-none placeholder:text-mute focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:bg-sunken disabled:text-faint select-chevron w-full cursor-pointer appearance-none pr-9 sm:w-[300px]"
            value={selectedPath}
            onChange={(e) => {
              if (e.target.value) loadGeoJSON(e.target.value);
            }}
            disabled={loading}
          >
            <option value="">
              {loadingFiles
                ? "Loading files…"
                : files.length === 0
                ? "No map files from runs yet"
                : "Choose a file from a run"}
            </option>
            {files.map((f) => (
              <option key={f.path} value={f.path}>
                {f.filename} ({formatSize(f.size_bytes)})
              </option>
            ))}
          </select>

          {/* Upload a file */}
          <input
            ref={fileInputRef}
            type="file"
            title="Upload a GeoJSON file"
            accept=".geojson,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
              e.target.value = "";
            }}
          />
          <Button
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            icon={<Upload strokeWidth={1.5} />}
          >
            Upload GeoJSON
          </Button>

          {/* A path from a run's output */}
          <div className="flex w-full min-w-0 items-center gap-2 lg:w-auto lg:flex-1">
            <label htmlFor="map-path" className="sr-only">
              File path from a run
            </label>
            <span className="relative min-w-0 flex-1">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" strokeWidth={1.5} aria-hidden="true" />
              <input
                id="map-path"
                type="text"
                placeholder="Or paste a file path from a run’s output"
                className="h-10 rounded-lg border border-rule-2 bg-surface px-3 text-[14px] text-ink outline-none placeholder:text-mute focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:bg-sunken disabled:text-faint w-full pl-9"
                value={manualPath}
                onChange={(e) => setManualPath(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") loadGeoJSON(manualPath);
                }}
              />
            </span>
            <Button onClick={() => loadGeoJSON(manualPath)} disabled={loading || !manualPath.trim()}>
              Show
            </Button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <p role="alert" className="mt-3 flex items-start gap-2 text-[13px] leading-[18px] text-[var(--no-ink)]">
            <AlertCircle className="mt-px h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            {error}
          </p>
        )}
      </div>

      {/* Map area */}
      <div className="relative flex-1">
        {loading && (
          <div className="absolute inset-0 z-[1001] flex items-center justify-center bg-[rgba(247,244,232,0.7)]" role="status">
            <span className="rounded-lg border border-rule bg-surface px-3 py-2 font-mono text-[12px] text-ink-2">Loading the map…</span>
          </div>
        )}

        {geoData ? (
          <MapViewer geoData={geoData} />
        ) : (
          <div className="flex h-full items-center justify-center p-6">
            <div className="max-w-md rounded-xl border border-dashed border-rule-2 bg-surface px-6 py-8 text-center">
              <Globe className="mx-auto mb-3 h-6 w-6 text-mute" strokeWidth={1.5} aria-hidden="true" />
              <p className="text-[15px] font-medium text-ink">No map loaded</p>
              <p className="mt-1 text-[14px] leading-5 text-ink-2">
                Choose a file from a workflow run, upload a GeoJSON file, or paste a file path.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
