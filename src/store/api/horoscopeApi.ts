import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Horoscope, HoroscopeRequest, HoroscopeFilter } from '@/types';

export const horoscopeApi = createApi({
  reducerPath: 'horoscopeApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/horoscopes',
    prepareHeaders: (headers) => {
      // Add authentication headers if needed
      return headers;
    },
  }),
  tagTypes: ['Horoscope'],
  endpoints: (builder) => ({
    getHoroscopes: builder.query<Horoscope[], HoroscopeFilter | void>({
      query: (filter) => {
        if (!filter) return '/';
        
        const params = new URLSearchParams();
        if (filter.period) params.append('period', filter.period);
        if (filter.categories) params.append('categories', filter.categories.join(','));
        if (filter.intensity) {
          params.append('intensityMin', filter.intensity.min.toString());
          params.append('intensityMax', filter.intensity.max.toString());
        }
        if (filter.dateRange) {
          params.append('dateStart', filter.dateRange.start);
          params.append('dateEnd', filter.dateRange.end);
        }
        
        return `/?${params.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Horoscope' as const, id })), 'Horoscope']
          : ['Horoscope'],
    }),
    getHoroscope: builder.query<Horoscope, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Horoscope', id }],
    }),
    generateHoroscope: builder.mutation<Horoscope, HoroscopeRequest>({
      query: (request) => ({
        url: '/generate',
        method: 'POST',
        body: request,
      }),
      invalidatesTags: ['Horoscope'],
    }),
    deleteHoroscope: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Horoscope', id }],
    }),
    bookmarkHoroscope: builder.mutation<Horoscope, string>({
      query: (id) => ({
        url: `/${id}/bookmark`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Horoscope', id }],
    }),
    shareHoroscope: builder.mutation<{ shareUrl: string }, string>({
      query: (id) => ({
        url: `/${id}/share`,
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useGetHoroscopesQuery,
  useGetHoroscopeQuery,
  useGenerateHoroscopeMutation,
  useDeleteHoroscopeMutation,
  useBookmarkHoroscopeMutation,
  useShareHoroscopeMutation,
} = horoscopeApi;