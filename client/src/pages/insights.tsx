import { Layout } from "@/components/Layout";
import { useReports } from "@/hooks/use-reports";
import { Card } from "@/components/ui/card";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import { Loader2 } from "lucide-react";
import "leaflet/dist/leaflet.css";

// Fix for Leaflet marker icons in React
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

export default function Insights() {
  const { data: reports, isLoading } = useReports();

  // Bangalore Coordinates default
  const center: [number, number] = [12.9716, 77.5946];

  // Helper to simulate coordinates since we don't have geocoding yet
  // In a real app, 'location' string would be geocoded to lat/lng
  const getSimulatedCoords = (idx: number): [number, number] => {
    // Add small random offset to center to distribute points
    return [
      center[0] + (Math.random() - 0.5) * 0.1,
      center[1] + (Math.random() - 0.5) * 0.1
    ];
  };

  const getColor = (category: string) => {
    switch (category) {
      case 'Waste': return '#ef4444'; // Red
      case 'Water': return '#3b82f6'; // Blue
      case 'Air': return '#64748b';   // Slate
      case 'Transport': return '#f59e0b'; // Amber
      case 'Energy': return '#eab308'; // Yellow
      default: return '#10b981'; // Emerald
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">City Insights</h1>
        <p className="text-slate-500 mt-1">Visualizing civic issues across the region</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="p-4 border-l-4 border-l-red-500">
           <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">Top Issue</div>
           <div className="text-2xl font-bold text-slate-900">Waste Management</div>
           <div className="text-xs text-slate-400 mt-1">Based on recent reports</div>
        </Card>
        <Card className="p-4 border-l-4 border-l-emerald-500">
           <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">Resolution Rate</div>
           <div className="text-2xl font-bold text-slate-900">68%</div>
           <div className="text-xs text-slate-400 mt-1">+12% from last month</div>
        </Card>
        <Card className="p-4 border-l-4 border-l-blue-500">
           <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">Total Reports</div>
           <div className="text-2xl font-bold text-slate-900">{reports?.length || 0}</div>
           <div className="text-xs text-slate-400 mt-1">Active contributors</div>
        </Card>
      </div>

      <Card className="h-[600px] overflow-hidden shadow-lg border-0 rounded-2xl relative z-0">
        <MapContainer center={center} zoom={13} scrollWheelZoom={false} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {reports?.map((report, idx) => (
             <CircleMarker 
               key={report.id}
               center={getSimulatedCoords(idx)}
               pathOptions={{ 
                 color: getColor(report.category), 
                 fillColor: getColor(report.category), 
                 fillOpacity: 0.6 
               }}
               radius={10}
             >
               <Popup>
                 <div className="p-1">
                   <strong className="block text-sm mb-1">{report.category}</strong>
                   <p className="text-xs text-slate-600 m-0">{report.description}</p>
                   <span className="text-[10px] text-slate-400 uppercase mt-2 block">{report.status}</span>
                 </div>
               </Popup>
             </CircleMarker>
          ))}
        </MapContainer>
      </Card>
    </Layout>
  );
}
