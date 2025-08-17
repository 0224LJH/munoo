import { create } from "zustand";
import {
  MomentDto,
  PatchUser,
  ProgramDetailResponse,
  SummaryUserInfo,
  TicketSummary,
} from "@/types";

export interface ModalStore<T> {
  isOpen: boolean;
  selectedItem: T | null;
  open: (item: T) => void;
  close: () => void;
}

export const createModalStore = <T>() =>
  create<ModalStore<T>>((set) => ({
    isOpen: false,
    selectedItem: null,
    open: (item: T) => set({ isOpen: true, selectedItem: item }),
    close: () => set({ isOpen: false, selectedItem: null }),
  }));

// ---------- 🔽 레지스트리 & 유틸 추가 ----------
type AnyModalHook = {
  getState: () => ModalStore<any>;
};
const modalRegistry: AnyModalHook[] = [];

const registerModal = <T>(store: ReturnType<typeof createModalStore<T>>) => {
  modalRegistry.push(store as unknown as AnyModalHook);
  return store;
};

export const closeAllModals = () => {
  modalRegistry.forEach((s) => {
    const st = s.getState();
    if (st.isOpen) st.close();
  });
};
// ---------------------------------------------

// 각 스토어를 레지스트리에 등록하면서 export
export const useProgramDetailStore = registerModal(
  createModalStore<ProgramDetailResponse>()
);

// NewMoment 모달을 위한 스토어
export interface NewMomentModalData {
  programId?: number;
}
export const useNewMomentStore = registerModal(
  createModalStore<NewMomentModalData>()
);

export const useMomentDetailStore = registerModal(
  createModalStore<MomentDto>()
);

// 프로필 모달
export const usePatchUserStore = registerModal(createModalStore<PatchUser>());
export const useFollowerStore = registerModal(
  createModalStore<SummaryUserInfo>()
);
export const useFolloweeStore = registerModal(
  createModalStore<SummaryUserInfo>()
);

// 티켓 모달
export const useTicketListStore = registerModal(
  createModalStore<TicketSummary>()
);

// 채널 목록 사이드바 모달
export const useChannelListStore = registerModal(createModalStore<void>());
