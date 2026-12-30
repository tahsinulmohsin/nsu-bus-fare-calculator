"use client";

import { ArrowUpRight, Banknote, CircleUser } from "lucide-react";
import {
  REFUND,
  REFUND_TOTAL_DAYS,
  getRefundStatus,
  refundDeadlineLabel,
} from "../lib/semester";
import { useNow } from "../lib/useNow";
import { DateTile, NoticeBar, SectionHeading, Tag } from "./ui";

const MONTH =
  /(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})/;

/* Tile for a notice date such as "17 to 22 October 2026": the first day,
   then the month and year. */
function tileFor(date: string) {
  const day = date.match(/\d{1,2}/)?.[0] ?? "";
  const [, month = "", year = ""] = date.match(MONTH) ?? [];
  return { day, month: `${month.slice(0, 3)} ${year.slice(2)}` };
}

/* Fall 2026 fare refund, from the Department of Administration and
   Registrar's notice.

   While the claim form is open (through 5 January 2027, Bangladesh time),
   the right panel gives the steps, the NSU-email-only Google Form link,
   and both contacts (form access and payout follow-up). Once the deadline
   passes, it switches automatically to the closed state pointing late
   refunds to the Accounts Officer. */
export function RefundNotice({ renderedAt }: { renderedAt: number }) {
  const live = useNow(60_000);
  const now = live ?? renderedAt;
  const status = getRefundStatus(now);
  const deadlineTag = refundDeadlineLabel(status);
  const contacts = [REFUND.accessContact, REFUND.accountsContact];

  return (
    <section id="refund" aria-labelledby="refund-title" className="scroll-mt-4 bg-canvas py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="refund-title" title={`${REFUND.semester} fare refund`}>
          {status.open
            ? `NSU suspended the student bus on ${REFUND_TOTAL_DAYS} days in ${REFUND.semester}. Students who bought tickets for those dates can submit the refund form by ${REFUND.formDeadline}.`
            : `NSU suspended the student bus on ${REFUND_TOTAL_DAYS} days in ${REFUND.semester} and refunded students who had bought tickets for them. Claims were made through a form that has now closed.`}
        </SectionHeading>

        <div className="mt-10 grid gap-6 sm:mt-12 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="min-w-0 overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-line lg:col-span-7">
            <NoticeBar>Days the service did not run ({REFUND_TOTAL_DAYS} days)</NoticeBar>
            <ul className="divide-y divide-line-soft">
              {REFUND.suspendedDays.map((day) => (
                <li key={day.date} className="flex items-center gap-4 px-5 py-4 even:bg-sunken/60 sm:px-6">
                  <DateTile {...tileFor(day.date)} />
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-heading sm:text-lg">{day.date}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-body">
                      {day.reason}
                      {day.dates.length > 1 ? ` (${day.dates.length} days)` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 rounded-card bg-surface p-6 shadow-card ring-1 ring-line sm:p-8 lg:sticky lg:top-6 lg:col-span-5">
            {status.open ? (
              <>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h3 className="text-xl font-bold text-heading">How to claim your refund</h3>
                  <Tag tone="yellow">{deadlineTag}</Tag>
                </div>

                <ol className="mt-5 space-y-4">
                  {[
                    "Sign in with your NSU email account and open the refund form. Personal accounts cannot access it, and only students who bought tickets for these dates can submit.",
                    "Fill in the required information, including your bank account details.",
                    `Submit by ${REFUND.formDeadline}. Refunds will be processed and completed by ${REFUND.payoutBy}, subject to verification.`,
                  ].map((step, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-on-primary tabular-nums">
                        {index + 1}
                      </span>
                      <p className="pt-0.5 text-sm leading-relaxed text-ink-body">{step}</p>
                    </li>
                  ))}
                </ol>

                <a
                  href={REFUND.formUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable mt-6 flex min-h-14 items-center justify-center gap-2 bg-notice px-5 text-base font-semibold text-on-notice hover:bg-notice-hover"
                >
                  Open the refund form
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>

                <p className="mt-5 flex items-start gap-2 border-t border-line-soft pt-5 text-sm leading-relaxed text-ink-body">
                  <Banknote className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  Refunds go to a bank account only, even if you paid for your
                  ticket with bKash. They are never sent to bKash or any other
                  mobile financial service.
                </p>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h3 className="text-xl font-bold text-heading">Still waiting for your refund?</h3>
                  <Tag tone="muted">{deadlineTag}</Tag>
                </div>
                <p className="mt-3 leading-relaxed text-ink-body">
                  The claim form closed on {REFUND.formDeadline}, and refunds
                  were due by {REFUND.payoutBy}. If you submitted the form and
                  the money has not reached your bank account, contact the
                  Accounts Officer.
                </p>

                <div className="mt-6 flex items-center gap-4 border-y border-line-soft py-5">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                    <CircleUser className="size-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-heading">{REFUND.accountsContact.person}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-body">
                      {REFUND.accountsContact.role}
                    </p>
                  </div>
                </div>

                <p className="mt-6 flex items-start gap-2 text-sm leading-relaxed text-ink-body">
                  <Banknote className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  Refunds go to a bank account only, even if you paid for your
                  ticket with bKash. They are never sent to bKash or any other
                  mobile financial service.
                </p>
              </>
            )}
          </div>
        </div>

        {status.open && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:mt-8 lg:gap-8">
            {contacts.map((contact) => (
              <div
                key={contact.person}
                className="flex items-start gap-4 rounded-card bg-surface p-6 shadow-card ring-1 ring-line"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                  <CircleUser className="size-6" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink-body">{contact.issue}</p>
                  <p className="mt-1 font-bold text-heading">{contact.person}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-body">{contact.role}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mx-auto mt-8 max-w-[65ch] text-center text-sm leading-relaxed text-ink-body">
          Details are quoted from the Department of Administration and Office
          of the Registrar notice on the {REFUND.semester} bus fare refund.
        </p>
      </div>
    </section>
  );
}
