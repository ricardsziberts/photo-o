import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Checkpoint, Submission } from '../../types';
import { Locate, Flag, Camera, Check } from 'lucide-react';

interface CourseMapViewProps {
  checkpoints: Checkpoint[];
  submissions: Submission[];
  onSelectCheckpoint: (cp: Checkpoint) => void;
  userLat: number | null;
  userLon: number | null;
  onFinishClick: () => void;
}

export const CourseMapView: React.FC<CourseMapViewProps> = ({
  checkpoints,
  submissions,
  onSelectCheckpoint,
  userLat,
  userLon,
  onFinishClick,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  // Map Initialization
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Default center: Riga center or first CP
      const defaultCenter: [number, number] = checkpoints.length > 0
        ? [checkpoints[0].latitude, checkpoints[0].longitude]
        : [56.9496, 24.1052];

      const map = L.map(mapContainerRef.current, {
        center: defaultCenter,
        zoom: 15,
        zoomControl: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Custom zoom control in bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      markersGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }
  }, []);

  // Update Checkpoint Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    const submissionMap = new Map<string, Submission>();
    submissions.forEach((s) => submissionMap.set(s.checkpoint_id, s));

    const bounds = L.latLngBounds([]);

    checkpoints.forEach((cp) => {
      const sub = submissionMap.get(cp.checkpoint_id);
      let statusClass = 'not-visited';
      let iconSymbol = `${cp.checkpoint_number}`;

      if (sub) {
        if (sub.sync_status === 'SUBMITTED' || sub.validation_status === 'VALID') {
          statusClass = 'submitted';
          iconSymbol = '✓';
        } else {
          statusClass = 'photo-taken';
          iconSymbol = '📷';
        }
      }

      const customIcon = L.divIcon({
        className: '',
        html: `<div class="custom-cp-marker ${statusClass}">
                 <span>${iconSymbol}</span>
               </div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const marker = L.marker([cp.latitude, cp.longitude], { icon: customIcon });

      marker.on('click', () => {
        onSelectCheckpoint(cp);
      });

      markersGroup.addLayer(marker);
      bounds.extend([cp.latitude, cp.longitude]);
    });

    if (checkpoints.length > 0 && !userLat) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [checkpoints, submissions]);

  // Update User GPS Marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || userLat === null || userLon === null) return;

    const userLatLng: [number, number] = [userLat, userLon];

    if (!userMarkerRef.current) {
      const userIcon = L.divIcon({
        className: '',
        html: `<div style="width: 24px; height: 24px; background: #3b82f6; border: 3px solid white; border-radius: 50%; box-shadow: 0 0 12px rgba(59, 130, 246, 0.8);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      userMarkerRef.current = L.marker(userLatLng, { icon: userIcon }).addTo(map);
    } else {
      userMarkerRef.current.setLatLng(userLatLng);
    }
  }, [userLat, userLon]);

  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (userLat !== null && userLon !== null) {
      map.flyTo([userLat, userLon], 16);
    } else if (checkpoints.length > 0) {
      map.flyTo([checkpoints[0].latitude, checkpoints[0].longitude], 15);
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-60px)] bg-slate-950 overflow-hidden">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Floating Legend & Info */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
        <div className="glass-panel px-3 py-1.5 flex items-center gap-3 text-xs font-semibold pointer-events-auto">
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-blue-600 inline-block"></span>
            <span className="text-slate-300">To Visit</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block animate-pulse"></span>
            <span className="text-amber-300">Photo Taken</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
            <span className="text-emerald-300">Submitted</span>
          </div>
        </div>

        <button
          onClick={handleRecenter}
          className="w-10 h-10 rounded-xl bg-slate-900/90 text-blue-400 border border-slate-700 flex items-center justify-center shadow-lg pointer-events-auto active:scale-95"
          title="Recenter Map"
        >
          <Locate className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Floating Finish Button */}
      <div className="absolute bottom-6 left-4 right-4 z-10 flex justify-center pointer-events-none">
        <button
          onClick={onFinishClick}
          className="btn btn-danger btn-lg shadow-2xl shadow-red-600/40 pointer-events-auto flex items-center gap-2 px-8 py-4 text-base rounded-2xl"
        >
          <Flag className="w-6 h-6 fill-current" />
          <span>FINISH COURSE</span>
        </button>
      </div>
    </div>
  );
};
