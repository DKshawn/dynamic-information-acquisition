"use client";

import React from "react";
import { EXPERIMENT_CONFIG } from "@/config/experiment";
import { PayoutSummary, PlatformSource } from "@/types/experiment";

interface CompletionSummaryProps {
  participantId: string;
  externalId: string;
  platform: PlatformSource;
  payout: PayoutSummary;
}

export default function CompletionSummary({
  participantId,
  externalId,
  platform,
  payout,
}: CompletionSummaryProps) {
  const cur = EXPERIMENT_CONFIG.currencySymbol;
  const completionUrl = EXPERIMENT_CONFIG.prolificCompletionUrl;
  const showProlificButton =
    Boolean(completionUrl) &&
    (platform === "prolific" || EXPERIMENT_CONFIG.platformMode === "prolific");

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
      <div className="text-center space-y-2 border-b border-slate-100 pb-5">
        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
          Study Complete
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Thank You for Participating!
        </h1>
        <p className="text-sm text-slate-600">
          Participant ID: <code>{externalId}</code> | Session Ref:{" "}
          <code className="text-xs">{participantId.slice(0, 8)}</code>
        </p>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 border border-slate-200">
          <span className="font-medium text-slate-700">Fixed Base Pay</span>
          <span className="font-bold text-slate-900">
            {cur}
            {payout.basePay.toFixed(2)}
          </span>
        </div>

        <div className="rounded-xl bg-slate-50 px-4 py-3 border border-slate-200 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">
              Card Choice Bonus (Drawn: Main Round #{payout.choiceTrialIndex})
            </span>
            <span className="font-bold text-slate-900">
              {cur}
              {payout.choiceBonus.toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Chose Card {payout.choiceTrialChosenCard} (True winning card:{" "}
            {payout.choiceTrialTrueState}) | Signals seen:{" "}
            {payout.choiceTrialSignalsCount} (Fee {cur}
            {payout.choiceTrialSignalCostTotal.toFixed(2)})
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 px-4 py-3 border border-slate-200 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">
              {payout.beliefIncentiveArm === "incentivized"
                ? `Belief Bonus (Drawn: Main Round #${payout.beliefTrialIndex})`
                : "Belief Completion Bonus (Flat Rate)"}
            </span>
            <span className="font-bold text-slate-900">
              {cur}
              {payout.beliefBonus.toFixed(2)}
            </span>
          </div>
          {payout.beliefIncentiveArm === "incentivized" &&
            payout.bsrScore !== null && (
              <p className="text-xs text-slate-500">
                Random instant t* = {(payout.beliefEvalTimeMs! / 1000).toFixed(2)}
                s | Report = {Math.round((payout.beliefReportAtEval ?? 0) * 100)}%
                | BSR score = {payout.bsrScore.toFixed(3)} vs random draw ={" "}
                {payout.bsrRandomDraw?.toFixed(3)}
              </p>
            )}
        </div>

        <div className="flex items-center justify-between rounded-xl bg-slate-900 px-5 py-4 text-white">
          <span className="text-base font-bold">Total Earnings</span>
          <span className="text-2xl font-extrabold">
            {cur}
            {payout.totalPay.toFixed(2)}
          </span>
        </div>
      </div>

      {showProlificButton ? (
        <div className="pt-2 text-center">
          <a
            href={completionUrl}
            className="inline-block rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Complete & Return to Prolific →
          </a>
        </div>
      ) : (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-center text-sm text-blue-950">
          Your responses and payout summary have been saved. Please keep this
          screen or note your Session Reference{" "}
          <strong>{participantId.slice(0, 8)}</strong> for confirmation.
        </div>
      )}
    </div>
  );
}
