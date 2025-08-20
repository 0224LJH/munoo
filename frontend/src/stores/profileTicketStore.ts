import { create } from "zustand";

interface ProfileTicketStore {
  backgroundColor: string;
  textColor: string;
  setBackgroundColor: (color: string) => void;
  setTextColor: (color: string) => void;
}

export const useProfileTicketStore = create<ProfileTicketStore>((set) => ({
  backgroundColor: "#f0f0f0",
  textColor: "#333333",
  setBackgroundColor: (color: string) => set({ backgroundColor: color }),
  setTextColor: (color: string) => set({ textColor: color }),
}));
