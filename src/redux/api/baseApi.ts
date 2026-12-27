import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { logout } from "../features/auth/authSlice";
import { resolveEffectiveApiBaseUrl } from "../features/settings/settingsSlice";
import type { RootState } from "../store";

const dynamicBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  try {
    const state = api.getState() as RootState;
    const baseUrl = resolveEffectiveApiBaseUrl(state?.settings?.apiBaseUrl);
    const rawBaseQuery = fetchBaseQuery({
      baseUrl,
      prepareHeaders: (headers, { getState }) => {
        const token = (getState() as RootState).auth?.token;
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
        return headers;
      },
    });

    const result = await rawBaseQuery(args, api, extraOptions);
    if (result?.error && result.error.status === 401) {
      api.dispatch(logout());
    }
    return result;
  } catch (error) {
    return {
      error: { status: "FETCH_ERROR", error: "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।" },
    };
  }
};

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: dynamicBaseQuery,
  tagTypes: [
    "Locations",
    "Weather",
    "Soil",
    "Crops",
    "Varieties",
    "Recommendations",
    "Tasks",
    "MarketYield",
    "Farms",
    "FarmCrops",
    "AiConversations",
    "Profile",
    "Reviews",
    "Notifications",
    "Harvests",
    "DataSources",
  ],
  endpoints: () => ({}),
});
