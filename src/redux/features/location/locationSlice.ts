import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface SelectedLocationState {
  divisionId: string;
  divisionBn: string;
  districtId: string;
  districtBn: string;
  upazilaId: string;
  upazilaBn: string;
  lat?: number;
  lon?: number;
  aezCode?: string;
  aezNameBn?: string;
}

const initialState: SelectedLocationState = {
  divisionId: "1",
  divisionBn: "চট্টগ্রাম",
  districtId: "1",
  districtBn: "কুমিল্লা",
  upazilaId: "1",
  upazilaBn: "দেবিদ্বার",
  lat: 23.6006,
  lon: 90.9901,
  aezCode: "AEZ-19",
  aezNameBn: "পুরাতন মেঘনা মোহনা প্লাবনভূমি",
};

const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setSelectedLocation(state, action: PayloadAction<Partial<SelectedLocationState>>) {
      return { ...state, ...action.payload };
    },
  },
});

export const { setSelectedLocation } = locationSlice.actions;
export default locationSlice.reducer;
