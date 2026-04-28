import { create } from "zustand";
import type { CropRecommendation, SoilInput } from "./agri-engine";

type Farm = {
  id: string;
  name: string;
  location: string;
  soil?: SoilInput;
  recommendation?: CropRecommendation;
};

type AgriState = {
  language: string;
  farms: Farm[];
  activeFarmId: string;
  setLanguage: (language: string) => void;
  saveFarmResult: (soil: SoilInput, recommendation: CropRecommendation) => void;
};

export const useAgriStore = create<AgriState>((set) => ({
  language: "English",
  activeFarmId: "farm-1",
  farms: [
    {
      id: "farm-1",
      name: "Main Farm",
      location: "Nashik, Maharashtra"
    }
  ],
  setLanguage: (language) => set({ language }),
  saveFarmResult: (soil, recommendation) =>
    set((state) => ({
      farms: state.farms.map((farm) =>
        farm.id === state.activeFarmId
          ? { ...farm, location: soil.location || farm.location, soil, recommendation }
          : farm
      )
    }))
}));
