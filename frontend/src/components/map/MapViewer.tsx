"use client";

import { useEffect, useCallback, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import { Maximize, Minus, Plus } from "lucide-react";
import L from "leaflet";

// Fix Leaflet default marker icon (webpack breaks asset URLs)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface MapViewerProps {
  geoData: GeoJSON.FeatureCollection;
}

/** Invalidate map size after mount so tiles render correctly */
function InvalidateSize() {
  const map = useMap();
  useEffect(() => {
    // Small delay to let the container fully render
    const timer = setTimeout(() => map.invalidateSize(), 200);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

/** Auto-fit map bounds to data extent */
function FitBounds({
  geoData,
  onBoundsReady,
}: {
  geoData: GeoJSON.FeatureCollection;
  onBoundsReady: (bounds: L.LatLngBounds) => void;
}) {
  const map = useMap();
  useEffect(() => {
    if (geoData?.features?.length > 0) {
      const layer = L.geoJSON(geoData);
      const bounds = layer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50] });
        onBoundsReady(bounds);
      }
    }
  }, [geoData, map, onBoundsReady]);
  return null;
}

/** Map control buttons (zoom, reset) */
function MapControls({
  dataBounds,
}: {
  dataBounds: L.LatLngBounds | null;
}) {
  const map = useMap();

  const zoomIn = () => map.zoomIn();
  const zoomOut = () => map.zoomOut();
  const resetView = () => {
    if (dataBounds && dataBounds.isValid()) {
      map.fitBounds(dataBounds, { padding: [50, 50] });
    } else {
      map.setView([32.0, -100.0], 5);
    }
  };

  const btnClass =
    "flex h-8 w-8 select-none items-center justify-center text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink";

  return (
    <div className="absolute left-3 top-3 z-[1000] flex flex-col gap-0.5 rounded-lg border border-rule bg-surface p-1">
      <button type="button" onClick={zoomIn} title="Zoom in" aria-label="Zoom in" className={`${btnClass} rounded-md`}>
        <Plus className="h-4 w-4" strokeWidth={1.5} />
      </button>
      <button type="button" onClick={zoomOut} title="Zoom out" aria-label="Zoom out" className={`${btnClass} rounded-md`}>
        <Minus className="h-4 w-4" strokeWidth={1.5} />
      </button>
      <button type="button" onClick={resetView} title="Fit to the data" aria-label="Fit to the data" className={`${btnClass} rounded-md`}>
        <Maximize className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}

/** Feature properties come from data files: never insert them as HTML. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

export default function MapViewer({ geoData }: MapViewerProps) {
  const featureCount = geoData?.features?.length ?? 0;
  const [dataBounds, setDataBounds] = useState<L.LatLngBounds | null>(null);

  const handleBoundsReady = useCallback((bounds: L.LatLngBounds) => {
    setDataBounds(bounds);
  }, []);

  const onEachFeature = (
    feature: GeoJSON.Feature,
    layer: L.Layer
  ) => {
    if (feature.properties) {
      const rows = Object.entries(feature.properties)
        .filter(([, v]) => v !== null && v !== undefined && v !== "")
        .slice(0, 20)
        .map(
          ([k, v]) =>
            `<tr><td style="font-family:var(--font-mono);font-size:11px;color:#6F6A62;padding:2px 10px 2px 0;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td><td style="padding:2px 0;color:#0E0F12">${escapeHtml(String(v))}</td></tr>`
        )
        .join("");
      layer.bindPopup(`<table style="font-family:var(--font-sans);font-size:13px;line-height:18px">${rows}</table>`, {
        maxWidth: 320,
        maxHeight: 250,
      });
    }
  };

  const pointToLayer = (_: GeoJSON.Feature, latlng: L.LatLng) => {
    return L.circleMarker(latlng, {
      radius: 5,
      fillColor: "#0E0F12",
      color: "#FFFFFF",
      weight: 1.5,
      opacity: 1,
      fillOpacity: 0.85,
    });
  };

  return (
    <div className="relative w-full h-full">
      {/* Point count badge */}
      <div className="absolute right-3 top-3 z-[1000] rounded-md border border-rule bg-surface px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink-2 tabular">
        {featureCount.toLocaleString("en-US")} features
      </div>

      <MapContainer
        center={[32.0, -100.0]}
        zoom={5}
        zoomControl={false}
        className="w-full h-full"
        style={{ minHeight: "500px", background: "#F7F4E8" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {geoData && (
          <GeoJSON
            key={JSON.stringify(geoData).slice(0, 100)}
            data={geoData}
            onEachFeature={onEachFeature}
            pointToLayer={pointToLayer}
            style={() => ({ color: "#2F6F73", weight: 2, fillColor: "#2F6F73", fillOpacity: 0.12 })}
          />
        )}
        <InvalidateSize />
        <FitBounds geoData={geoData} onBoundsReady={handleBoundsReady} />
        <MapControls dataBounds={dataBounds} />
      </MapContainer>
    </div>
  );
}
