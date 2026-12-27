import { baseApi } from "../../api/baseApi";

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<any, void>({
      query: () => "/users/profile",
      providesTags: ["Profile"],
    }),
    updateProfile: builder.mutation<any, any>({
      query: (body) => ({ url: "/users/profile", method: "PATCH", body }),
      invalidatesTags: ["Profile"],
    }),
    getFavorites: builder.query<any, void>({
      query: () => "/users/favorites",
      providesTags: ["Profile"],
    }),
    toggleFavorite: builder.mutation<any, string>({
      query: (cropSlug) => ({ url: `/users/favorites/${cropSlug}`, method: "POST" }),
      invalidatesTags: ["Profile"],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetFavoritesQuery,
  useToggleFavoriteMutation,
} = usersApi;
