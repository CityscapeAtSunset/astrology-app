import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Chart, ChartCalculationRequest, ChartCalculationResponse, Location } from '@/types';

export const chartApi = createApi({
  reducerPath: 'chartApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/charts',
    prepareHeaders: (headers) => {
      // Add authentication headers if needed
      return headers;
    },
  }),
  tagTypes: ['Chart'],
  endpoints: (builder) => ({
    calculateChart: builder.mutation<ChartCalculationResponse, ChartCalculationRequest>({
      query: (request) => ({
        url: '/calculate',
        method: 'POST',
        body: request,
      }),
    }),
    getChart: builder.query<Chart, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Chart', id }],
    }),
    getCharts: builder.query<Chart[], void>({
      query: () => '/',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Chart' as const, id })), 'Chart']
          : ['Chart'],
    }),
    saveChart: builder.mutation<Chart, Partial<Chart> & Pick<Chart, 'id'>>({
      query: ({ id, ...patch }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Chart', id }],
    }),
    deleteChart: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Chart', id }],
    }),
    searchLocation: builder.query<Location[], string>({
      query: (query) => `/location/search?query=${encodeURIComponent(query)}`,
    }),
    getTimezone: builder.query<{ timezone: string; offset: string; dst: boolean }, { latitude: number; longitude: number }>({
      query: ({ latitude, longitude }) => `/location/timezone?lat=${latitude}&lng=${longitude}`,
    }),
    getPlanetaryPositions: builder.query<any, { date: string; timezone: string }>({
      query: ({ date, timezone }) => `/planets/positions?date=${date}&timezone=${timezone}`,
    }),
  }),
});

export const {
  useCalculateChartMutation,
  useGetChartQuery,
  useGetChartsQuery,
  useSaveChartMutation,
  useDeleteChartMutation,
  useSearchLocationQuery,
  useGetTimezoneQuery,
  useGetPlanetaryPositionsQuery,
} = chartApi;