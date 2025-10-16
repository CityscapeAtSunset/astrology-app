import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Chart, BirthData } from '@/types';

export const astrologyApi = createApi({
  reducerPath: 'astrologyApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/astrology',
    prepareHeaders: (headers) => {
      // Add authentication headers if needed
      return headers;
    },
  }),
  tagTypes: ['Chart', 'Transit', 'Compatibility'],
  endpoints: (builder) => ({
    // Calculate birth chart
    calculateBirthChart: builder.mutation<Chart, BirthData & { houseSystem: string }>({
      query: (birthData) => ({
        url: '/chart/birth',
        method: 'POST',
        body: birthData,
      }),
      invalidatesTags: ['Chart'],
    }),
    
    // Get transits for a specific date
    getTransits: builder.query<Chart, { birthDataId: string; date: string }>({
      query: ({ birthDataId, date }) => `/transits/${birthDataId}?date=${date}`,
      providesTags: ['Transit'],
    }),
    
    // Calculate compatibility between two charts
    calculateCompatibility: builder.mutation<any, { chart1Id: string; chart2Id: string }>({
      query: ({ chart1Id, chart2Id }) => ({
        url: '/compatibility',
        method: 'POST',
        body: { chart1Id, chart2Id },
      }),
    }),
    
    // Get planetary positions for a specific date
    getPlanetaryPositions: builder.query<any, { date: string; location?: string }>({
      query: ({ date, location }) => {
        let url = `/planets?date=${date}`;
        if (location) url += `&location=${location}`;
        return url;
      },
    }),
    
    // Get moon phases for a date range
    getMoonPhases: builder.query<any, { startDate: string; endDate: string }>({
      query: ({ startDate, endDate }) => `/moon-phases?start=${startDate}&end=${endDate}`,
    }),
    
    // Get ephemeris data
    getEphemeris: builder.query<any, { planet: string; startDate: string; endDate: string }>({
      query: ({ planet, startDate, endDate }) => 
        `/ephemeris/${planet}?start=${startDate}&end=${endDate}`,
    }),
    
    // Get solar return chart
    getSolarReturn: builder.query<Chart, { birthDataId: string; year: number }>({
      query: ({ birthDataId, year }) => `/solar-return/${birthDataId}?year=${year}`,
      providesTags: ['Chart'],
    }),
    
    // Get lunar return chart
    getLunarReturn: builder.query<Chart, { birthDataId: string; date: string }>({
      query: ({ birthDataId, date }) => `/lunar-return/${birthDataId}?date=${date}`,
      providesTags: ['Chart'],
    }),
    
    // Get progressed chart
    getProgressedChart: builder.query<Chart, { birthDataId: string; date: string }>({
      query: ({ birthDataId, date }) => `/progressed/${birthDataId}?date=${date}`,
      providesTags: ['Chart'],
    }),
  }),
});

export const {
  useCalculateBirthChartMutation,
  useGetTransitsQuery,
  useCalculateCompatibilityMutation,
  useGetPlanetaryPositionsQuery,
  useGetMoonPhasesQuery,
  useGetEphemerisQuery,
  useGetSolarReturnQuery,
  useGetLunarReturnQuery,
  useGetProgressedChartQuery,
} = astrologyApi;