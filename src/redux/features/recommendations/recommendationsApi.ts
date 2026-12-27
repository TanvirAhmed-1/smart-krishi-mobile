import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "../../../types/api";

export interface RecommendationParams {
  upazilaId: string;
  lat?: number;
  lon?: number;
  area?: string | number;
  unit?: string;
  landType?: string;
  season?: string;
  irrigationAvailable?: boolean;
  manualPh?: string;
}

export const recommendationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCropRecommendations: builder.query<ProvenanceEnvelope<any>, RecommendationParams>({
      query: (params) => {
        const qs = new URLSearchParams({
          upazilaId: params.upazilaId,
          area: String(params.area || "1"),
          unit: params.unit || "bigha",
        });
        if (params.lat !== undefined && params.lon !== undefined) {
          qs.set("lat", String(params.lat));
          qs.set("lon", String(params.lon));
        }
        if (params.landType) qs.set("landType", params.landType);
        if (params.season) qs.set("season", params.season);
        if (params.irrigationAvailable !== undefined) {
          qs.set("irrigationAvailable", String(params.irrigationAvailable));
        }
        if (params.manualPh) qs.set("manualPh", params.manualPh);
        return `/recommendations/crops?${qs.toString()}`;
      },
      providesTags: ["Recommendations"],
    }),
    getRotationPlan: builder.query<ProvenanceEnvelope<any>, { cropSlug: string; landType?: string }>({
      query: ({ cropSlug, landType }) => {
        const qs = new URLSearchParams({ cropSlug });
        if (landType) qs.set("landType", landType);
        return `/recommendations/rotation-plan?${qs.toString()}`;
      },
      providesTags: ["Recommendations"],
    }),
  }),
});

export const { useGetCropRecommendationsQuery, useGetRotationPlanQuery } = recommendationsApi;
