import { useState, useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Circle, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { MapPin, Save, Crosshair, Satellite, Map } from 'lucide-react';

// Fix Leaflet's default icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Component to handle map clicks for changing pin position
const ClickHandler = ({ setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition([e.latlng.lat, e.latlng.lng]);
        },
    });
    return null;
};

const GeoFence = () => {
    const [position, setPosition] = useState([24.8607, 67.0011]); // Default to Karachi
    const [radius, setRadius] = useState(100); // meters
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [mapLayer, setMapLayer] = useState('street'); // 'street' | 'satellite'

    const markerRef = useRef(null);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const docRef = doc(db, 'settings', 'geofence');
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                if (data.latitude && data.longitude) {
                    setPosition([data.latitude, data.longitude]);
                }
                if (data.radius) {
                    setRadius(data.radius);
                }
            }
        } catch (err) {
            console.error("Error fetching geofence settings: ", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage({ type: '', text: '' });
        try {
            await setDoc(doc(db, 'settings', 'geofence'), {
                latitude: position[0],
                longitude: position[1],
                radius: Number(radius),
                updatedAt: new Date().toISOString()
            }, { merge: true });
            setMessage({ type: 'success', text: 'Geo-fence settings saved successfully!' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (err) {
            console.error("Error saving geofence settings: ", err);
            setMessage({ type: 'error', text: 'Failed to save settings.' });
        } finally {
            setSaving(false);
        }
    };

    const eventHandlers = useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current;
                if (marker != null) {
                    const latLng = marker.getLatLng();
                    setPosition([latLng.lat, latLng.lng]);
                }
            },
        }),
        [],
    );

    const locateMe = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((pos) => {
                setPosition([pos.coords.latitude, pos.coords.longitude]);
            });
        }
    };

    if (loading) return <div className="p-6 text-slate-500">Loading map configuration...</div>;

    return (
        <div className="max-w-6xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Geo-Fence Config</h1>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-indigo-100 active:scale-95 disabled:opacity-70"
                >
                    {saving ? <MapPin size={18} className="animate-spin" /> : <Save size={18} />}
                    <span>{saving ? 'Saving...' : 'Save Location'}</span>
                </button>
            </div>

            {message.text && (
                <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                    {message.text}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Settings Panel */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                            <MapPin size={18} className="text-indigo-500" />
                            Location Details
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Latitude</label>
                                <input
                                    type="number"
                                    value={position[0].toFixed(6)}
                                    readOnly
                                    className="w-full bg-slate-50 border border-slate-200 text-slate-500 text-sm rounded-lg px-3 py-2 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Longitude</label>
                                <input
                                    type="number"
                                    value={position[1].toFixed(6)}
                                    readOnly
                                    className="w-full bg-slate-50 border border-slate-200 text-slate-500 text-sm rounded-lg px-3 py-2 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1 flex justify-between">
                                    <span>Radius (meters)</span>
                                    <span className="text-indigo-600 font-bold">{radius}m</span>
                                </label>
                                <input
                                    type="range"
                                    min="10"
                                    max="1000"
                                    step="10"
                                    value={radius}
                                    onChange={(e) => setRadius(Number(e.target.value))}
                                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                />
                                <div className="flex justify-between text-xs text-slate-400 mt-1">
                                    <span>10m</span>
                                    <span>1000m</span>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                                <button
                                    onClick={locateMe}
                                    className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                >
                                    <Crosshair size={16} className="text-slate-500" />
                                    <span>Use My Current Location</span>
                                </button>
                                <p className="text-xs text-slate-400 mt-2 text-center">
                                    Drag the map marker to manually adjust the office location.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Map Panel */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-[350px] sm:h-[500px] relative z-0">
                        <MapContainer
                            center={position}
                            zoom={16}
                            scrollWheelZoom={true}
                            style={{ height: '100%', width: '100%' }}
                        >
                            <TileLayer
                                attribution={mapLayer === 'satellite'
                                    ? 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
                                    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}
                                url={mapLayer === 'satellite'
                                    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
                                    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
                            />
                            <Marker
                                draggable={true}
                                eventHandlers={eventHandlers}
                                position={position}
                                ref={markerRef}
                            />
                            <Circle
                                center={position}
                                radius={radius}
                                pathOptions={{
                                    color: '#4f46e5',
                                    fillColor: '#6366f1',
                                    fillOpacity: 0.2,
                                    weight: 2
                                }}
                            />
                            <ClickHandler setPosition={setPosition} />
                        </MapContainer>
                        <button
                            onClick={() => setMapLayer(mapLayer === 'street' ? 'satellite' : 'street')}
                            className="absolute top-3 right-3 z-[1100] flex items-center gap-2 bg-white/90 hover:bg-white text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg shadow border border-slate-200 transition-colors"
                        >
                            {mapLayer === 'street' ? <Satellite size={14} className="text-indigo-500" /> : <Map size={14} className="text-indigo-500" />}
                            <span>{mapLayer === 'street' ? 'Satellite' : 'Street Map'}</span>
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default GeoFence;
