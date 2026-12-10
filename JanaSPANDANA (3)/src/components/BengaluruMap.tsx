import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CivicIssue } from '../types';
import { BENGALURU_CENTER, CATEGORY_BY_ID, STATUS_META } from '../constants/bengaluru';

interface BengaluruMapProps {
  issues?: CivicIssue[];
  onSelectIssue?: (issue: CivicIssue) => void;
  pickerMode?: boolean;
  pickedCoords?: { lat: number; lng: number };
  onPickCoords?: (lat: number, lng: number) => void;
  heightClass?: string;
  flyToCoords?: [number, number] | null;
  zoom?: number;
}

function createPinIcon(hexColor: string, isPicker = false): L.DivIcon {
  const size = isPicker ? 36 : 30;
  const svg = `
    <svg width="${size}" height="${size + 8}" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 1C8.268 1 2 7.268 2 15C2 25.5 16 38.5 16 38.5C16 38.5 30 25.5 30 15C30 7.268 23.732 1 16 1Z" fill="${hexColor}" stroke="#FFFFFF" stroke-width="2.5"/>
      <circle cx="16" cy="15" r="5" fill="#FFFFFF"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'janaspandana-pin',
    iconSize: [size, size + 8],
    iconAnchor: [size / 2, size + 6],
    popupAnchor: [0, -(size + 2)],
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function BengaluruMap({
  issues = [],
  onSelectIssue,
  pickerMode = false,
  pickedCoords,
  onPickCoords,
  heightClass = 'h-[420px]',
  flyToCoords,
  zoom = 12,
}: BengaluruMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);
  const onPickRef = useRef(onPickCoords);
  const onSelectRef = useRef(onSelectIssue);

  onPickRef.current = onPickCoords;
  onSelectRef.current = onSelectIssue;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = pickedCoords
      ? [pickedCoords.lat, pickedCoords.lng]
      : BENGALURU_CENTER;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = layerGroup;
    mapRef.current = map;

    if (pickerMode) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onPickRef.current?.(e.latlng.lat, e.latlng.lng);
      });
    }

    // Ensure crisp tile layout after mount transitions
    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      pickerMarkerRef.current = null;
    };
  }, [pickerMode, zoom]);

  // Smooth flyTo when requested (e.g., Ward selection or GPS locate)
  useEffect(() => {
    if (!mapRef.current || !flyToCoords) return;
    mapRef.current.flyTo(flyToCoords, Math.max(mapRef.current.getZoom(), 14), {
      duration: 0.65,
    });
  }, [flyToCoords]);

  // Manage Picker Marker in pickerMode
  useEffect(() => {
    if (!pickerMode || !mapRef.current || !pickedCoords) return;

    const position: [number, number] = [pickedCoords.lat, pickedCoords.lng];
    if (!pickerMarkerRef.current) {
      const marker = L.marker(position, {
        draggable: true,
        icon: createPinIcon('#1E293B', true),
      }).addTo(mapRef.current);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onPickRef.current?.(pos.lat, pos.lng);
      });

      pickerMarkerRef.current = marker;
    } else {
      pickerMarkerRef.current.setLatLng(position);
    }
  }, [pickerMode, pickedCoords]);

  // Render issue markers in standard display mode
  useEffect(() => {
    if (pickerMode || !markersLayerRef.current) return;
    const layer = markersLayerRef.current;
    layer.clearLayers();

    issues.forEach((issue) => {
      const statusMeta = STATUS_META[issue.status];
      const catMeta = CATEGORY_BY_ID[issue.category];
      const pinColor =
        issue.status === 'reopened' || issue.severity === 'emergency'
          ? '#DC2626'
          : statusMeta.hexColor;

      const marker = L.marker([issue.latitude, issue.longitude], {
        icon: createPinIcon(pinColor, false),
      });

      const popupEl = document.createElement('div');
      popupEl.className = 'p-3.5 text-slate-900 font-sans';
      popupEl.innerHTML = `
        <div class="text-[11px] font-mono text-slate-500 mb-1">${escapeHtml(issue.id)} · ${escapeHtml(statusMeta.label)}</div>
        <div class="text-sm font-semibold text-slate-900 leading-snug mb-1">${escapeHtml(issue.title)}</div>
        <div class="text-xs text-slate-600 mb-2.5">${escapeHtml(catMeta.shortLabel)} · ${escapeHtml(issue.ward)}</div>
        <div class="flex items-center justify-between pt-2 border-t border-slate-100">
          <span class="text-xs font-medium text-slate-700">${issue.upvotes.length} ${issue.upvotes.length === 1 ? 'upvote' : 'upvotes'}</span>
          <button type="button" data-open-issue="${escapeHtml(issue.id)}" class="text-xs font-semibold text-slate-900 underline underline-offset-2 hover:text-emerald-700 cursor-pointer">
            Inspect Report
          </button>
        </div>
      `;

      const openBtn = popupEl.querySelector('[data-open-issue]');
      if (openBtn) {
        openBtn.addEventListener('click', () => {
          onSelectRef.current?.(issue);
        });
      }

      marker.bindPopup(popupEl, { maxWidth: 280 });
      marker.addTo(layer);
    });
  }, [issues, pickerMode]);

  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div
        ref={containerRef}
        className={`w-full ${heightClass}`}
        aria-label={
          pickerMode
            ? 'Interactive Bengaluru location picker map'
            : 'Live Bengaluru civic issues map'
        }
      />
      {!pickerMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-600" aria-hidden="true" />
              Reported / In Progress
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-800" aria-hidden="true" />
              Pending Verification
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
              Verified Fixed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-600" aria-hidden="true" />
              Emergency / Reopened
            </span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-slate-500">
            Bengaluru · 12.9716°N, 77.5946°E
          </span>
        </div>
      )}
    </div>
  );
}
