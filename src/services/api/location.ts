import apiClient from './client';
import { LocationSearchRequest, LocationSearchResponse, TimezoneRequest, TimezoneResponse, ApiResponse } from '../../types/api';

/**
 * Service for location-related API calls
 */
class LocationApiService {
  /**
   * Search for locations by name
   */
  async searchLocations(query: string, limit?: number): Promise<ApiResponse<LocationSearchResponse>> {
    const params = new URLSearchParams();
    params.append('query', query);
    if (limit) {
      params.append('limit', limit.toString());
    }
    
    return apiClient.get<LocationSearchResponse>(`/location/search?${params.toString()}`);
  }

  /**
   * Get timezone information for a specific latitude and longitude
   */
  async getTimezone(latitude: number, longitude: number): Promise<ApiResponse<TimezoneResponse>> {
    const params = new URLSearchParams();
    params.append('latitude', latitude.toString());
    params.append('longitude', longitude.toString());
    
    return apiClient.get<TimezoneResponse>(`/location/timezone?${params.toString()}`);
  }

  /**
   * Get a list of popular locations
   */
  async getPopularLocations(): Promise<ApiResponse<LocationSearchResponse>> {
    return apiClient.get<LocationSearchResponse>('/location/popular');
  }
}

// Create and export a singleton instance
const locationApiService = new LocationApiService();
export default locationApiService;