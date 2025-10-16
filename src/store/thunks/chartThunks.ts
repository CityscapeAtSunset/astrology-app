import { createAsyncThunk } from '@reduxjs/toolkit';
import { Chart } from '../../types';
import { ChartCalculationRequest, PlanetaryPositionsRequest, TransitRequest, ZodiacSignRequest } from '../../types/api';
import astrologyApiService from '../../services/api/astrology';
import { 
  setCurrentChart,
  addChart,
  setLoading,
  setError,
  clearError
} from '../slices/chartSlice';

/**
 * Async thunk to calculate a birth chart
 */
export const calculateChart = createAsyncThunk(
  'chart/calculateChart',
  async (request: ChartCalculationRequest, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      const response = await astrologyApiService.calculateChart(request);
      
      if (response.success && response.data) {
        // Convert API response to Chart format
        const chart: Chart = {
          id: response.data.id,
          type: request.chartType as any,
          date: request.date,
          time: request.time,
          location: request.location,
          houseSystem: request.houseSystem,
          planets: response.data.planets,
          houses: response.data.houses,
          aspects: response.data.aspects,
          angles: response.data.angles,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        dispatch(setCurrentChart(chart));
        dispatch(addChart(chart));
        
        return chart;
      } else {
        const errorMessage = response.error || 'Failed to calculate chart';
        dispatch(setError(errorMessage));
        return rejectWithValue(errorMessage);
      }
    } catch (error: any) {
      const errorMessage = error.message || 'An unexpected error occurred';
      dispatch(setError(errorMessage));
      return rejectWithValue(errorMessage);
    } finally {
      dispatch(setLoading(false));
    }
  }
);

/**
 * Async thunk to get planetary positions
 */
export const getPlanetaryPositions = createAsyncThunk(
  'chart/getPlanetaryPositions',
  async (request: PlanetaryPositionsRequest, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      const response = await astrologyApiService.getPlanetaryPositions(request);
      
      if (response.success && response.data) {
        return response.data;
      } else {
        const errorMessage = response.error || 'Failed to get planetary positions';
        dispatch(setError(errorMessage));
        return rejectWithValue(errorMessage);
      }
    } catch (error: any) {
      const errorMessage = error.message || 'An unexpected error occurred';
      dispatch(setError(errorMessage));
      return rejectWithValue(errorMessage);
    } finally {
      dispatch(setLoading(false));
    }
  }
);

/**
 * Async thunk to calculate transits
 */
export const calculateTransits = createAsyncThunk(
  'chart/calculateTransits',
  async (request: TransitRequest, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      const response = await astrologyApiService.calculateTransits(request);
      
      if (response.success && response.data) {
        return response.data;
      } else {
        const errorMessage = response.error || 'Failed to calculate transits';
        dispatch(setError(errorMessage));
        return rejectWithValue(errorMessage);
      }
    } catch (error: any) {
      const errorMessage = error.message || 'An unexpected error occurred';
      dispatch(setError(errorMessage));
      return rejectWithValue(errorMessage);
    } finally {
      dispatch(setLoading(false));
    }
  }
);

/**
 * Async thunk to get zodiac sign information
 */
export const getZodiacSign = createAsyncThunk(
  'chart/getZodiacSign',
  async (request: ZodiacSignRequest, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      
      const response = await astrologyApiService.getZodiacSign(request);
      
      if (response.success && response.data) {
        return response.data;
      } else {
        const errorMessage = response.error || 'Failed to get zodiac sign';
        dispatch(setError(errorMessage));
        return rejectWithValue(errorMessage);
      }
    } catch (error: any) {
      const errorMessage = error.message || 'An unexpected error occurred';
      dispatch(setError(errorMessage));
      return rejectWithValue(errorMessage);
    } finally {
      dispatch(setLoading(false));
    }
  }
);