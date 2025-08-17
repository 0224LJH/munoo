import { TicketCreate, TicketSummary } from "@/types";
import { apiClient, createFormData } from "@/utils/api";
import { getApiUrl } from "@/utils/config";

const apiUrl = getApiUrl("");

// 티켓 목록 조회
export const getTicketList = async (userId: string) => {
  try {
    const res = await apiClient.get(`/api/ticket?userId=${userId}`);
    if (res.status === 200) {
      const data = (res.data as TicketSummary[]).map(
        (ticket: TicketSummary) => ({
          ...ticket,
          backgroundImageUrl: `${apiUrl}api/file/image/${ticket.backgroundImageUrl}`,
        })
      );
      return data;
    } else {
      return [];
    }
  } catch (error) {
    throw error;
  }
};

// 최근 티켓 목록 조회
export const getLatestTicketList = async (userId: string) => {
  try {
    const res = await apiClient.get(`/api/ticket/latest?userId=${userId}`);
    if (res.status === 200) {
      const data = (res.data as TicketSummary[]).map(
        (ticket: TicketSummary) => ({
          ...ticket,
          backgroundImageUrl: `${apiUrl}api/file/image/${ticket.backgroundImageUrl}`,
        })
      );
      return data;
    } else {
      return [];
    }
  } catch (error) {
    throw error;
  }
};

// 티켓 생성
export const createTicket = async (
  userId: string,
  ticketData: TicketCreate,
  file?: File
) => {
  try {
    const formData = createFormData(ticketData, file);
    return   await apiClient.post(
      `/api/ticket?userId=${userId}`,
      formData
    );
  } catch (error) {
    throw error;
  }
};

// 티켓 조회
export const getTicket = async (ticketId: string) => {
  try {
    const res = await apiClient.get(`/api/ticket/${ticketId}`);
    return res.data;
  } catch (error) {
    throw error;
  }
};

// 티켓 상세 조회
export const getTicketDetail = async (ticketId: string) => {
  try {
    const res = await apiClient.get(`/api/ticket/${ticketId}/detail`);
    return res.data;
  } catch (error) {
    throw error;
  }
};

// 티켓 지우기
export const deleteTicket = async (ticketId: string, userId: string) => {
  try {
    const res = await apiClient.delete(
      `/api/ticket/${ticketId}?userId=${userId}`
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};

// 티켓 수정
export const updateTicket = async (
  userId: string,
  ticketId: string,
  ticketData: TicketCreate,
  file?: File
) => {
  try {
    const formData = createFormData(ticketData, file);
    return await apiClient.put(
      `/api/ticket/${ticketId}?userId=${userId}`,
      formData
    );
  } catch (error) {
    throw error;
  }
};
