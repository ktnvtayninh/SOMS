'use client';

import { useEffect, useState, useRef } from 'react';
import api from '@/lib/api';

// Leaflet will be loaded dynamically to avoid SSR issues
declare global {
    interface Window {
        L: any;
    }
}

interface Zone {
    id: string;
    zoneCode: string;
    zoneName: string;
    zoneType: 'URBAN' | 'RURAL';
    complexityFactor: number;
    assignedUserName?: string;
}

export default function GisPage() {
    const mapRef = useRef<HTMLDivElement>(null);
    const [map, setMap] = useState<any>(null);
    const [zones, setZones] = useState<Zone[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
    const [leafletLoaded, setLeafletLoaded] = useState(false);

    // Load Leaflet dynamically
    useEffect(() => {
        if (typeof window !== 'undefined' && !window.L) {
            // Load CSS
            const cssLink = document.createElement('link');
            cssLink.rel = 'stylesheet';
            cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(cssLink);

            // Load JS
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            script.onload = () => setLeafletLoaded(true);
            document.head.appendChild(script);
        } else if (window.L) {
            setLeafletLoaded(true);
        }
    }, []);

    // Initialize map
    useEffect(() => {
        if (!leafletLoaded || !mapRef.current || map) return;

        const L = window.L;

        // Tây Ninh center coordinates
        const mapInstance = L.map(mapRef.current).setView([11.310278, 106.098611], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
        }).addTo(mapInstance);

        setMap(mapInstance);
    }, [leafletLoaded, map]);

    // Load zones and display on map
    useEffect(() => {
        if (!map || !leafletLoaded) return;

        const fetchZones = async () => {
            try {
                const geoJson = await api.getGisZonesGeoJson();
                const L = window.L;

                // Color based on zone type
                const getColor = (zoneType: string) => {
                    return zoneType === 'URBAN' ? '#3b82f6' : '#22c55e';
                };

                L.geoJSON(geoJson, {
                    style: (feature: any) => ({
                        color: getColor(feature.properties.zoneType),
                        weight: 2,
                        opacity: 0.8,
                        fillOpacity: 0.3,
                    }),
                    onEachFeature: (feature: any, layer: any) => {
                        layer.on('click', () => {
                            setSelectedZone(feature.properties);
                        });

                        layer.bindPopup(`
              <strong>${feature.properties.zoneName}</strong><br/>
              Mã: ${feature.properties.zoneCode}<br/>
              Loại: ${feature.properties.zoneType === 'URBAN' ? 'Nội thành' : 'Ngoại thành'}<br/>
              Hệ số: ${feature.properties.complexityFactor}<br/>
              Bưu tá: ${feature.properties.assignedUserName || 'Chưa phân công'}
            `);
                    },
                }).addTo(map);

                // Store zones for sidebar
                setZones(geoJson.features.map((f: any) => f.properties));
            } catch (error) {
                console.error('Error loading zones:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchZones();
    }, [map, leafletLoaded]);

    return (
        <div className="h-[calc(100vh-8rem)] flex gap-4">
            {/* Sidebar */}
            <div className="w-80 bg-slate-800 rounded-xl border border-slate-700 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-700">
                    <h2 className="text-lg font-semibold text-white">Danh sách Vùng</h2>
                    <p className="text-slate-400 text-sm">{zones.length} vùng</p>
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                    {loading ? (
                        <div className="flex items-center justify-center h-32">
                            <div className="animate-spin rounded-full h-8 w-8 border-4 border-amber-400 border-t-transparent"></div>
                        </div>
                    ) : zones.length === 0 ? (
                        <div className="text-center py-8 text-slate-400">
                            <p>Chưa có vùng nào</p>
                            <p className="text-sm mt-1">Vẽ polygon mới trên bản đồ</p>
                        </div>
                    ) : (
                        zones.map((zone) => (
                            <div
                                key={zone.id}
                                onClick={() => setSelectedZone(zone)}
                                className={`p-3 rounded-lg cursor-pointer transition mb-2 ${selectedZone?.id === zone.id
                                        ? 'bg-amber-500/20 border border-amber-500'
                                        : 'bg-slate-700 hover:bg-slate-600'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <span className={`w-3 h-3 rounded-full ${zone.zoneType === 'URBAN' ? 'bg-blue-500' : 'bg-green-500'
                                        }`}></span>
                                    <span className="text-white font-medium">{zone.zoneName}</span>
                                </div>
                                <div className="mt-1 text-sm text-slate-400">
                                    <span>{zone.zoneCode}</span>
                                    <span className="mx-2">•</span>
                                    <span>Hệ số: {zone.complexityFactor}</span>
                                </div>
                                {zone.assignedUserName && (
                                    <div className="mt-1 text-xs text-amber-400">
                                        👤 {zone.assignedUserName}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Legend */}
                <div className="p-4 border-t border-slate-700">
                    <h4 className="text-sm text-slate-400 mb-2">Chú thích</h4>
                    <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded bg-blue-500"></span>
                            <span className="text-slate-300">Nội thành (Urban)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded bg-green-500"></span>
                            <span className="text-slate-300">Ngoại thành (Rural)</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Map */}
            <div className="flex-1 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden relative">
                <div ref={mapRef} className="h-full w-full" />

                {!leafletLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-400 border-t-transparent mx-auto"></div>
                            <p className="text-slate-400 mt-4">Đang tải bản đồ...</p>
                        </div>
                    </div>
                )}

                {/* Map Controls */}
                <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
                    <button className="px-4 py-2 bg-amber-500 text-white rounded-lg shadow-lg hover:bg-amber-600 transition font-medium">
                        + Vẽ vùng mới
                    </button>
                </div>
            </div>

            {/* Zone Details Panel */}
            {selectedZone && (
                <div className="w-80 bg-slate-800 rounded-xl border border-slate-700 p-4 overflow-y-auto">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-white">Chi tiết Vùng</h3>
                        <button
                            onClick={() => setSelectedZone(null)}
                            className="text-slate-400 hover:text-white"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-sm text-slate-400">Tên vùng</label>
                            <p className="text-white font-medium">{selectedZone.zoneName}</p>
                        </div>

                        <div>
                            <label className="text-sm text-slate-400">Mã vùng</label>
                            <p className="text-white">{selectedZone.zoneCode}</p>
                        </div>

                        <div>
                            <label className="text-sm text-slate-400">Loại vùng</label>
                            <p className="text-white">
                                {selectedZone.zoneType === 'URBAN' ? 'Nội thành' : 'Ngoại thành'}
                            </p>
                        </div>

                        <div>
                            <label className="text-sm text-slate-400">Hệ số độ khó</label>
                            <p className="text-white">{selectedZone.complexityFactor}</p>
                        </div>

                        <div>
                            <label className="text-sm text-slate-400">Bưu tá phụ trách</label>
                            <p className="text-white">
                                {selectedZone.assignedUserName || 'Chưa phân công'}
                            </p>
                        </div>

                        <div className="pt-4 space-y-2">
                            <button className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                                Chỉnh sửa vùng
                            </button>
                            <button className="w-full py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition">
                                Phân công Bưu tá
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
