import apiClient from './client';
import { 
  ChartCalculationRequest, 
  ChartCalculationResponse, 
  PlanetaryPositionsRequest,
  PlanetaryPositionsResponse, 
  TransitRequest, 
  TransitResponse,
  ZodiacSignRequest,
  ZodiacSignResponse,
  ApiResponse
} from '../../types/api';

/**
 * Service for astrology-related API calls
 */
class AstrologyApiService {
  /**
   * Calculate a complete birth chart
   */
  async calculateChart(request: ChartCalculationRequest): Promise<ApiResponse<ChartCalculationResponse>> {
    return apiClient.post<ChartCalculationResponse>('/astrology/calculate', request);
  }

  /**
   * Get planetary positions for a specific date
   */
  async getPlanetaryPositions(request: PlanetaryPositionsRequest): Promise<ApiResponse<PlanetaryPositionsResponse>> {
    return apiClient.post<PlanetaryPositionsResponse>('/astrology/planetary-positions', request);
  }

  /**
   * Calculate transits for a specific date based on a birth chart
   */
  async calculateTransits(request: TransitRequest): Promise<ApiResponse<TransitResponse>> {
    return apiClient.post<TransitResponse>('/astrology/transits', request);
  }

  /**
   * Get zodiac sign information for a specific date
   */
  async getZodiacSign(request: ZodiacSignRequest): Promise<ApiResponse<ZodiacSignResponse>> {
    return apiClient.post<ZodiacSignResponse>('/astrology/zodiac-sign', request);
  }

  /**
   * Get information about different aspect types
   */
  async getAspectInformation(): Promise<ApiResponse<any>> {
    return apiClient.get<any>('/astrology/aspects');
  }

  /**
   * Get information about different house systems
   */
  async getHouseSystems(): Promise<ApiResponse<any>> {
    return apiClient.get<any>('/astrology/house-systems');
  }
}

// Create and export a singleton instance
const astrologyApiService = new AstrologyApiService();
export default astrologyApiService;