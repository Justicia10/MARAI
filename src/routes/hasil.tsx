import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import { Award, BookOpen, CheckCircle2, Download, Lightbulb, Users } from 'lucide-react'
import { useState } from 'react'
import { TextExport } from '@/components/TextExport'
import { buttonClass } from '@/components/ui/button'
import { PageHeading } from '@/components/ui/PageHeading'
import { evaluationItemsFor } from '@/content'
import type { EvaluationItem } from '@/content/schema'
import { STATION_NUMBERS } from '@/game/constants'
import { compareEvaluations, isCaseCorrect, scoreEvaluation, type EvaluationRun } from '@/game/evaluation'
import { buildParticipantReport, encodeReport } from '@/game/facilitator'
import { earnBadge, earnedTickets, isCekAkhirDone, type JourneyState } from '@/game/journey'
import { DOMAINS, domainLabelKey } from '@/lib/domains'
import { LEARNING_SUMMARY_FILENAME, buildLearningSummary, journeyReread, relatedObstacles } from '@/lib/learningSummary'
import { findObstacle } from '@/lib/stations'
import { t, type UiKey } from '@/lib/text'
import { cn } from '@/lib/utils'
import { useJourney } from '@/state/journey'

export const Route = createFileRoute('/hasil')({ component: Hasil })

/**
 * Hasil di Stasiun Harapan (aturan 9; Bagian 10 dan 11B–C): perbandingan Cek Awal–Cek Akhir
 * per ranah dalam jumlah kasus (bukan persentase), rintangan yang layak dibaca ulang,
 * pembahasan kedua set, refleksi tanpa nilai, lalu lencana.
 */
function Hasil() {
  const { journey, save } = useJourney()
  if (!journey) return <Navigate to="/" />
  if (!isCekAkhirDone(journey) || !journey.cekAkhir) return <Navigate to={journey.position === 'harapan' ? '/harapan' : '/peta'} />
  // Pembahasan Cek Awal baru dibuka setelah perjalanan selesai (aturan 9).
  if (earnedTickets(journey).length < STATION_NUMBERS.length) return <Navigate to="/peta" />

  const awalItems = evaluationItemsFor(journey.cekAwal)
  const akhirItems = evaluationItemsFor(journey.cekAkhir)
  const awal = scoreEvaluation(journey.cekAwal, awalItems)
  const akhir = scoreEvaluation(journey.cekAkhir, akhirItems)
  const rows = compareEvaluations(DOMAINS, awal, akhir)
  const report = buildParticipantReport(journey.cekAwal.set, awal, akhir, journeyReread(journey))
  const facilitatorCode = report ? encodeReport(report) : null
  const reread = journeyReread(journey)

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <PageHeading>{t('results.title')}</PageHeading>
        <p className="text-lg font-extrabold">
          {t('results.total', { awal: awal.correct, totalAwal: awal.total, akhir: akhir.correct, totalAkhir: akhir.total })}
        </p>
        {awal.total !== akhir.total && <p className="text-sm text-ink-soft">{t('results.shortCekAwal', { totalAwal: awal.total })}</p>}
        <p className="rounded-2xl bg-sky p-4">{t('results.note')}</p>
      </div>

      <section aria-labelledby="per-ranah" className="space-y-3">
        <h2 id="per-ranah" className="text-xl font-extrabold">
          {t('results.byDomain')}
        </h2>
        <ul className="space-y-3">
          {rows.map((row) => {
            const related = relatedObstacles(akhirItems, row.domain)
            return (
              <li key={row.domain} className="rounded-2xl border-2 border-sky-deep bg-paper ledge-sky p-4">
                <h3 className="font-extrabold">{t(domainLabelKey(row.domain))}</h3>
                <p>
                  {t('results.domainRow', {
                    awal: row.awal.correct,
                    totalAwal: row.awal.total,
                    akhir: row.akhir.correct,
                    totalAkhir: row.akhir.total,
                  })}
                </p>
                <p className={cn('mt-1 flex items-center gap-2 font-bold', row.allCorrect ? 'text-ok' : 'text-notyet')}>
                  {row.allCorrect ? <CheckCircle2 aria-hidden className="size-5" /> : <Lightbulb aria-hidden className="size-5" />}
                  {row.allCorrect ? t('results.allCorrect') : t('results.learnAgain')}
                </p>
                {!row.allCorrect && related.length > 0 && <ObstacleLinks label={t('results.related')} ids={related} />}
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="dibaca-ulang" className="space-y-2 rounded-2xl bg-blush p-4">
        <h2 id="dibaca-ulang" className="text-xl font-extrabold">
          {t('results.journeyReread')}
        </h2>
        {reread.length === 0 ? <p>{t('results.journeyAllClear')}</p> : <ObstacleLinks ids={reread} />}
      </section>

      <section aria-labelledby="pembahasan" className="space-y-3">
        <h2 id="pembahasan" className="text-xl font-extrabold">
          {t('results.discussion')}
        </h2>
        <Discussion title={t('results.discussionAwal')} run={journey.cekAwal} items={awalItems} />
        <Discussion title={t('results.discussionAkhir')} run={journey.cekAkhir} items={akhirItems} />
      </section>

      <DownloadSummary journey={journey} />

      <FacilitatorCode code={facilitatorCode} />

      <Reflection />

      <section aria-labelledby="lencana" className="space-y-3 rounded-3xl bg-butter p-6">
        <h2 id="lencana" className="flex items-center gap-2 text-xl font-extrabold">
          <Award aria-hidden className="size-6" />
          {t('badge.title')}
        </h2>
        {journey.badgeEarned ? (
          <p role="status">{t('badge.body')}</p>
        ) : (
          <button type="button" className={buttonClass('primary')} onClick={() => save(earnBadge(journey))}>
            {t('results.reviewed')}
          </button>
        )}
      </section>

      <Link to="/peta" className={buttonClass('secondary')}>
        {t('station.toMap')}
      </Link>
    </div>
  )
}

/** Ringkasan belajar sebagai file teks, dibuat di perangkat (Bagian 12). */
function DownloadSummary({ journey }: { journey: JourneyState }) {
  return (
    <section aria-labelledby="unduh" className="space-y-3 rounded-2xl bg-sky p-4">
      <h2 id="unduh" className="flex items-center gap-2 text-xl font-extrabold">
        <Download aria-hidden className="size-5" />
        {t('download.title')}
      </h2>
      <p>{t('download.body')}</p>
      <TextExport
        filename={LEARNING_SUMMARY_FILENAME}
        build={() => buildLearningSummary(journey)}
        downloadLabel={t('download.button')}
        copyLabel={t('download.copy')}
      />
    </section>
  )
}

/**
 * Kode untuk fasilitator (Bagian 12 dan 14B): hanya dibuat bila pemain memintanya, tidak disimpan,
 * dan hanya memuat jumlah kasus tepat per ranah serta rintangan yang layak dibaca ulang.
 */
function FacilitatorCode({ code }: { code: string | null }) {
  const [shown, setShown] = useState(false)
  if (!code) return null
  return (
    <section aria-labelledby="kode-fasilitator" className="space-y-3 rounded-2xl border-2 border-dashed border-sky-deep p-4">
      <h2 id="kode-fasilitator" className="flex items-center gap-2 text-xl font-extrabold">
        <Users aria-hidden className="size-5" />
        {t('facilitator.codeTitle')}
      </h2>
      <p>{t('facilitator.codeBody')}</p>
      <p className="text-sm text-ink-soft">{t('facilitator.codeContents')}</p>
      {shown ? (
        <div className="space-y-2">
          <p className="rounded-xl bg-butter p-3 font-mono text-lg font-bold break-all" aria-label={t('facilitator.codeLabel')}>
            {code}
          </p>
          <TextExport
            filename="kode-marai.txt"
            build={() => code}
            downloadLabel={t('facilitator.codeDownload')}
            copyLabel={t('facilitator.codeCopy')}
          />
        </div>
      ) : (
        <button type="button" className={buttonClass('secondary')} onClick={() => setShown(true)}>
          {t('facilitator.codeShow')}
        </button>
      )}
    </section>
  )
}

function ObstacleLinks({ ids, label }: { ids: readonly string[]; label?: string }) {
  return (
    <div className="mt-2">
      {label && <p className="text-sm font-bold">{label}</p>}
      <ul className="space-y-1">
        {ids.map((id) => (
          <li key={id}>
            <Link to="/rintangan/$id" params={{ id }} className={buttonClass('quiet', 'justify-start px-0 text-left')}>
              <BookOpen aria-hidden className="size-4 shrink-0" />
              {t('summary.rereadLink', { rintangan: `${id}, ${findObstacle(id)?.obstacle.title ?? ''}` })}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Pembahasan satu set: jawaban pemain, jawaban tepat, dan umpan baliknya. */
function Discussion({ title, run, items }: { title: string; run: EvaluationRun; items: readonly EvaluationItem[] }) {
  return (
    <details className="rounded-2xl border-2 border-sky-deep bg-paper ledge-sky p-4">
      <summary className="min-h-11 cursor-pointer py-2 text-lg font-extrabold">{title}</summary>
      <ol className="mt-3 space-y-4">
        {run.itemIds.map((id) => {
          const item = items.find((i) => i.id === id)
          const answer = run.answers[id]
          if (!item || !answer) return null
          const ok = isCaseCorrect(item, answer)
          const chosenAction = item.options.find((o) => o.id === answer.action)
          const chosenReason = item.reasons.find((r) => r.id === answer.reason)
          const keyAction = item.options.find((o) => o.id === item.answerKey)!
          const keyReason = item.reasons.find((r) => r.id === item.reasonKey)!
          return (
            <li key={id} className="space-y-2 rounded-2xl bg-paper p-3">
              <p className="font-bold">{item.case}</p>
              <p className={cn('flex items-center gap-2 font-extrabold', ok ? 'text-ok' : 'text-notyet')}>
                {ok ? <CheckCircle2 aria-hidden className="size-5" /> : <Lightbulb aria-hidden className="size-5" />}
                {ok ? t('results.caseCorrect') : t('results.caseNotYet')}
              </p>
              <AnswerPair label={t('results.yourAnswer')} action={chosenAction} reason={chosenReason} />
              {!ok && <AnswerPair label={t('results.keyAnswer')} action={keyAction} reason={keyReason} />}
              <p>{item.explanation}</p>
            </li>
          )
        })}
      </ol>
    </details>
  )
}

function AnswerPair({
  label,
  action,
  reason,
}: {
  label: string
  action: { id: string; text: string; feedback: string } | undefined
  reason: { id: string; text: string; feedback: string } | undefined
}) {
  return (
    <div className="rounded-xl bg-sky p-3">
      <p className="text-sm font-bold">{label}</p>
      {action && (
        <p>
          <span className="font-bold">{t('results.actionLabel')}: </span>
          {action.id}. {action.text} <span className="text-ink-soft">{action.feedback}</span>
        </p>
      )}
      {reason && (
        <p>
          <span className="font-bold">{t('results.reasonLabel')}: </span>
          ({reason.id}) {reason.text} <span className="text-ink-soft">{reason.feedback}</span>
        </p>
      )}
    </div>
  )
}

const REFLECTION_QUESTIONS: readonly UiKey[] = [
  'reflection.q1',
  'reflection.q2',
  'reflection.q3',
  'reflection.q4',
  'reflection.q5',
  'reflection.q6',
]
const REFLECTION_CHOICES: readonly UiKey[] = ['reflection.thought', 'reflection.learn', 'reflection.skip']
const NEXT_STEPS: readonly UiKey[] = ['reflection.stepReread', 'reflection.stepTalk', 'reflection.stepBudget', 'reflection.stepConsult']

/**
 * Refleksi pribadi tanpa nilai (Bagian 11B). Pilihan hanya hidup di memori komponen:
 * tidak disimpan ke localStorage dan tidak dikirim ke mana pun (CLAUDE.md › Privasi).
 */
function Reflection() {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [step, setStep] = useState<string | null>(null)
  return (
    <section aria-labelledby="refleksi" className="space-y-4">
      <h2 id="refleksi" className="text-xl font-extrabold">
        {t('reflection.title')}
      </h2>
      <p className="text-ink-soft">{t('reflection.intro')}</p>
      {REFLECTION_QUESTIONS.map((q) => (
        <fieldset key={q} className="min-w-0 space-y-2">
          <legend className="mb-2 font-bold">{t(q)}</legend>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {REFLECTION_CHOICES.map((c) => (
              <label
                key={c}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-berry',
                  answers[q] === c ? 'border-ink bg-blush font-bold' : 'border-sky-deep bg-paper',
                )}
              >
                <input
                  type="radio"
                  name={q}
                  value={c}
                  checked={answers[q] === c}
                  onChange={() => setAnswers((a) => ({ ...a, [q]: c }))}
                  className="size-4 accent-berry"
                />
                {t(c)}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <fieldset className="min-w-0 space-y-2">
        <legend className="mb-2 font-bold">{t('reflection.nextStep')}</legend>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {NEXT_STEPS.map((s) => (
            <label
              key={s}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-berry',
                step === s ? 'border-ink bg-blush font-bold' : 'border-sky-deep bg-paper',
              )}
            >
              <input type="radio" name="langkah" value={s} checked={step === s} onChange={() => setStep(s)} className="size-4 accent-berry" />
              {t(s)}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  )
}
