// "use client";

// import React, { useState } from "react";
// import SectionTitle from "@/components/atoms/section-title";
// import Overlay from "@/components/atoms/overlay";
// import Panel from "@/components/atoms/panel";
// import Sidebar from "@/components/organisms/sidebar";
// import IconButton from "@/components/atoms/icon-button";
// import Badge from "@/components/atoms/badge";
// import BodyText from "@/components/atoms/body-text";
// import BoxedButton from "@/components/atoms/boxed-button";
// import Input from "@/components/atoms/input";
// import Dropdown from "@/components/organisms/dropdown";
// import LabelText from "@/components/atoms/label-text";
// import LinkButton from "@/components/atoms/link-button";
// import Image from "@/components/atoms/image";

// import Modal from "@/components/organisms/modal";
// import IconLabelItem from "@/components/organisms/icon-label-item";
// import UserItem from "@/components/organisms/user-item";
// import UserList from "@/components/organisms/user-list";
// import FilterPanel, { FilterItem } from "@/components/organisms/filter-panel";
// import OptionSelection from "@/components/organisms/option-selection";

// import ImageList, { ImageListItem } from "@/components/organisms/image-list";
// import NotificationList, {
//   NotificationItem,
// } from "@/components/organisms/notification-list";

// export default function AtomsTestPage() {
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [isOverlayOpen, setIsOverlayOpen] = useState(false);
//   const [isPanelOpen, setIsPanelOpen] = useState(false);
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   // Input 컴포넌트 상태 관리
//   const [textValue, setTextValue] = useState("");
//   const [emailValue, setEmailValue] = useState("");
//   const [passwordValue, setPasswordValue] = useState("");
//   const [searchValue, setSearchValue] = useState("");
//   const [numberValue, setNumberValue] = useState<number>(0);
//   const [textareaValue, setTextareaValue] = useState("");
//   const [selectValue, setSelectValue] = useState("");
//   const [dateValue, setDateValue] = useState("");

//   // Dropdown 컴포넌트 상태 관리
//   const [selectedCategory, setSelectedCategory] = useState("");

//   const images: ImageListItem[] = [
//     {
//       src: "/test_poster.png",
//       variant: "preview",
//       width: 200,
//       height: 150,
//     },
//     {
//       src: "/test_poster.png",
//       variant: "preview",
//       width: 200,
//       height: 150,
//     },
//     {
//       src: "/testimg.jpg",
//       variant: "preview",
//       width: 200,
//       height: 150,
//     },
//   ];
//   const notifications: NotificationItem[] = [
//     {
//       id: 1,
//       actorId: 1,
//       receiverId: 2,
//       typeId: 1,
//       contentLink: "/",
//       createdAt: "2025-07-29T14:01:00Z",
//       isRead: false,
//     },
//     {
//       id: 2,
//       actorId: 1,
//       receiverId: 2,
//       typeId: 1,
//       contentLink: "/",
//       createdAt: "2025-07-29T14:01:00Z",
//       isRead: true,
//     },
//   ];

//   //filter panel//
//   const feedFilters: FilterItem[] = [
//     {
//       key: "all",
//       label: "전체",
//       icon: (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           fill="none"
//           viewBox="0 0 24 24"
//           strokeWidth={1.5}
//           stroke="currentColor"
//           className="size-6"
//         >
//           <path
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
//           />
//         </svg>
//       ),
//     },
//     {
//       key: "info",
//       label: "정보",
//       icon: (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           fill="none"
//           viewBox="0 0 24 24"
//           strokeWidth={1.5}
//           stroke="currentColor"
//           className="size-6"
//         >
//           <path
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418"
//           />
//         </svg>
//       ),
//     },
//     {
//       key: "ask",
//       label: "질문",
//       icon: (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           fill="none"
//           viewBox="0 0 24 24"
//           strokeWidth={1.5}
//           stroke="currentColor"
//           className="size-6"
//         >
//           <path
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"
//           />
//         </svg>
//       ),
//     },
//     {
//       key: "any",
//       label: "자유",
//       icon: (
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           fill="none"
//           viewBox="0 0 24 24"
//           strokeWidth={1.5}
//           stroke="currentColor"
//           className="size-6"
//         >
//           <path
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"
//           />
//         </svg>
//       ),
//     },
//   ];

//   const fakeUsers = [
//     {
//       id: "1",
//       username: "Kim_Munoo",
//       profileImageUrl: "/testimg.jpg",
//       subtext: "김씨",
//     },
//     {
//       id: "2",
//       username: "Lee_Munoo",
//       profileImageUrl: "/testimg.jpg",
//       subtext: "이씨",
//     },
//     {
//       id: "3",
//       username: "Park_Munoo",
//       profileImageUrl: "/testimg.jpg",
//       subtext: "박씨",
//     },
//   ];

//   return (
//     <>
//       <div className="p-8 bg-gray-50 min-h-screen">
//         <h1 className="text-3xl font-bold mb-8 text-center">
//           Atoms Components
//         </h1>
//         <div className="max-w-4xl mx-auto space-y-8">
//           {/* 색상 팔레트 */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>색상 팔레트</SectionTitle>
//             <small> (color) Props로 색상 변경 가능, 기본값은 gray</small>
//             <div className="mt-4 space-y-2">
//               {/* color만 있는 경우 */}
//               <SectionTitle color="orange">orange</SectionTitle>
//               <SectionTitle color="teal">teal</SectionTitle>
//               <SectionTitle color="yellow">yellow</SectionTitle>
//               <SectionTitle color="purple">purple</SectionTitle>
//               <SectionTitle color="dark">dark</SectionTitle>
//               <SectionTitle color="gray">gray</SectionTitle>
//               <SectionTitle color="lightGray">lightGray</SectionTitle>
//             </div>
//           </div>

//           {/* SectionTitle */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>섹션 제목 컴포넌트</SectionTitle>
//             <small>섹션 제목 컴포넌트</small>
//             <br />
//             <div className="mt-4 space-y-2">
//               <SectionTitle>기본 제목</SectionTitle>
//             </div>
//           </div>

//           {/* Label */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Label</SectionTitle>
//             <small>type 타입 변수 [username, title]</small> <br />
//             <small>
//               우선 순위 (1) className (2) color prop (3) 기본값 gray
//             </small>{" "}
//             <br />
//             <div className="mt-4 space-y-6">
//               <div>
//                 <h3 className="text-lg font-semibold mb-3">Username Variant</h3>
//                 <div className="space-y-2">
//                   <LabelText variant="username" value="김새봄" />
//                   <LabelText
//                     variant="username"
//                     value="최여름"
//                     className="text-red-500"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">Title Variant</h3>
//                 <div className="space-y-2">
//                   <LabelText variant="title" value="메인 제목" />
//                   <LabelText
//                     variant="title"
//                     value="커스텀 제목"
//                     className="text-blue-600"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* BodyText */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>BodyText</SectionTitle>
//             <div className="mt-4 space-y-4">
//               <div>
//                 <h3 className="text-lg font-semibold ">
//                   색상 variant 지원, Tailwind 색상과 조합 가능
//                 </h3>
//                 <div>
//                   <small>
//                     우선순위 (1) className (2) color prop (3) 기본값 gray
//                   </small>
//                 </div>
//                 <div className="space-y-2">
//                   <BodyText color="orange">color prop</BodyText>
//                   <BodyText className="text-red-500">className</BodyText>
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold">크기와 굵기</h3>
//                 <div className="mb-2">
//                   <small>(1) size (2) weight (3) align</small>
//                 </div>

//                 <div className="space-y-2">
//                   <BodyText size="sm" weight="normal" align="left">
//                     sm / normal / left
//                   </BodyText>
//                   <BodyText size="base" weight="medium" align="center">
//                     base / medium / center
//                   </BodyText>
//                   <BodyText size="lg" weight="bold" align="right">
//                     lg / bold / right
//                   </BodyText>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Image */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Image</SectionTitle>
//             <small>
//               variant 타입 변수 [original, preview, thumbnail, userProfile]
//             </small>
//             <div className="mt-4 space-y-6">
//               <div>
//                 <h3 className="text-lg font-semibold mb-3">
//                   UserProfile Variant
//                 </h3>
//                 <div className="flex gap-4 items-center">
//                   <Image
//                     variant="userProfile"
//                     src="/testimg.jpg"
//                     width={40}
//                     height={40}
//                     alt="프로필 이미지"
//                   />
//                   <Image
//                     variant="userProfile"
//                     src="/testimg.jpg"
//                     width={60}
//                     height={60}
//                     alt="프로필 이미지"
//                   />
//                   <Image
//                     variant="userProfile"
//                     src="/testimg.jpg"
//                     width={80}
//                     height={80}
//                     alt="프로필 이미지"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold">Preview Variant</h3>
//                 <div className="mb-3">
//                   <small>size 타입 변수 [small, large]</small>
//                 </div>
//                 <div className="flex gap-4">
//                   <Image
//                     variant="preview"
//                     src="/testimg.jpg"
//                     className="size-16"
//                     alt="미리보기 이미지"
//                   />
//                   <Image
//                     variant="preview"
//                     src="/testimg.jpg"
//                     alt="미리보기 이미지"
//                   />
//                   <Image
//                     variant="preview"
//                     src="/testimg.jpg"
//                     alt="미리보기 이미지"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">
//                   Thumbnail Variant
//                 </h3>
//                 <small>
//                   반응형 포스터 비율 (2:3), width/height 함께 줄어듦
//                 </small>
//                 <div className="flex gap-4 mt-2">
//                   <Image
//                     variant="thumbnail"
//                     src="/test_poster.png"
//                     alt="썸네일 이미지"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">Original Variant</h3>
//                 <div className="flex gap-4">
//                   <Image
//                     variant="original"
//                     src="/testimg.jpg"
//                     width={200}
//                     height={150}
//                     alt="원본 이미지"
//                   />
//                   <Image
//                     variant="original"
//                     src="/testimg.jpg"
//                     width={300}
//                     height={200}
//                     alt="원본 이미지"
//                   />
//                 </div>
//               </div>
//             </div>

//             <SectionTitle>ImageList</SectionTitle>

//             <ImageList images={images} direction="horizontal" />
//           </div>

//           {/* Badge */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Badge</SectionTitle>
//             <small>색상 variant 지원, 숫자 길이에 따른 동적 크기 조정</small>
//             <div className="mt-4 space-y-4">
//               <div>
//                 <h3 className="text-lg font-semibold mb-3">색상 Variant</h3>
//                 <div className="flex gap-4 items-center">
//                   <Badge count={3} color="orange" />
//                   <Badge count={5} color="teal" />
//                   <Badge count={7} color="yellow" />
//                   <Badge count={9} color="purple" />
//                   <Badge count={12} color="dark" />
//                   <Badge count={15} color="gray" />
//                   <Badge count={18} color="lightGray" />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">
//                   숫자 길이 (테스트)
//                 </h3>
//                 <div className="flex gap-4 items-center">
//                   <Badge count={1} color="orange" />
//                   <Badge count={99} color="teal" />
//                   <Badge count={999} color="yellow" />
//                   <Badge count={0} color="purple" />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">커스텀 색상 </h3>
//                 <div className="flex gap-4 items-center">
//                   <Badge count={5} className="!bg-red-500" />

//                   <Badge count={8} className="!bg-blue-500" />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold">위치별 Badge</h3>
//                 <div className="mb-3">
//                   <small>
//                     position 타입변수 (1) top-right (2) top-left (3)
//                     bottom-right (4) bottom-left
//                   </small>
//                 </div>
//                 <div className="flex gap-10 items-center">
//                   <div className="relative inline-block w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
//                     <Badge count={3} position="top-right" />
//                   </div>
//                   <div className="relative inline-block w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
//                     <Badge count={5} color="orange" position="top-left" />
//                   </div>
//                   <div className="relative inline-block w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
//                     <Badge count={7} color="teal" position="bottom-right" />
//                   </div>
//                   <div className="relative inline-block w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
//                     <Badge count={9} color="purple" position="bottom-left" />
//                   </div>
//                 </div>
//               </div>

//               <div className="mt-6">
//                 <h3 className="text-lg font-semibold mb-3">Badge 적용 예시</h3>
//                 <div className="flex gap-4 items-center">
//                   <div className="relative inline-block">
//                     <Image
//                       variant="userProfile"
//                       src="/testimg.jpg"
//                       width={50}
//                       height={50}
//                       alt="프로필 이미지"
//                     />
//                     <Badge count={3} position="top-right" />
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* IconButton */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>IconButton</SectionTitle>

//             {/*  사이즈 스타일 */}
//             <div className="mb-6">
//               <h3 className="text-lg font-semibold">사이즈 스타일</h3>
//               <small className="mb-3"> size 타입 변수 [sm, md, lg]</small>
//               <div className="flex gap-4 items-center">
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M6 18 18 6M6 6l12 12"
//                       />
//                     </svg>
//                   }
//                   size="sm"
//                   color="orange"
//                   onClick={() => alert("Small X 버튼 클릭!")}
//                 />
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M6 18 18 6M6 6l12 12"
//                       />
//                     </svg>
//                   }
//                   size="md"
//                   color="teal"
//                   onClick={() => alert("Medium X 버튼 클릭!")}
//                 />
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M6 18 18 6M6 6l12 12"
//                       />
//                     </svg>
//                   }
//                   size="lg"
//                   color="purple"
//                   onClick={() => alert("Large X 버튼 클릭!")}
//                 />
//               </div>
//             </div>

//             {/* 색상팔레트 */}
//             <div className="mb-6">
//               <h3 className="text-lg font-semibold">색상팔레트 적용</h3>
//               <small className="mb-3">
//                 {" "}
//                 color 타입변수 [orange, teal, yellow, purple]{" "}
//               </small>
//               <div className="flex gap-4 items-center">
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
//                       />
//                     </svg>
//                   }
//                   size="md"
//                   color="orange"
//                   onClick={() => alert("Orange 검색 버튼 클릭!")}
//                 />
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
//                       />
//                     </svg>
//                   }
//                   size="md"
//                   color="teal"
//                   onClick={() => alert("Teal 검색 버튼 클릭!")}
//                 />
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
//                       />
//                     </svg>
//                   }
//                   size="md"
//                   color="yellow"
//                   onClick={() => alert("Yellow 검색 버튼 클릭!")}
//                 />
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
//                       />
//                     </svg>
//                   }
//                   size="md"
//                   color="purple"
//                   onClick={() => alert("Purple 검색 버튼 클릭!")}
//                 />
//               </div>
//             </div>

//             {/* 기본 아이콘 스타일 */}
//             <div className="mb-6">
//               <h3 className="text-lg font-semibold mb-3">기본 아이콘 스타일</h3>
//               <div className="flex gap-4 items-center">
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M6 18 18 6M6 6l12 12"
//                       />
//                     </svg>
//                   }
//                   size="sm"
//                   onClick={() => alert("기본 스타일 X 버튼 클릭!")}
//                 />
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
//                       />
//                     </svg>
//                   }
//                   size="md"
//                   onClick={() => alert("기본 스타일 검색 버튼 클릭!")}
//                 />
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
//                       />
//                     </svg>
//                   }
//                   size="lg"
//                   onClick={() => alert("기본 스타일 추가 버튼 클릭!")}
//                 />
//               </div>
//             </div>

//             {/* Disabled 예시 */}
//             <div>
//               <h3 className="text-lg font-semibold mb-3">Disabled 예시</h3>
//               <div className="flex gap-4 items-center">
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M6 18 18 6M6 6l12 12"
//                       />
//                     </svg>
//                   }
//                   size="md"
//                   color="orange"
//                   disabled={true}
//                   onClick={() => alert("이 버튼은 비활성화되어 있습니다")}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Overlay */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Overlay</SectionTitle>
//             <small>배경 오버레이 컴포넌트</small>
//             <div className="mt-4">
//               <IconButton
//                 icon={
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     strokeWidth={1.5}
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
//                     />
//                   </svg>
//                 }
//                 size="md"
//                 color="teal"
//                 onClick={() => setIsOverlayOpen(true)}
//               />
//               <span className="ml-2 text-sm text-gray-600">
//                 버튼을 클릭하여 오버레이 열기
//               </span>
//             </div>
//           </div>

//           {/* Panel */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Panel</SectionTitle>
//             <small>패널 컴포넌트 (왼쪽/오른쪽 위치 가능)</small>
//             <div className="mt-4 space-x-4">
//               <IconButton
//                 icon={
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     strokeWidth={1.5}
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
//                     />
//                   </svg>
//                 }
//                 size="md"
//                 color="yellow"
//                 onClick={() => setIsPanelOpen(true)}
//               />
//               <span className="text-sm text-gray-600">
//                 버튼을 클릭하여 패널 열기
//               </span>
//             </div>
//           </div>

//           {/* Sidebar */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Sidebar (Organism)</SectionTitle>
//             <small>Overlay + Panel 조합으로 만든 사이드바</small>
//             <div className="mt-4">
//               <IconButton
//                 icon={
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     strokeWidth={1.5}
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
//                     />
//                   </svg>
//                 }
//                 size="md"
//                 color="purple"
//                 onClick={() => setIsSidebarOpen(true)}
//               />
//               <span className="ml-2 text-sm text-gray-600">
//                 버튼을 클릭하여 사이드바 열기
//               </span>
//             </div>
//           </div>

//           {/* Sidebar Component */}
//           <Sidebar
//             isOpen={isSidebarOpen}
//             onClose={() => setIsSidebarOpen(false)}
//           >
//             <div className="space-y-6">
//               <div className="flex items-center justify-between">
//                 <SectionTitle>사이드바</SectionTitle>
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M6 18 18 6M6 6l12 12"
//                       />
//                     </svg>
//                   }
//                   size="sm"
//                   onClick={() => setIsSidebarOpen(false)}
//                 />
//               </div>

//               <div className="space-y-4">
//                 <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
//                   <Image
//                     variant="userProfile"
//                     src="/testimg.jpg"
//                     width={40}
//                     height={40}
//                     alt="프로필 이미지"
//                   />
//                   <div>
//                     <LabelText variant="username" value="사용자 이름" />
//                     <p className="text-sm text-gray-500">사용자 상태</p>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
//                     <div className="text-sm font-medium">메뉴 항목 1</div>
//                     <div className="text-xs text-gray-500">메뉴 설명</div>
//                   </div>
//                   <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
//                     <div className="text-sm font-medium">메뉴 항목 2</div>
//                     <div className="text-xs text-gray-500">메뉴 설명</div>
//                   </div>
//                   <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
//                     <div className="text-sm font-medium">메뉴 항목 3</div>
//                     <div className="text-xs text-gray-500">메뉴 설명</div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </Sidebar>

//           {/* Overlay Component */}
//           <Overlay
//             isOpen={isOverlayOpen}
//             onClick={() => setIsOverlayOpen(false)}
//           />

//           {/* Panel Component */}
//           <Panel isOpen={isPanelOpen} position="right">
//             <div className="space-y-6">
//               <div className="flex items-center justify-between">
//                 <SectionTitle>패널</SectionTitle>
//                 <IconButton
//                   icon={
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       strokeWidth={1.5}
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         d="M6 18 18 6M6 6l12 12"
//                       />
//                     </svg>
//                   }
//                   size="sm"
//                   onClick={() => setIsPanelOpen(false)}
//                 />
//               </div>
//               <div className="space-y-4">
//                 <div className="p-3 bg-gray-50 rounded-lg">
//                   <div className="text-sm font-medium">패널 내용</div>
//                   <div className="text-xs text-gray-500">
//                     이것은 패널 컴포넌트입니다
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </Panel>

//           {/* BoxedButton */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>BoxedButton</SectionTitle>

//             <div className="mt-4 space-y-4">
//               <div>
//                 <h3 className="text-lg font-semibold ">색상</h3>
//                 <div className="mb-2">
//                   <small>
//                     우선순위 (1) className (2) color prop (3) 기본값 gray
//                   </small>
//                 </div>
//                 <div className="flex gap-4 items-center flex-wrap">
//                   <BoxedButton
//                     variant="outline"
//                     className="text-blue-500 border-blue-500"
//                   >
//                     className
//                   </BoxedButton>
//                   <BoxedButton color="orange"> color prop </BoxedButton>
//                   <BoxedButton color="orange" active>
//                     {" "}
//                     color prop{" "}
//                   </BoxedButton>
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold ">스타일</h3>
//                 <div className="mb-2">
//                   <small> (1) filled (2) outline </small>
//                 </div>
//                 <div className="flex gap-4 items-center flex-wrap">
//                   <BoxedButton variant="filled">filled</BoxedButton>
//                   <BoxedButton variant="outline">outline</BoxedButton>
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">크기 변형</h3>
//                 <div className="flex gap-4 items-center">
//                   <BoxedButton size="sm">작은 버튼</BoxedButton>
//                   <BoxedButton size="md">중간 버튼</BoxedButton>
//                   <BoxedButton size="lg">큰 버튼</BoxedButton>
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">클릭 이벤트</h3>
//                 <div className="flex gap-4 items-center">
//                   <BoxedButton onClick={() => alert("버튼 클릭!")}>
//                     클릭해보세요
//                   </BoxedButton>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Input */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Input</SectionTitle>
//             <small>다양한 입력 필드 타입 및 스타일</small> <br />
//             <small>
//               [type] text, email, password, search, number, textarea, select,
//               file, button, date
//             </small>
//             <div className="mt-4 space-y-6">
//               <div>
//                 <h3 className="text-lg font-semibold mb-3">텍스트 입력</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <Input
//                     type="text"
//                     label="text"
//                     placeholder="text"
//                     value={textValue}
//                     onChange={(e) => setTextValue(e.target.value)}
//                     required
//                     helperText="이 필드는 필수 입력 항목입니다"
//                   />
//                   <Input
//                     type="email"
//                     label="email"
//                     placeholder="email"
//                     value={emailValue}
//                     onChange={(e) => setEmailValue(e.target.value)}
//                     error="error message"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">비밀번호 및 검색</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <Input
//                     type="password"
//                     label="password"
//                     placeholder="password"
//                     value={passwordValue}
//                     onChange={(e) => setPasswordValue(e.target.value)}
//                     helperText="8자 이상, 영문/숫자/특수문자 포함"
//                   />
//                   <Input
//                     type="search"
//                     label="search"
//                     placeholder="search"
//                     value={searchValue}
//                     onChange={(e) => setSearchValue(e.target.value)}
//                     helperText="검색어를 입력하세요"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">숫자 및 날짜</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <Input
//                     type="number"
//                     label="number"
//                     placeholder="number"
//                     min={1}
//                     max={120}
//                     value={numberValue}
//                     onChange={(e) => setNumberValue(Number(e.target.value))}
//                     helperText="1-120 사이의 숫자를 입력하세요"
//                   />
//                   <Input
//                     type="date"
//                     label="date"
//                     value={dateValue}
//                     onChange={(e) => setDateValue(e.target.value)}
//                     helperText="생년월일을 선택하세요"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">텍스트 영역</h3>
//                 <Input
//                   type="textarea"
//                   label="textarea"
//                   placeholder="textarea"
//                   rows={4}
//                   value={textareaValue}
//                   onChange={(e) => setTextareaValue(e.target.value)}
//                   helperText="최대 500자까지 입력 가능합니다"
//                 />
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">선택 박스</h3>
//                 <Input
//                   type="select"
//                   label="select"
//                   value={selectValue}
//                   onChange={(e) => setSelectValue(e.target.value)}
//                   options={[
//                     { value: "tech", label: "기술" },
//                     { value: "design", label: "디자인" },
//                     { value: "marketing", label: "마케팅" },
//                     { value: "sales", label: "영업" },
//                   ]}
//                   helperText="원하는 카테고리를 선택하세요"
//                 />
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">파일 업로드</h3>
//                 <Input
//                   type="file"
//                   label="file"
//                   accept=".pdf,.doc,.docx"
//                   onChange={(e) => console.log(e.target.files)}
//                   helperText="PDF, DOC, DOCX 파일만 업로드 가능합니다"
//                 />
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">버튼</h3>
//                 <Input
//                   type="button"
//                   label="button"
//                   value="제출하기"
//                   onClick={() => alert("제출되었습니다!")}
//                   helperText="모든 정보를 확인 후 제출하세요"
//                 />
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">비활성화 상태</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <Input
//                     type="text"
//                     label="비활성화된 입력"
//                     placeholder="입력할 수 없습니다"
//                     value="고정된 값"
//                     onChange={(e) => {
//                       console.log(e.target.value);
//                     }}
//                     disabled
//                   />
//                   <Input
//                     type="text"
//                     label="에러 상태"
//                     placeholder="에러가 있는 입력"
//                     value="잘못된 값"
//                     onChange={(e) => {
//                       console.log(e.target.value);
//                     }}
//                     error="이 필드는 필수입니다"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Dropdown */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Dropdown (Organism)</SectionTitle>
//             <small>DropdownButton + DropdownItem 조합으로 만든 드롭다운</small>
//             <div className="mt-4 space-y-6">
//               <div>
//                 <h3 className="text-lg font-semibold mb-3">기본 드롭다운</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium mb-2">
//                       카테고리 선택
//                     </label>
//                     <Dropdown
//                       label="카테고리를 선택하세요"
//                       items={[
//                         "기술",
//                         "디자인",
//                         "마케팅",
//                         "영업",
//                         "기획",
//                         "개발",
//                       ]}
//                       onSelect={(item) => {
//                         setSelectedCategory(item);
//                       }}
//                       placeholder="카테고리를 선택하세요"
//                       defaultOption="전체"
//                     />
//                     {selectedCategory && (
//                       <p className="mt-2 text-sm text-gray-600">
//                         선택된 카테고리:{" "}
//                         <span className="font-medium">{selectedCategory}</span>
//                       </p>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               <div>
//                 <h3 className="text-lg font-semibold mb-3">비활성화 상태</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium mb-2">
//                       비활성화된 드롭다운
//                     </label>
//                     <Dropdown
//                       label="비활성화됨"
//                       items={["옵션 1", "옵션 2", "옵션 3"]}
//                       onSelect={() => {}}
//                       disabled={true}
//                       placeholder="비활성화됨"
//                       defaultOption="선택 불가"
//                     />
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* LinkButton */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>LinkButton</SectionTitle>
//             <small>클릭 가능한 텍스트 버튼</small>
//             <div className="mt-4 space-y-4">
//               <div>
//                 <h3 className="text-lg font-semibold mb-3">다양한 스타일</h3>
//                 <div className="flex gap-4 items-center">
//                   <LinkButton href="#" buttonLabel="텍스트 링크" />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* NotificationList */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>NotificationList</SectionTitle>
//             <NotificationList notifications={notifications} onRead={() => {}} />
//             <NotificationList
//               notifications={notifications}
//               onRead={() => {}}
//               direction="horizontal"
//             />
//             <NotificationList notifications={[]} onRead={() => {}} />
//           </div>

//           {/* Modal / Popup */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Modal / Popup</SectionTitle>
//             <BoxedButton onClick={() => setIsModalOpen(true)}>피드</BoxedButton>
//             <Modal
//               isOpen={isModalOpen}
//               onClose={() => setIsModalOpen(false)}
//               title="피드 상세 보기"
//             >
//               <p className="text-sm text-gray-700">
//                 여기에 피드 내용을 보여주세요.
//               </p>
//             </Modal>

//             <br />
//             <BoxedButton onClick={() => setIsModalOpen(true)}>페벌</BoxedButton>

//             <Modal
//               isOpen={isModalOpen}
//               onClose={() => setIsModalOpen(false)}
//               title="이벤트 상세 보기"
//             >
//               <p className="text-sm text-gray-700">상세 Information</p>
//             </Modal>
//           </div>

//           {/* Icon Label Item */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Icon Label Item</SectionTitle>
//             <IconLabelItem
//               label="test"
//               icon={
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   strokeWidth={2}
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
//                   />
//                 </svg>
//               }
//               onClick={() => alert("test")}
//               direction="horizontal"
//             />
//           </div>

//           {/* User Item */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>User Item</SectionTitle>
//             <UserItem
//               username="김문우"
//               profileImageUrl="/testimg.jpg"
//               subtext="Hello I am Moonu"
//               onClick={() => alert("김문우님의 페이지")}
//             />
//           </div>

//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>User Item & List</SectionTitle>
//             <UserItem
//               username="김문우"
//               profileImageUrl="/testimg.jpg"
//               subtext="Hello I am Moonu"
//               onClick={() => alert("김문우님의 페이지")}
//             />

//             <UserList users={fakeUsers} />
//           </div>

//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Filter Panel</SectionTitle>
//             <FilterPanel
//               items={feedFilters}
//               defaultSelected="all"
//               onSelect={(key) => console.log("선택됨:", key)}
//             />
//           </div>

//           <div className="bg-white p-6 rounded-lg shadow">
//             <SectionTitle>Option Selection</SectionTitle>
//             <OptionSelection
//               tabs={[
//                 { label: "피드", content: <div>여기는 피드입니다.</div> },
//                 { label: "알림", content: <div>여기는 알림입니다.</div> },
//                 { label: "마이", content: <div>여기는 마이페이지입니다.</div> },
//               ]}
//             />
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }
