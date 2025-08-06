import ProfileTicket from "../atoms/profile-ticket";
import IconButtonGroup from "./icon-button-group";

export default function ProfileTicketItem() {
  return (
    <div className="flex flex-col">
      {/* 모바일 버전 */}
      <div className="lg:hidden flex justify-center">
        <IconButtonGroup />
      </div>
      {/* 데스크톱 버전 */}
      <div className="hidden lg:flex justify-end mr-5">
        <IconButtonGroup />
      </div>
      <ProfileTicket
        backgroundColor="#f0f0f0"
        textColor="#333333"
        profileImageSrc="/testimg.jpg"
        username="김새봄"
        followers={100}
        followees={100}
        introduction="안녕하세요? 이 커뮤니티의 빛과 소금입니다."
      />
    </div>
  );
}
