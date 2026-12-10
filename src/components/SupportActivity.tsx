import { BookOpen, MessageCircle, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Feedback } from "@/components/Feedback";
import { buttonClass } from "@/components/ui/button";
import { fillCharacterNames } from "@/content";
import type { Activity } from "@/content/schema";
import {
  checkHighlight,
  displayOrder,
  isSequenceCorrect,
} from "@/game/activities";
import { t } from "@/lib/text";
import { cn } from "@/lib/utils";

/**
 * Aktivitas pendukung (Bagian 7). Hanya state komponen: tidak dinilai, tidak menambah poin,
 * dan tidak disimpan. Semua interaksi memakai tombol atau radio, tanpa seret-lepas.
 */
export function SupportActivity({
  activities,
  description,
}: {
  activities: Activity[];
  description: string | undefined;
}) {
  if (activities.length === 0 && !description) return null;
  return (
    <section
      aria-labelledby="aktivitas"
      className="space-y-3 rounded-2xl border-2 border-dashed border-sky-deep p-4"
    >
      <h3 id="aktivitas" className="font-extrabold">
        {t("activity.title")}
      </h3>
      <p className="text-sm text-ink-soft">{t("activity.note")}</p>
      {activities.map((activity, i) => (
        <div key={i} className={cn(i > 0 && "border-t-2 border-sky pt-4")}>
          {activity.type === "choice" && (
            <ChoiceActivity
              activity={activity}
              name={`aktivitas-pilihan-${i}`}
            />
          )}
          {activity.type === "sequence" && (
            <SequenceActivity activity={activity} />
          )}
          {activity.type === "highlight" && (
            <HighlightActivity activity={activity} />
          )}
          {activity.type === "journal" && (
            <JournalActivity activity={activity} />
          )}
        </div>
      ))}
      {activities.length === 0 && description && <p>{description}</p>}
    </section>
  );
}

function Dialogue({ lines }: { lines: NonNullable<Of<"choice">["dialogue"]> }) {
  return (
    <ul className="mb-3 space-y-2">
      {lines.map((line, i) => {
        const isP = line.speaker === "namaP";
        return (
          <li key={i} className={isP ? "mr-6" : "ml-6"}>
            <p
              className={
                isP
                  ? "rounded-2xl rounded-tl-sm bg-blush p-3"
                  : "rounded-2xl rounded-tr-sm bg-sky p-3"
              }
            >
              <span className="flex items-center gap-1 text-sm font-extrabold">
                <MessageCircle aria-hidden className="size-4" />
                {fillCharacterNames(`{${line.speaker}}`)}
              </span>
              {fillCharacterNames(line.text)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

/** Kartu jurnal: dibuka satu per satu untuk direnungkan; tidak ada isian, jadi tidak ada yang disimpan. */
function JournalActivity({ activity }: { activity: Of<"journal"> }) {
  const [open, setOpen] = useState<string[]>([]);
  return (
    <div className="space-y-3">
      <p>{activity.prompt}</p>
      <ul className="space-y-2">
        {activity.cards.map((c) => {
          const isOpen = open.includes(c.id);
          return (
            <li
              key={c.id}
              className="rounded-2xl border-2 border-sky-deep bg-paper ledge-sky p-3"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                className={cn(buttonClass("quiet"), "w-full justify-start")}
                onClick={() =>
                  setOpen((o) =>
                    isOpen ? o.filter((x) => x !== c.id) : [...o, c.id],
                  )
                }
              >
                <BookOpen aria-hidden className="size-4" />
                {c.title}
              </button>
              {isOpen && (
                <p className="mt-2 px-3">{fillCharacterNames(c.question)}</p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-ink-soft" aria-live="polite">
        {t("activity.journalOpened", {
          jumlah: open.length,
          total: activity.cards.length,
        })}
      </p>
    </div>
  );
}

type Of<T extends Activity["type"]> = Extract<Activity, { type: T }>;

const optionClass = (selected: boolean) =>
  cn(
    "flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-berry",
    selected ? "border-ink bg-blush font-bold" : "border-sky-deep bg-paper",
  );

function ChoiceActivity({
  activity,
  name,
}: {
  activity: Of<"choice">;
  name: string;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = activity.options.find((o) => o.id === picked);
  return (
    <div>
      {activity.dialogue && <Dialogue lines={activity.dialogue} />}
      <fieldset className="min-w-0 space-y-2">
        <legend className="mb-2">{fillCharacterNames(activity.prompt)}</legend>
        {activity.note && (
          <p className="text-sm text-ink-soft">{activity.note}</p>
        )}
        {activity.options.map((o) => (
          <label key={o.id} className={optionClass(picked === o.id)}>
            <input
              type="radio"
              name={name}
              checked={picked === o.id}
              onChange={() => setPicked(o.id)}
              className="size-4 shrink-0 accent-berry"
            />
            {fillCharacterNames(o.text)}
          </label>
        ))}
        {chosen &&
          (activity.key ? (
            <Feedback
              correct={chosen.id === activity.key}
              text={fillCharacterNames(chosen.feedback)}
            />
          ) : (
            <p
              role="status"
              className="rounded-2xl border-2 border-sky-deep bg-sky p-4"
            >
              <span className="block font-extrabold">
                {t("activity.discuss")}
              </span>
              {fillCharacterNames(chosen.feedback)}
            </p>
          ))}
      </fieldset>
    </div>
  );
}

function SequenceActivity({ activity }: { activity: Of<"sequence"> }) {
  const [order, setOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const shown = displayOrder(activity.steps);
  const remaining = shown.filter((s) => !order.includes(s.id));
  const text = (id: string) => activity.steps.find((s) => s.id === id)!.text;
  const correct = isSequenceCorrect(
    activity.steps.map((s) => s.id),
    order,
  );
  return (
    <div className="space-y-3">
      <p>{activity.prompt}</p>
      <div>
        <p className="text-sm font-bold">{t("activity.yourOrder")}</p>
        {order.length === 0 ? (
          <p className="text-ink-soft">{t("activity.empty")}</p>
        ) : (
          <ol className="list-decimal space-y-1 pl-6" aria-live="polite">
            {order.map((id) => (
              <li key={id}>{text(id)}</li>
            ))}
          </ol>
        )}
      </div>
      {remaining.length > 0 && (
        <div>
          <p className="text-sm font-bold">{t("activity.available")}</p>
          <ul className="mt-1 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {remaining.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  className={buttonClass("secondary")}
                  aria-label={t("activity.add", { langkah: s.text })}
                  onClick={() => {
                    setOrder((o) => [...o, s.id]);
                    setChecked(false);
                  }}
                >
                  {s.text}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          className={buttonClass("primary")}
          disabled={order.length !== activity.steps.length}
          onClick={() => setChecked(true)}
        >
          {t("activity.check")}
        </button>
        <button
          type="button"
          className={buttonClass("quiet")}
          onClick={() => {
            setOrder([]);
            setChecked(false);
          }}
        >
          <RotateCcw aria-hidden className="size-4" />
          {t("activity.reset")}
        </button>
      </div>
      {checked && (
        <Feedback
          correct={correct}
          text={correct ? activity.correctFeedback : activity.retryFeedback}
        />
      )}
    </div>
  );
}

function HighlightActivity({ activity }: { activity: Of<"highlight"> }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const result = checkHighlight(activity.keys, selected);
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="mb-2">{activity.prompt}</legend>
      {activity.items.map((item) => {
        const on = selected.includes(item.id);
        return (
          <div key={item.id} className="space-y-1">
            <label className={optionClass(on)}>
              <input
                type="checkbox"
                checked={on}
                onChange={() => {
                  setSelected((s) =>
                    on ? s.filter((x) => x !== item.id) : [...s, item.id],
                  );
                  setChecked(false);
                }}
                className="size-4 shrink-0 accent-berry"
              />
              {item.text}
            </label>
            {checked && on && <p className="pl-4 text-sm">{item.feedback}</p>}
          </div>
        );
      })}
      <button
        type="button"
        className={buttonClass("primary")}
        disabled={selected.length === 0}
        onClick={() => setChecked(true)}
      >
        {t("activity.check")}
      </button>
      {checked && (
        <Feedback
          correct={result.correct}
          text={
            result.correct ? activity.correctFeedback : activity.retryFeedback
          }
        />
      )}
    </fieldset>
  );
}
