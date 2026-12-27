import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "../../../types/api";

export interface LocationItem {
  id: string;
  name: string;
  bn_name: string;
  division_id?: string;
  district_id?: string;
  lat: string;
  lon: string;
}

export const locationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDivisions: builder.query<ProvenanceEnvelope<LocationItem[]>, void>({
      query: () => "/locations/divisions",
      providesTags: ["Locations"],
    }),
    getDistricts: builder.query<ProvenanceEnvelope<LocationItem[]>, string>({
      query: (divisionId) => `/locations/districts?divisionId=${divisionId}`,
      providesTags: ["Locations"],
    }),
    getUpazilas: builder.query<ProvenanceEnvelope<LocationItem[]>, string>({
      query: (districtId) => `/locations/upazilas?districtId=${districtId}`,
      providesTags: ["Locations"],
    }),
    resolveLocation: builder.query<any, { upazilaId?: string; lat?: number; lon?: number }>({
      query: ({ upazilaId, lat, lon }) => {
        const qs = new URLSearchParams();
        if (upazilaId) qs.set("upazilaId", upazilaId);
        if (lat !== undefined) qs.set("lat", String(lat));
        if (lon !== undefined) qs.set("lon", String(lon));
        return `/locations/resolve?${qs.toString()}`;
      },
    }),
  }),
});

export const {
  useGetDivisionsQuery,
  useGetDistrictsQuery,
  useGetUpazilasQuery,
  useLazyResolveLocationQuery,
} = locationsApi;
