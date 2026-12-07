"use client";

import React, { useState } from "react";
import { EXPERIMENT_CONFIG } from "@/config/experiment";
import { BeliefIncentiveArm } from "@/types/experiment";

interface InstructionWalkthroughProps {
  beliefIncentiveArm: BeliefIncentiveArm;
  onComplete: (quizAttempts: number) => Promise<void>;
}

const QUIZ_QUESTIONS = [
  {
    id: "q1",
    question:
      "1. Suppose Card B is actually the hidden winning card in a round. What will the arriving signals look like?",
    options: [
      "Every signal will definitely say Card B.",
      "Each signal independently has a 70% chance of saying Card B and a 30% chance of saying Card A, so some Card A signals can still appear by chance.",
      "Half of the signals will always say Card A and half will always say Card B.",
    ],
    correctIndex: 1,
  },
  {
    id: "q2",
    question:
      "2. Suppose a round starts with Prior Probability Card A 20% / Card B 80%, and the very first signal says Card A. How should you combine both pieces of information?",
    options: [
      "Ignore the Prior Probability completely and conclude Card A is now almost certain to win.",
      "Ignore the Card A signal completely because the Prior Probability already favoured Card B.",
      "Weigh both together: the Card A signal shifts the odds somewhat toward Card A, while the 80% prior still favours Card B overall.",
    ],
    correctIndex: 2,
  },
  {
    id: "q3",
    question:
      "3. How does observing each additional signal affect your Card Choice payoff if that round is selected?",
    options: [
      "Each signal observed deducts a fixed small fee (£0.04 in Low Stake, £0.12 in High Stake) from the round's £2.40 budget, whether your final card choice is right or wrong.",
      "Signals are completely free as long as you answer within 30 seconds.",
      "Each signal increases the stake size.",
    ],
    correctIndex: 0,
  },
  {
    id: "q4",
    question: "4. How do you finalize your card decision in a round?",
    options: [
      "Moving the probability slider all the way to 100% Card A or 100% Card B automatically submits your choice.",
      "You use the mouse slider to report your probability, and click 'Stop & Choose Card A' or 'Stop & Choose Card B' when ready.",
      "The round automatically ends after 4 signals.",
    ],
    correctIndex: 1,
  },
  {
    id: "q5_inc",
    question:
      "5. For your belief-slider reports, which strategy gives you the highest chance of winning the Belief Bonus?",
    options: [
      "Always leave the slider at 50% regardless of the signals.",
      "Always push the slider to 100% Card A or 100% Card B immediately.",
      "Move the slider with your mouse to reflect your true best estimate of the probability of each card winning.",
    ],
    correctIndex: 2,
  },
  {
    id: "q5_noinc",
    question:
      "5. In your assigned condition, how is your Belief Completion Bonus determined?",
    options: [
      "It is a flat completion bonus regardless of your slider positions, while we ask you to keep the slider updated with your current probability judgment.",
      "It depends on ranking above 50% of other participants.",
      "It is deducted if you move the slider more than once.",
    ],
    correctIndex: 0,
  },
];

export default function InstructionWalkthrough({
  beliefIncentiveArm,
  onComplete,
}: InstructionWalkthroughProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [showFormula, setShowFormula] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [attempts, setAttempts] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const cur = EXPERIMENT_CONFIG.currencySymbol;
  const activeQuestions = [
    QUIZ_QUESTIONS[0],
    QUIZ_QUESTIONS[1],
    QUIZ_QUESTIONS[2],
    QUIZ_QUESTIONS[3],
    beliefIncentiveArm === "incentivized" ? QUIZ_QUESTIONS[4] : QUIZ_QUESTIONS[5],
  ];

  const handleQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    for (const q of activeQuestions) {
      if (answers[q.id] === undefined) {
        setErrorMsg("Please answer all 5 comprehension questions before continuing.");
        return;
      }
      if (answers[q.id] !== q.correctIndex) {
        setErrorMsg(
          `One or more answers are incorrect (Attempt ${nextAttempts}). Please review the rules carefully and try again.`
        );
        return;
      }
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onComplete(nextAttempts);
    } finally {
      setSubmitting(false);
    }
  };

  const stepTitle =
    step === 1
      ? "Screen Layout & Hidden Winning Card"
      : step === 2
      ? "Signal Speeds, Mouse Slider & Submitting"
      : step === 3
      ? "Payoffs & Worked Examples"
      : "Comprehension Quiz";

  return (
    <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Instructions &amp; Comprehension Check
          </p>
          <h2 className="text-xl font-bold text-slate-900">
            Step {step} of 4: {stepTitle}
          </h2>
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3, 4].map((s) => (
            <span
              key={s}
              className={`h-2.5 w-8 rounded-full ${
                s <= step ? "bg-slate-900" : "bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: Screen Layout & Hidden Card */}
      {step === 1 && (
        <div className="space-y-5 text-sm leading-relaxed text-slate-700">
          <p>
            You will complete{" "}
            <strong>{EXPERIMENT_CONFIG.practiceTrialsCount} practice rounds</strong>{" "}
            followed by{" "}
            <strong>
              {EXPERIMENT_CONFIG.conditionMatchedReps * 12} main rounds
            </strong>{" "}
            (about 12–15 minutes total). Below is an example of the actual screen
            you will see during an automatic round:
          </p>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/guide/screen-auto.png"
              alt="Example of automatic round interface"
              className="w-full h-auto block"
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <h3 className="font-bold text-slate-900">
                1. How Winning Cards &amp; Signals Are Generated
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                At the start of each round, the computer secretly chooses{" "}
                <strong>Card A</strong> or <strong>Card B</strong> as the true
                winner using the <strong>Prior Probability</strong> (either{" "}
                <strong>50% / 50%</strong> or <strong>80% / 20%</strong>). Each
                subsequent signal is drawn independently and matches the true
                winning card <strong>70% of the time</strong> (meaning about 30%
                of signals point to the other card purely by chance).
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <h3 className="font-bold text-slate-900">
                2. Combining Prior Probability &amp; Signals
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Both pieces of information matter. Start from the{" "}
                <strong>Prior Probability</strong> (for instance, an 80% prior
                gives Card B a strong initial head start), then update as{" "}
                <strong>Card A</strong> and <strong>Card B</strong> signals
                arrive. Repeated signals for one card shift the odds in its
                favour, while a single opposite signal only pulls the odds
                partially back.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Next: Signal Speeds &amp; Slider →
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Signal Speeds, Mouse Slider & Feedback */}
      {step === 2 && (
        <div className="space-y-5 text-sm leading-relaxed text-slate-700">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <h3 className="font-bold text-slate-900">
              1. Three Signal Arrival Modes
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              Each round specifies its signal speed in the top bar:
            </p>
            <ul className="list-disc pl-5 text-xs space-y-1 text-slate-700">
              <li>
                <strong>Fast Auto (1.0s)</strong>: a new signal arrives
                automatically every 1.0 second.
              </li>
              <li>
                <strong>Slow Auto (4.0s)</strong>: a new signal arrives
                automatically every 4.0 seconds.
              </li>
              <li>
                <strong>Self-Paced</strong>: signals arrive only when you click
                the <strong>Draw Next Signal</strong> button (shown below).
              </li>
            </ul>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">
                Self-Paced Mode &amp; Slider Leaning Left (Card A)
              </p>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/guide/screen-selfpaced.png"
                  alt="Self-paced round screenshot"
                  className="w-full h-auto block"
                />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">
                Outcome Screen After Submitting a Card
              </p>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/guide/screen-feedback.png"
                  alt="Round feedback screenshot"
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-1.5 text-blue-950">
            <h3 className="font-bold text-sm">
              2. Mouse Probability Slider &amp; Independent Choice Buttons
            </h3>
            <p className="text-xs leading-relaxed">
              At the start of each round, the slider begins at the prior
              probability. Drag or click with your mouse (left = blue{" "}
              <strong>Card A</strong>, right = red <strong>Card B</strong>) to
              report how likely each card is to be the winner. Moving the slider
              to 100% does <em>not</em> end the round—you always finish by
              clicking <strong>Stop &amp; Choose Card A</strong> or{" "}
              <strong>Stop &amp; Choose Card B</strong>. (If your slider favours
              one card but you click the opposite button, a quick confirmation
              check will pause signals so you can avoid accidental misclicks.)
            </p>
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Next: Payoffs &amp; Examples →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Payoffs & Worked Examples */}
      {step === 3 && (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-2">
            <h3 className="font-semibold text-slate-900">
              1. Fixed Base Pay + Two Separate Random Bonuses
            </h3>
            <p className="text-xs leading-relaxed">
              Completing the study earns{" "}
              <strong>
                {cur}
                {EXPERIMENT_CONFIG.basePay.toFixed(2)}
              </strong>{" "}
              base pay. At the end, the computer randomly selects{" "}
              <strong>one main round</strong> for your{" "}
              <strong>Card Choice Bonus</strong>, and determines your{" "}
              <strong>Belief Bonus</strong> separately so the two cannot
              interfere.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-2.5">
            <h3 className="font-semibold text-slate-900">
              2. Card Choice Bonus (Stakes &amp; Signal Fees)
            </h3>
            <p className="text-xs leading-relaxed">
              Every round starts with a{" "}
              <strong>
                {cur}
                {EXPERIMENT_CONFIG.choiceTrialBudget.toFixed(2)}
              </strong>{" "}
              round budget and has either:
            </p>
            <div className="grid gap-3 md:grid-cols-2 text-xs">
              <div className="rounded-lg bg-white p-3 border border-slate-200">
                <p className="font-bold text-sky-900">
                  Low Stake: {cur}
                  {EXPERIMENT_CONFIG.stakes.low.amount.toFixed(2)} Prize (
                  {cur}
                  {EXPERIMENT_CONFIG.stakes.low.costPerSignal.toFixed(2)}/signal)
                </p>
                <p className="mt-1 text-slate-600">
                  Example (5 signals seen, total fee {cur}0.20):
                  <br />• If right:{" "}
                  <strong>
                    {cur}2.40 + {cur}2.00 − {cur}0.20 = {cur}4.20
                  </strong>
                  <br />• If wrong:{" "}
                  <strong>
                    {cur}2.40 + {cur}0.00 − {cur}0.20 = {cur}2.20
                  </strong>
                </p>
              </div>
              <div className="rounded-lg bg-white p-3 border border-slate-200">
                <p className="font-bold text-purple-900">
                  High Stake: {cur}
                  {EXPERIMENT_CONFIG.stakes.high.amount.toFixed(2)} Prize (
                  {cur}
                  {EXPERIMENT_CONFIG.stakes.high.costPerSignal.toFixed(2)}/signal)
                </p>
                <p className="mt-1 text-slate-600">
                  Example (4 signals seen, total fee {cur}0.48):
                  <br />• If right:{" "}
                  <strong>
                    {cur}2.40 + {cur}6.00 − {cur}0.48 = {cur}7.92
                  </strong>
                  <br />• If wrong:{" "}
                  <strong>
                    {cur}2.40 + {cur}0.00 − {cur}0.48 = {cur}1.92
                  </strong>
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 p-4 border border-amber-200 space-y-2 text-amber-950">
            <h3 className="font-semibold">3. Your Belief Bonus Condition</h3>
            {beliefIncentiveArm === "incentivized" ? (
              <>
                <p className="text-xs leading-relaxed">
                  For your Belief Bonus, the computer selects a{" "}
                  <strong>different random main round</strong> and a{" "}
                  <strong>random moment</strong> during that round, and
                  compares your slider report at that moment to the{" "}
                  <em>true winning card</em> (independent of which card button
                  you clicked). Your chance of winning an extra{" "}
                  <strong>
                    {cur}
                    {EXPERIMENT_CONFIG.beliefBonusAmount.toFixed(2)}
                  </strong>{" "}
                  is strictly highest when your slider reports your{" "}
                  <strong>true best estimate</strong> of the probabilities.
                </p>
                <button
                  type="button"
                  onClick={() => setShowFormula((v) => !v)}
                  className="text-xs font-semibold underline text-amber-900"
                >
                  {showFormula
                    ? "Hide formula details"
                    : "Show exact formula details"}
                </button>
                {showFormula && (
                  <p className="mt-1 rounded bg-white/80 p-2 text-xs font-mono text-slate-700">
                    Binarized Scoring Rule (BSR): Win probability = 1 − (b −
                    I[trueState = B])², where b ∈ [0, 1] is your reported
                    probability for Card B at the randomly drawn instant t*.
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs leading-relaxed">
                Regardless of your slider positions, you will receive a flat{" "}
                <strong>
                  {cur}
                  {EXPERIMENT_CONFIG.noIncentiveFlatBonus.toFixed(2)}
                </strong>{" "}
                Belief Completion Bonus upon finishing the study. Please still
                use the slider to record your current probability judgment
                during each round before choosing a card.
              </p>
            )}
          </div>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Next: Comprehension Quiz →
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Comprehension Quiz */}
      {step === 4 && (
        <form onSubmit={handleQuizSubmit} className="space-y-5">
          {activeQuestions.map((q) => (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="mb-3 text-sm font-semibold text-slate-900">
                {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, idx) => (
                  <label
                    key={idx}
                    className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-transparent bg-white p-2.5 text-sm text-slate-700 hover:border-slate-300"
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === idx}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: idx }))
                      }
                      className="mt-1"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ← Review Payoffs
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? "Starting Practice..." : "Submit & Start Practice"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
