import { PatchUser, SummaryUserInfo, SearchUserItem, ProfileStyle } from "@/types";
import { apiClient, createFormData } from "@/utils/api";
import { devLog, devError } from "@/utils/logger";
import { getApiUrl } from "@/utils/config";

const apiUrl = getApiUrl("");

// 유저 프로필 정보 가져오기
export const getUser = async (userId: string) => {
  try {
    return await apiClient.get(`/api/user/${userId}/profile`);
  } catch (error) {
    throw error;
  }
};

// 팔로우 여부 확인
export const checkFollow = async (followeeId: string) => {
  try {
    if (!followeeId || followeeId.trim() === "") {
      return null;
    }
    
    // 동적으로 getUserId를 가져와서 순환 의존성 방지
    const { getUserId } = await import("@/stores/userStore");
    const loginUserId = getUserId() as string;
    
    const response = await apiClient.get(
      `/api/user/${loginUserId}/follow/${followeeId}`
    );

    devLog("checkFollow", response);
    return response;
  } catch (error) {
    throw error;
  }
};

// 유저 팔로우
export const followUser = async (followeeId: string) => {
  try {
    // 동적으로 getUserId를 가져와서 순환 의존성 방지
    const { getUserId } = await import("@/stores/userStore");
    const loginUserId = getUserId() as string;
    
    return await apiClient.post(
      `/api/user/${loginUserId}/follow/${followeeId}`
    );
  } catch (error) {
    devError(error);
  }
};

// 유저 언팔로우
export const unfollowUser = async (followeeId: string) => {
  try {
    // 동적으로 getUserId를 가져와서 순환 의존성 방지
    const { getUserId } = await import("@/stores/userStore");
    const loginUserId = getUserId() as string;
    
    return await apiClient.delete(
      `/api/user/${loginUserId}/follow/${followeeId}`
    );
  } catch (error) {
    devError(error);
  }
};

// 유저 팔로워 목록 가져오기
export const getFollowers = async (userId: string) => {
  try {
    const res = await apiClient.get(`/api/user/${userId}/follower`);
    if (res.status === 200) {
      const data = (res.data as SummaryUserInfo[]).map(
        (user: SummaryUserInfo) => ({
          ...user,
          profileImageUrl: `${apiUrl}api/file/image/${user.profileImageUrl}`,
        })
      );
      return data;
    } else {
      return [];
    }
  } catch (error) {
    devError(error);
  }
};

// 유저 팔로잉 목록 가져오기
export const getFollowees = async (userId: string) => {
  try {
    const res = await apiClient.get(`/api/user/${userId}/followee`);
    if (res.status === 200) {
      const data = (res.data as SummaryUserInfo[]).map(
        (user: SummaryUserInfo) => ({
          ...user,
          profileImageUrl: `${apiUrl}api/file/image/${user.profileImageUrl}`,
        })
      );
      return data;
    } else {
      return [];
    }
  } catch (error) {
    devError(error);
  }
};

// 사용자 정보 수정
export const patchUser = async (userData: PatchUser, file?: File) => {
  try {
    // 동적으로 getUserId를 가져와서 순환 의존성 방지
    const { getUserId } = await import("@/stores/userStore");
    const loginUserId = getUserId() as string;
    
    const formData = createFormData(userData, file);

    const response = await apiClient.patch(
      `/api/user/${loginUserId}/profile`,
      formData
    );
    return response;
  } catch (error) {
    throw error;
  }
};

//유저 검색
type HandleSearchResponse = SearchUserItem[] | { list: unknown[] } | { content: unknown[] };

// 안전한 object 판별
function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object";
}

// 파일키 → 이미지 절대경로 보정
function toAbsUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  if (/^https?:\/\//.test(raw)) return raw;  // 이미 절대 URL
  if (raw.startsWith("/")) return raw;       // 이미 절대 경로(/api/...)
  // 서버가 파일 키만 주는 케이스: 이미지 엔드포인트 규칙에 맞춰 붙이기
  return `${apiUrl}/api/file/image/${raw}`;
}

export async function searchUserByHandle(
  keyword: string,
  userId: number
): Promise<SearchUserItem[]> {
  const q = (keyword ?? "").trim();
  if (!q) return [];

  const params = new URLSearchParams({ keyword: q, userId: String(userId ?? 0) });
  // 주의: URL에 슬래시 두 번 들어가지 않게 /handle 로!
  const { data } = await apiClient.get(`/api/user/handle?${params.toString()}`);

  // data가 배열/객체 어떤 형태든 배열로 풀어내기
  let items: unknown[] = [];
  if (Array.isArray(data)) items = data;
  else if (isRecord(data) && Array.isArray((data as any).list)) items = (data as any).list;
  else if (isRecord(data) && Array.isArray((data as any).content)) items = (data as any).content;

  // 정규화 + 이미지 URL 보정
  return (items as any[]).map((u) => ({
    id: Number(u.id),
    handle: String(u.handle ?? ""),
    username: String(u.username ?? ""),
    profileUrl: toAbsUrl(u.profileUrl),
  }));
}


// 회원 stamp 목록 가져오기 


// 회원 프로필 스타일 가져오기
export const getProfileStyle = async (userId: string) => {
  try {
    return await apiClient.get(`/api/user/${userId}/profile/style`);
  } catch (error) {
    throw error;
  }
};

// 프로필 스타일 업데이트
export const updateProfileStyle = async (userId: string, profileStyle: ProfileStyle) => {
  try {
    return await apiClient.patch(`/api/user/${userId}/profile/style`, profileStyle);
  } catch (error) {
    throw error;
  }
};
