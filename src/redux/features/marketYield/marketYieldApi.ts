import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "../../../types/api";

export const marketYieldApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getYields: builder.query<ProvenanceEnvelope<any[]>, string | void>({
      query: (item) => (item ? `/market-yield/yields?item=${encodeURIComponent(item)}` : "/market-yield/yields"),
      providesTags: ["MarketYield"],
    }),
    getMarketPrices: builder.query<ProvenanceEnvelope<any[]>, void>({
      query: () => "/market-yield/market-prices",
      providesTags: ["MarketYield"],
    }),
    getCropPriceInsights: builder.query<ProvenanceEnvelope<any>, string>({
      query: (slug) => `/market-yield/crops/${encodeURIComponent(slug)}/insights`,
      providesTags: ["MarketYield"],
    }),
    submitFarmerPriceReport: builder.mutation<any, { slug: string; body: any }>({
      query: ({ slug, body }) => ({
        url: `/market-yield/crops/${encodeURIComponent(slug)}/report-price`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["MarketYield"],
    }),
    calculateProfit: builder.mutation<ProvenanceEnvelope<any>, any>({
      query: (body) => ({
        url: "/market-yield/profit-calculator",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useGetYieldsQuery,
  useGetMarketPricesQuery,
  useGetCropPriceInsightsQuery,
  useSubmitFarmerPriceReportMutation,
  useCalculateProfitMutation,
} = marketYieldApi;
