import { GoogleOAuthProvider } from "@react-oauth/google";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50">
      <GoogleOAuthProvider
        clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""}
      >
        <div className="w-full max-w-md sm:max-w-lg">
          {children}
        </div>
      </GoogleOAuthProvider>
    </div>
  );
}
