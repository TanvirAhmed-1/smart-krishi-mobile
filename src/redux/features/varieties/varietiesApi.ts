import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "../../../types/api";

export interface VarietiesQueryArgs {
  cropSlug?: string;
  categorySlug?: string;
  sort?: "yield" | "resistance" | "duration";
  minResistance?: number;
  search?: string;
}

export const varietiesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVarieties: builder.query<ProvenanceEnvelope<any[]>, VarietiesQueryArgs | void>({
      query: (args) => {
        const qs = new URLSearchParams();
        if (args?.cropSlug) qs.set("cropSlug", args.cropSlug);
        if (args?.categorySlug) qs.set("categorySlug", args.categorySlug);
        if (args?.sort) qs.set("sort", args.sort);
        if (args?.minResistance) qs.set("minResistance", String(args.minResistance));
        if (args?.search) qs.set("search", args.search);
        const s = qs.toString();
        return s ? `/varieties?${s}` : "/varieties";
      },
      providesTags: ["Varieties"],
    }),
    getVarietyInsights: builder.query<ProvenanceEnvelope<any>, string | void>({
      query: (cropSlug) => (cropSlug ? `/varieties/insights?cropSlug=${cropSlug}` : "/varieties/insights"),
      providesTags: ["Varieties"],
    }),
  }),
});

export const { useGetVarietiesQuery, useGetVarietyInsightsQuery } = varietiesApi;
