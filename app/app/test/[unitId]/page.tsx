"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { Player } from "@/components/Player";
import { assembleUnitTest, unitTargets } from "@/lib/assemble";
import { completionXp } from "@/lib/xp";
import { allUnits, getLearnable, getUnit } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { unitState } from "@/lib/unlock";
import { assignIfOffline } from "@/lib/warm-shell";

/** Test out of a unit: pass 80% and the whole unit counts as done. */
export default function UnitTestPage() {
  const params = useParams<{ unitId: string }>();
  const router = useRouter();
  const t = useT();
  const { ready, passed, passUnits, locale, state, today } = useProgress();
  const unit = getUnit(params.unitId);
  // Decide once, so passing the test does not flip this screen to "already done".
  const [doneAtStart] = useState(() => (unit ? unitState(unit, passed) === "done" : false));
  function go(href: string) {
    if (!assignIfOffline(href)) router.push(href);
  }
  if (!ready) return <LoadingRows />;
  if (!unit) return <p className="p-6 text-base">{t("missing.unit")}</p>;
  if (doneAtStart) {
    return (
      <main className="px-6 py-16">
        <p className="text-lg">{t("test.done")}</p>
        <button type="button" className="btn-primary mt-8" onClick={() => go(`/app/unit/${unit.id}`)}>
          {t("lesson.unit")}
        </button>
      </main>
    );
  }
  const next = allUnits().find((row) => row.requiresUnitId === unit.id);
  return (
    <Player
      key={unit.id}
      title={`${t("test.title")} · ${unit.title[locale]}`}
      items={assembleUnitTest(unit)}
      learned={unitTargets(unit).filter((id) => !!getLearnable(id))}
      minutes={4}
      variant="test"
      xpFor={(result) => completionXp(state.xpEvents, "test", `unit-test:${unit.id}`, today, result)}
      onPass={(result) => passUnits([unit], `unit-test:${unit.id}`, result.ratings, result.ratio)}
      onExit={() => go(`/app/unit/${unit.id}`)}
      onNext={next ? () => go(`/app/unit/${next.id}`) : undefined}
      nextLabel={t("lesson.nextUnit")}
      accent="var(--color-secondary)"
    />
  );
}
