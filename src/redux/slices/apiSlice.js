// redux/slices/apiSlice.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({ baseUrl: process.env.NEXT_PUBLIC_API_URL }),
    endpoints: (builder) => ({
        uploadAssignments: builder.mutation({
            query: (formData) => ({
                url: '/assignments/upload',
                method: 'POST',
                body: formData,
            }),
        }),
    }),
});

export const { useUploadAssignmentsMutation } = apiSlice;
