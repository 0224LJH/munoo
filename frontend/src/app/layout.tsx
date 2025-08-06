"use client";

import "../style/global.css";
import NavBar from "@/components/organisms/navbar";
import AuthButton from "@/components/organisms/auth-button";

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
        <AuthButton />
        <main className="pt-25">{children}</main>
        {modal}
      </body>
    </html>
  );
}
