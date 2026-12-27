import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "../../../types/api";

export const weatherApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWeather: builder.query<
      ProvenanceEnvelope<any>,
      { upazilaId: string; lat?: number; lon?: number }
    >({
      query: ({ upazilaId, lat, lon }) => {
        const qs = new URLSearchParams({ upazilaId });
        if (lat !== undefined && lon !== undefined) {
          qs.set("lat", String(lat));
          qs.set("lon", String(lon));
        }
        return `/weather?${qs.toString()}`;
      },
      providesTags: ["Weather"],
    }),
  }),
});

export const { useGetWeatherQuery } = weatherApi;
