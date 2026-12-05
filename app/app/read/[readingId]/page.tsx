"use client";

import { CourseText } from "@/components/CourseText";

import { useParams } from "next/navigation";
import { LoadingRows } from "@/components/LoadingRows";
import { Reader } from "@/components/Reader";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { allReadings, getReading } from "@/lib/readings";

function ReadingPageContent() {
  const params = useParams<{ readingId: string }>();
  const { ready } = useProgress();
  const t = useT();
  if (!ready) return <LoadingRows />;
  const reading = getReading(params.readingId);
  if (!reading) return <p className="p-6 text-base">{t("reader.missing")}</p>;
  const list = allReadings();
  const next = list[list.findIndex((row) => row.id === reading.id) + 1];
  return <Reader key={reading.id} reading={reading} next={next} />;
}

export default function ReadingPage() {
  return <CourseText><ReadingPageContent /></CourseText>;
}
