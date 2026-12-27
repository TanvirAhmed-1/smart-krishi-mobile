import { baseApi } from "../../api/baseApi";

export const reviewsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReviews: builder.query<{ data: any[] }, string | void>({
      query: (cropSlug) => (cropSlug ? `/reviews?cropSlug=${cropSlug}` : "/reviews"),
      providesTags: ["Reviews"],
    }),
    createReview: builder.mutation<any, any>({
      query: (body) => ({ url: "/reviews", method: "POST", body }),
      invalidatesTags: ["Reviews"],
    }),
    deleteReview: builder.mutation<any, string>({
      query: (id) => ({ url: `/reviews/${id}`, method: "DELETE" }),
      invalidatesTags: ["Reviews"],
    }),
  }),
});

export const {
  useGetReviewsQuery,
  useCreateReviewMutation,
  useDeleteReviewMutation,
} = reviewsApi;
