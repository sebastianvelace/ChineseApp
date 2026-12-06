import type { Metadata } from "next";

// Study routes depend on the learner's local progress and onboarding.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function StudyLayout({ children }: LayoutProps<"/app">) {
  return children;
}
