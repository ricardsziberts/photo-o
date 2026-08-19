import { ValidationStatus } from '../types';

/**
 * Calculates the Haversine distance in meters between two GPS coordinates.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c); // Distance in meters
}

/**
 * Evaluates GPS validation status given participant coordinates and checkpoint target.
 */
export function evaluateGPSValidation(
  photoLat: number | null,
  photoLon: number | null,
  cpLat: number,
  cpLon: number,
  validationRadiusMeters: number
): { status: ValidationStatus; distanceMeters: number } {
  if (photoLat === null || photoLon === null) {
    return { status: 'GPS_UNAVAILABLE', distanceMeters: -1 };
  }

  const distanceMeters = calculateHaversineDistance(photoLat, photoLon, cpLat, cpLon);

  if (distanceMeters <= validationRadiusMeters) {
    return { status: 'VALID', distanceMeters };
  } else {
    // If within 2.5x radius, mark as REQUIRES_REVIEW rather than outright INVALID
    if (distanceMeters <= validationRadiusMeters * 2.5) {
      return { status: 'REQUIRES_REVIEW', distanceMeters };
    }
    return { status: 'OUTSIDE_RADIUS', distanceMeters };
  }
}

/**
 * Formats distance into human-readable string (e.g. "24 m" or "1.4 km").
 */
export function formatDistance(meters: number): string {
  if (meters < 0) return 'Unknown distance';
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}
