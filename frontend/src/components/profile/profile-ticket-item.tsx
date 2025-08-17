"use client";

import ProfileTicket from "../atoms/profile-ticket";
import IconButtonGroup from "./icon-button-group";
import FollowModal from "./follow-modal";
import FolloweeModal from "./followee-modal";
import { getUser } from "@/api/users";
import { useEffect, useState, memo, useMemo } from "react";
import { UserInfo } from "@/types";
import { getApiUrl } from "@/utils/config";
import { devError, devLog } from "@/utils/logger";

interface profileTicketItemProps {
  userId?: string;
}

function ProfileTicketItem({ userId }: profileTicketItemProps) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  
  const apiUrl = useMemo(() => getApiUrl(""), []);

  const refreshUserData = useMemo(() => () => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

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
    <div className="flex flex-col">
      {/* 데스크톱 버전 */}
      <div className="hidden lg:flex justify-end mr-8 z-50">
        <IconButtonGroup
          userId={userId as string}
          user={user as UserInfo}
          onProfileUpdate={refreshUserData}
        />
      </div>
      {user && (
        <>
          {/* 모바일 버전 */}
          <div className="lg:hidden flex justify-center ">
            <IconButtonGroup
              userId={userId as string}
              user={user as UserInfo}
              onProfileUpdate={refreshUserData}
            />
          </div>
          <div className="flex justify-center">
            <ProfileTicket
              userId={userId || ""}
              backgroundColor="#f0f0f0"
              textColor="#333333"
              profileImageUrl={user?.profileImageUrl}
              handle={user?.handle}
              userName={user?.userName}
              followerCount={user?.followingCount}
              followingCount={user?.followerCount}
              introduction={user?.introduction}
              className=""
            />
          </div>
        </>
      )}
      
      {/* 모달들 - 최상위 레벨에서 렌더링 */}
      <FollowModal />
      <FolloweeModal />
    </div>
  );
}

export default memo(ProfileTicketItem);
