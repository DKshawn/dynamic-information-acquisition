"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { EXPERIMENT_CONFIG } from "@/config/experiment";
import {
  BeliefIncentiveArm,
  ClientTrial,
  PayoutSummary,
  PlatformSource,
} from "@/types/experiment";
import InstructionWalkthrough from "@/components/InstructionWalkthrough";
import TrialRunner from "@/components/TrialRunner";
import CompletionSummary from "@/components/CompletionSummary";

type Phase = "welcome" | "instructions" | "practice" | "main" | "complete";

function ExperimentContent() {
  const searchParams = useSearchParams();
  const prolificPid = searchParams.get("PROLIFIC_PID");
  const urlPid = searchParams.get("pid");
  const studyId = searchParams.get("STUDY_ID");
  const sessionId = searchParams.get("SESSION_ID");
  const armOverride = searchParams.get("arm"); // Optional local testing ?arm=incentivized|no_incentive

  const detectedPlatform: PlatformSource = prolificPid
    ? "prolific"
    : urlPid
    ? "lab"
    : "direct";

  const [phase, setPhase] = useState<Phase>("welcome");
  const [externalId, setExternalId] = useState<string>(
    prolificPid || urlPid || ""
  );
  const [consentChecked, setConsentChecked] = useState(false);
  const [starting, setStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [participantId, setParticipantId] = useState<string>("");
  const [beliefIncentiveArm, setBeliefIncentiveArm] =
    useState<BeliefIncentiveArm>("incentivized");
  const [storageMode, setStorageMode] = useState<string>("");
  const [practiceTrials, setPracticeTrials] = useState<ClientTrial[]>([]);
  const [mainTrials, setMainTrials] = useState<ClientTrial[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [payoutSummary, setPayoutSummary] = useState<PayoutSummary | null>(
    null
  );
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    if (prolificPid) setExternalId(prolificPid);
    else if (urlPid) setExternalId(urlPid);
  }, [prolificPid, urlPid]);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!externalId.trim()) {
      setErrorMsg("Please enter a Participant ID (or Student ID) to continue.");
      return;
    }
    if (!consentChecked) {
      setErrorMsg("Please confirm informed consent before proceeding.");
      return;
    }

    setErrorMsg(null);
    setStarting(true);
    try {
      const res = await fetch("/api/session/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          externalId: externalId.trim(),
          platform: detectedPlatform,
          studyId,
          sessionId,
          armOverride,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start session");

      const allTrials: ClientTrial[] = data.trials;
      setParticipantId(data.participantId);
      setBeliefIncentiveArm(data.beliefIncentiveArm);
      setStorageMode(data.storageMode);
      setPracticeTrials(allTrials.filter((t) => t.isPractice));
      setMainTrials(allTrials.filter((t) => !t.isPractice));
      setCurrentIdx(0);
      setPhase("instructions");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not start study.");
    } finally {
      setStarting(false);
    }
  };

  const handleQuizComplete = async (quizAttempts: number) => {
    await fetch("/api/session/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participantId, quizAttempts }),
    });
    setCurrentIdx(0);
    setPhase("practice");
  };

  const handleTrialFinished = async () => {
    if (phase === "practice") {
      if (currentIdx + 1 < practiceTrials.length) {
        setCurrentIdx((i) => i + 1);
      } else {
        setCurrentIdx(0);
        setPhase("main");
      }
      return;
    }

    if (phase === "main") {
      if (currentIdx + 1 < mainTrials.length) {
        setCurrentIdx((i) => i + 1);
      } else {
        setCompleting(true);
        try {
          const res = await fetch("/api/session/complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ participantId }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Failed to finalize payout");
          setPayoutSummary(data.payoutSummary);
          setPhase("complete");
        } catch (err) {
          setErrorMsg(
            err instanceof Error ? err.message : "Error finalizing payout."
          );
        } finally {
          setCompleting(false);
        }
      }
    }
  };

  const cur = EXPERIMENT_CONFIG.currencySymbol;

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="mx-auto max-w-4xl mb-4 flex items-center justify-between text-xs text-slate-500">
        <span>{EXPERIMENT_CONFIG.studyTitle}</span>
        <div className="flex items-center gap-3">
          {storageMode === "local_preview" && (
            <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
              Local Preview Storage
            </span>
          )}
          {detectedPlatform !== "prolific" && (
            <Link
              href="/admin"
              className="font-semibold text-slate-600 underline hover:text-slate-900"
            >
              Data Inspector (/admin)
            </Link>
          )}
        </div>
      </div>

      {phase === "welcome" && (
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
          <div className="space-y-2 border-b border-slate-100 pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Decision-Making Research Study
            </p>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {EXPERIMENT_CONFIG.studyTitle}
            </h1>
            <p className="text-sm text-slate-600">
              Estimated duration: <strong>12–15 minutes</strong> | Fixed base
              pay:{" "}
              <strong>
                {cur}
                {EXPERIMENT_CONFIG.basePay.toFixed(2)}
              </strong>{" "}
              + performance bonuses.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700 border border-slate-200 space-y-2">
            <h2 className="font-bold text-slate-900">Informed Consent</h2>
            <p>
              In this study, you will observe sequences of noisy signals about
              two cards (Card A and Card B), report your probability judgments
              using a mouse slider, and choose which card has the higher chance
              of winning.
            </p>
            <p>
              Participation is voluntary and anonymous. Please use a{" "}
              <strong>desktop or laptop browser</strong> with a mouse or
              trackpad. Do not refresh the browser tab once the study begins.
            </p>
          </div>

          <form onSubmit={handleStart} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                {prolificPid
                  ? "Prolific Participant ID (Detected)"
                  : "Participant / Student ID"}
              </label>
              <input
                type="text"
                value={externalId}
                readOnly={Boolean(prolificPid)}
                onChange={(e) => setExternalId(e.target.value)}
                placeholder="e.g., TEST_001 or your ID"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none read-only:bg-slate-100"
              />
            </div>

            <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-1"
              />
              <span>
                I have read the study information above, am using a desktop or
                laptop computer, and consent to participate.
              </span>
            </label>

            {errorMsg && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={starting}
              className="w-full rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {starting ? "Preparing Study..." : "Continue to Instructions →"}
            </button>
          </form>
        </div>
      )}

      {phase === "instructions" && (
        <InstructionWalkthrough
          beliefIncentiveArm={beliefIncentiveArm}
          onComplete={handleQuizComplete}
        />
      )}

      {phase === "practice" && practiceTrials[currentIdx] && (
        <TrialRunner
          participantId={participantId}
          beliefIncentiveArm={beliefIncentiveArm}
          trial={practiceTrials[currentIdx]}
          totalInBlock={practiceTrials.length}
          onTrialFinished={handleTrialFinished}
        />
      )}

      {phase === "main" && mainTrials[currentIdx] && !completing && (
        <TrialRunner
          participantId={participantId}
          beliefIncentiveArm={beliefIncentiveArm}
          trial={mainTrials[currentIdx]}
          totalInBlock={mainTrials.length}
          onTrialFinished={handleTrialFinished}
        />
      )}

      {completing && (
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-base font-bold text-slate-900">
            Calculating random bonus draws...
          </p>
          <p className="mt-1 text-sm text-slate-500">Please wait a moment.</p>
        </div>
      )}

      {phase === "complete" && payoutSummary && (
        <CompletionSummary
          participantId={participantId}
          externalId={externalId}
          platform={detectedPlatform}
          payout={payoutSummary}
        />
      )}
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Loading study...
        </div>
      }
    >
      <ExperimentContent />
    </Suspense>
  );
}
