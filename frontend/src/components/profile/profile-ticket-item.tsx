"use client";

import ProfileTicket from "../atoms/profile-ticket";
import FollowModal from "./follow-modal";
import FolloweeModal from "./followee-modal";
import { getUser, checkFollow, followUser, unfollowUser } from "@/api/users";
import { useEffect, useState, memo, useMemo } from "react";
import { UserInfo } from "@/types";
import { getApiUrl } from "@/utils/config";
import { devError, devLog } from "@/utils/logger";
import { usePatchUserStore } from "@/stores/modalStore";
import { useUserStore } from "@/stores/userStore";

interface profileTicketItemProps {
  userId?: string;
}

function ProfileTicketItem({ userId }: profileTicketItemProps) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  
  const apiUrl = useMemo(() => getApiUrl(""), []);
  const { open: openPatchUser } = usePatchUserStore();
  const { user: currentUser, hasHydrated } = useUserStore();
  const isOwnProfile = currentUser?.userId === userId;

  const refreshUserData = useMemo(() => () => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  // 팔로잉 여부 확인
  useEffect(() => {
    const fetchFollow = async () => {
      if (!hasHydrated || !userId || isOwnProfile) return;
      const res = await checkFollow(userId as string);
      setIsFollowing(res?.data as boolean);
    };
    fetchFollow();
  }, [userId, hasHydrated, isOwnProfile]);

  // 핸들러들
  const handleSettingsClick = () => {
    if (!userId || !user) return;
    openPatchUser({
      username: user.userName,
      handle: user.handle,
      introduction: user.introduction,
      profileImageUrl: user.profileImageUrl,
    });
  };

  const handleFollow = async () => {
    if (!userId) return;
    try {
      await followUser(userId as string);
      setIsFollowing(true);
      refreshUserData();
    } catch (error) {
      devError("팔로우 실패:", error);
    }
  };

  const handleUnfollow = async () => {
    if (!userId) return;
    try {
      await unfollowUser(userId as string);
      setIsFollowing(false);
      refreshUserData();
    } catch (error) {
      devError("언팔로우 실패:", error);
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId || userId.trim() === "") {
        devError("ProfileTicketItem - userId가 유효하지 않음:", userId);
        return;
      }

      try {
        setIsLoading(true);
        const res = await getUser(userId);
        devLog("res", res);
        const userData = res?.data as UserInfo;
        if (userData) {
          setUser({
            ...userData,
            profileImageUrl: `${apiUrl}api/file/image/${userData.profileImageUrl}`,
          });
        }
      } catch (error) {
        devError("사용자 정보를 가져오는 중 오류 발생:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [userId, refreshTrigger, apiUrl]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center lg:h-[600px] md:h-[500px] h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col justify-center">
      {user && (
        <div className="flex justify-center items-center w-full h-full">
          <ProfileTicket
            userId={userId || ""}
            textColor="#333333"
            profileImageUrl={user?.profileImageUrl}
            handle={user?.handle}
            userName={user?.userName}
            followerCount={user?.followingCount}
            followingCount={user?.followerCount}
            introduction={user?.introduction}
            className="w-full h-full"
            isOwnProfile={isOwnProfile}
            onSettingsClick={handleSettingsClick}
            onFollowClick={handleFollow}
            onUnfollowClick={handleUnfollow}
            isFollowing={isFollowing}
            showButtons={hasHydrated}
          />
        </div>
      )}

      {/* 모달들 - 최상위 레벨에서 렌더링 */}
      <FollowModal />
      <FolloweeModal />
    </div>
  );
}

export default memo(ProfileTicketItem);
