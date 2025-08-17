import SignupForm from "@/components/account/signup-form";
import BodyText from "@/components/atoms/body-text";
import Link from "next/link";

export default function Signup() {
  return (
    <>
      <SignupForm />
      <div className="flex flex-row gap-2 mt-5 justify-center">
        <BodyText className="text-sm custom-gray">계정이 있으신가요?</BodyText>
        <Link href="/login">
          <BodyText className="text-sm text-orange-500 hover:text-orange-400 font-medium">
            로그인 하러 가기
          </BodyText>
        </Link>
      </div>
    </>
  );
}
