import { Suspense } from "react";
import SignupForm from "./signup-form";

export default function RecordedCourseSignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
