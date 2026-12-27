import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "../../../types/api";

export const soilApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSoilProfile: builder.query<
      ProvenanceEnvelope<any>,
      { upazilaId: string; lat?: number; lon?: number; manualPh?: string }
    >({
      query: ({ upazilaId, lat, lon, manualPh }) => {
        const qs = new URLSearchParams({ upazilaId });
        if (lat !== undefined && lon !== undefined) {
          qs.set("lat", String(lat));
          qs.set("lon", String(lon));
        }
        if (manualPh) qs.set("manualPh", manualPh);
        return `/soil/profile?${qs.toString()}`;
      },
      providesTags: ["Soil"],
    }),
    calculateFertilizer: builder.query<
      ProvenanceEnvelope<any>,
      { cropSlug: string; area: number | string; unit: string }
    >({
      query: ({ cropSlug, area, unit }) =>
        `/soil/fertilizer-calculator?cropSlug=${cropSlug}&area=${area || 1}&unit=${unit}`,
      providesTags: ["Soil"],
    }),
  }),
});

export const { useGetSoilProfileQuery, useCalculateFertilizerQuery } = soilApi;
