import { haversineDistanceKm, kmToMeters } from '../../../src/utils/geoUtils';

describe('geoUtils', () => {
  describe('haversineDistanceKm', () => {
    it('returns 0 for identical coordinates', () => {
      expect(haversineDistanceKm(40.7128, -74.006, 40.7128, -74.006)).toBe(0);
    });

    it('calculates correct distance between NYC and LA (~3940 km)', () => {
      const dist = haversineDistanceKm(40.7128, -74.006, 34.0522, -118.2437);
      expect(dist).toBeGreaterThan(3900);
      expect(dist).toBeLessThan(4000);
    });

    it('calculates short distance accurately', () => {
      // ~1 km apart
      const dist = haversineDistanceKm(51.5074, -0.1278, 51.5165, -0.1278);
      expect(dist).toBeGreaterThan(0.9);
      expect(dist).toBeLessThan(1.1);
    });
  });

  describe('kmToMeters', () => {
    it('converts 1 km to 1000 m', () => {
      expect(kmToMeters(1)).toBe(1000);
    });

    it('converts 50 km to 50000 m', () => {
      expect(kmToMeters(50)).toBe(50000);
    });
  });
});
