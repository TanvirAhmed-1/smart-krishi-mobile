import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "../../../types/api";

export interface CropsQueryArgs {
  category?: string;
  season?: string;
  search?: string;
}

export const cropsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCropCategories: builder.query<ProvenanceEnvelope<any[]>, void>({
      query: () => "/crops/categories",
      providesTags: ["Crops"],
    }),
    getCrops: builder.query<ProvenanceEnvelope<any[]>, CropsQueryArgs | void>({
      query: (args) => {
        const qs = new URLSearchParams();
        if (args?.category) qs.set("category", args.category);
        if (args?.season) qs.set("season", args.season);
        if (args?.search) qs.set("search", args.search);
        const s = qs.toString();
        return s ? `/crops?${s}` : "/crops";
      },
      providesTags: ["Crops"],
    }),
    getCropBySlug: builder.query<ProvenanceEnvelope<any>, string>({
      query: (slug) => `/crops/${slug}`,
      providesTags: ["Crops"],
    }),
    generateTasks: builder.query<
      ProvenanceEnvelope<any>,
      { cropSlug: string; area: string | number; unit: string; plantingDate: string }
    >({
      query: ({ cropSlug, area, unit, plantingDate }) =>
        `/tasks/generate?cropSlug=${cropSlug}&area=${area || 1}&unit=${unit}&plantingDate=${plantingDate}`,
      providesTags: ["Tasks"],
    }),
    checkPlantingWindow: builder.query<
      ProvenanceEnvelope<any>,
      { slug: string; upazilaId?: string; lat?: number; lon?: number }
    >({
      query: ({ slug, upazilaId, lat, lon }) => {
        const qs = new URLSearchParams();
        if (upazilaId) qs.set("upazilaId", upazilaId);
        if (lat !== undefined && lon !== undefined) {
          qs.set("lat", String(lat));
          qs.set("lon", String(lon));
        }
        const s = qs.toString();
        return s ? `/crops/${slug}/planting-check?${s}` : `/crops/${slug}/planting-check`;
      },
      providesTags: ["Weather", "Crops"],
    }),
  }),
});

export const {
  useGetCropCategoriesQuery,
  useGetCropsQuery,
  useGetCropBySlugQuery,
  useGenerateTasksQuery,
  useCheckPlantingWindowQuery,
} = cropsApi;
