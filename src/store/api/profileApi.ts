import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Profile, CreateProfileRequest, UpdateProfileRequest } from '@/types';

export const profileApi = createApi({
  reducerPath: 'profileApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/profiles',
    prepareHeaders: (headers) => {
      // Add authentication headers if needed
      return headers;
    },
  }),
  tagTypes: ['Profile'],
  endpoints: (builder) => ({
    // Get all profiles
    getProfiles: builder.query<Profile[], void>({
      query: () => '',
      providesTags: ['Profile'],
    }),
    
    // Get profile by ID
    getProfileById: builder.query<Profile, string>({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Profile', id }],
    }),
    
    // Create a new profile
    createProfile: builder.mutation<Profile, CreateProfileRequest>({
      query: (profile) => ({
        url: '',
        method: 'POST',
        body: profile,
      }),
      invalidatesTags: ['Profile'],
    }),
    
    // Update an existing profile
    updateProfile: builder.mutation<Profile, UpdateProfileRequest>({
      query: ({ id, ...patch }) => ({
        url: `/${id}`,
        method: 'PATCH',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Profile', id }],
    }),
    
    // Delete a profile
    deleteProfile: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Profile', id }],
    }),
  }),
});

export const {
  useGetProfilesQuery,
  useGetProfileByIdQuery,
  useCreateProfileMutation,
  useUpdateProfileMutation,
  useDeleteProfileMutation,
} = profileApi;