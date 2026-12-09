import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { supabase } from '../lib/supabase.js';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  prepareHeaders: async (headers) => {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      headers.set('authorization', `Bearer ${data.session.access_token}`);
    }
    return headers;
  },
});

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Products'],
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: () => '/products',
      providesTags: ['Products'],
    }),
    uploadImage: builder.mutation({
      query: (image) => {
        const formData = new FormData();
        formData.append('image', image);
        return { url: '/images', method: 'POST', body: formData };
      },
    }),
    createProduct: builder.mutation({
      query: (product) => ({ url: '/products', method: 'POST', body: product }),
      invalidatesTags: ['Products'],
    }),
    updateProduct: builder.mutation({
      query: ({ id, ...product }) => ({ url: `/products/${id}`, method: 'PUT', body: product }),
      invalidatesTags: ['Products'],
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({ url: `/products/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Products'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useUploadImageMutation,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = api;
