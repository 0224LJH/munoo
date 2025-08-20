import "../style/global.css";
import NavBar from "@/components/organisms/navbar";
import AuthButton from "@/components/organisms/auth-button";
import Toast from "@/components/organisms/toast";
import Script from "next/script";
import { devLog, devError } from "@/utils/logger";
import { Metadata, Viewport } from "next";
import ModalRouteGuard from "./modal-route-guard";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "MUNOO",
  description:
    "공연 전문 SNS 무누입니다. 공연 정보를 검색하고 공연 채널을 구독하여 다른 관람객과 소통하고, 관람 내역을 아카이브 해보세요.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <NavBar />
        <Toast />
        <main>{children}</main>
        {modal}
        <Suspense>
          <ModalRouteGuard />
        </Suspense>
      </body>
    </html>
  );
}
