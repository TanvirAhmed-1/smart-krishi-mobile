import { baseApi } from "../../api/baseApi";

export const farmsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFarms: builder.query<{ persistence: string; data: any[] }, void>({
      query: () => "/farms",
      providesTags: ["Farms"],
    }),
    createFarm: builder.mutation<any, any>({
      query: (body) => ({ url: "/farms", method: "POST", body }),
      invalidatesTags: ["Farms"],
    }),
    deleteFarm: builder.mutation<any, string>({
      query: (id) => ({ url: `/farms/${id}`, method: "DELETE" }),
      invalidatesTags: ["Farms", "FarmCrops", "Tasks"],
    }),
    getFarmCrops: builder.query<{ persistence: string; data: any[] }, void>({
      query: () => "/farms/crops/all",
      providesTags: ["FarmCrops"],
    }),
    addFarmCrop: builder.mutation<any, { farmId: string; body: any }>({
      query: ({ farmId, body }) => ({ url: `/farms/${farmId}/crops`, method: "POST", body }),
      invalidatesTags: ["FarmCrops", "Tasks"],
    }),
    getFarmExpenses: builder.query<{ persistence: string; data: any[] }, void>({
      query: () => "/farms/expenses/all",
      providesTags: ["Farms"],
    }),
    addFarmExpense: builder.mutation<any, { farmId: string; body: any }>({
      query: ({ farmId, body }) => ({ url: `/farms/${farmId}/expenses`, method: "POST", body }),
      invalidatesTags: ["Farms"],
    }),
    deleteFarmExpense: builder.mutation<any, string>({
      query: (expenseId) => ({ url: `/farms/expenses/${expenseId}`, method: "DELETE" }),
      invalidatesTags: ["Farms"],
    }),
    getSavedTasks: builder.query<{ persistence: string; data: any[] }, void>({
      query: () => "/tasks",
      providesTags: ["Tasks"],
    }),
    updateTaskStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({ url: `/tasks/${id}/status`, method: "PATCH", body: { status } }),
      invalidatesTags: ["Tasks", "Notifications"],
    }),
    getFarmHarvests: builder.query<{ persistence: string; data: any[] }, void>({
      query: () => "/farms/harvests/all",
      providesTags: ["Harvests"],
    }),
    addFarmHarvest: builder.mutation<any, { farmId: string; body: any }>({
      query: ({ farmId, body }) => ({ url: `/farms/${farmId}/harvests`, method: "POST", body }),
      invalidatesTags: ["Harvests"],
    }),
    deleteFarmHarvest: builder.mutation<any, string>({
      query: (harvestId) => ({ url: `/farms/harvests/${harvestId}`, method: "DELETE" }),
      invalidatesTags: ["Harvests"],
    }),
    startCultivation: builder.mutation<any, any>({
      query: (body) => ({ url: "/farms/start-cultivation", method: "POST", body }),
      invalidatesTags: ["Farms", "FarmCrops", "Tasks", "Notifications"],
    }),
  }),
});

export const {
  useGetFarmsQuery,
  useCreateFarmMutation,
  useDeleteFarmMutation,
  useGetFarmCropsQuery,
  useAddFarmCropMutation,
  useGetFarmExpensesQuery,
  useAddFarmExpenseMutation,
  useDeleteFarmExpenseMutation,
  useGetSavedTasksQuery,
  useUpdateTaskStatusMutation,
  useGetFarmHarvestsQuery,
  useAddFarmHarvestMutation,
  useDeleteFarmHarvestMutation,
  useStartCultivationMutation,
} = farmsApi;
