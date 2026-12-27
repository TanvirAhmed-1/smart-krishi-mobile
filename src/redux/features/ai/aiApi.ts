import { Platform } from "react-native";
import { baseApi } from "../../api/baseApi";
import type { ProvenanceEnvelope } from "../../../types/api";

export interface ImageAssetInput {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
}

export const aiApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    askAi: builder.mutation<
      ProvenanceEnvelope<any>,
      { question: string; upazilaId?: string; cropSlug?: string }
    >({
      query: (body) => ({
        url: "/ai/chat",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AiConversations"],
    }),
    getAiConversations: builder.query<{ persistence: string; data: any[] }, void>({
      query: () => "/ai/conversations",
      providesTags: ["AiConversations"],
    }),
    analyzeDiseaseImage: builder.mutation<
      ProvenanceEnvelope<any>,
      { asset: ImageAssetInput; cropSlug?: string; upazilaId?: string }
    >({
      queryFn: async ({ asset, cropSlug, upazilaId }, api, _extraOptions, baseQuery) => {
        try {
          const formData = new FormData();
          const name = asset.fileName || `leaf-scan-${Date.now()}.jpg`;
          const type = asset.mimeType || "image/jpeg";

          if (Platform.OS === "web") {
            const resp = await fetch(asset.uri);
            const blob = await resp.blob();
            formData.append("file", blob, name);
          } else {
            formData.append("file", { uri: asset.uri, name, type } as any);
          }

          const qs = new URLSearchParams();
          if (cropSlug) qs.set("cropSlug", cropSlug);
          if (upazilaId) qs.set("upazilaId", upazilaId);
          const s = qs.toString();

          const res = await baseQuery({
            url: s ? `/ai/disease-analysis?${s}` : "/ai/disease-analysis",
            method: "POST",
            body: formData,
          });
          if (res.error) return { error: res.error };
          return { data: res.data as ProvenanceEnvelope<any> };
        } catch (err: any) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: err?.message || "ছবি আপলোড করতে সমস্যা হয়েছে",
            },
          };
        }
      },
    }),
  }),
});

export const {
  useAskAiMutation,
  useGetAiConversationsQuery,
  useAnalyzeDiseaseImageMutation,
} = aiApi;
