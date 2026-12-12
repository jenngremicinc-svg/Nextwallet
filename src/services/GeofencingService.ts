import geoip from 'geoip-lite';
import { GeofenceZone, AccessAttempt } from '../types';

// Simple distance calculation in km
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function checkAccess(ip: string, zones: GeofenceZone[]): { allowed: boolean, location: { lat: number, lng: number } | null } {
  const geo = geoip.lookup(ip);
  if (!geo) return { allowed: false, location: null };

  const [lat, lng] = geo.ll || [0, 0];
  
  // Find if within any allowed zone
  const isInsideAllowed = zones.some(zone => 
    zone.allowed && calculateDistance(lat, lng, zone.latitude, zone.longitude) <= zone.radiusKm
  );

  return { allowed: isInsideAllowed, location: { lat, lng } };
}
