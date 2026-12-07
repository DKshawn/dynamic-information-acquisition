"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ParticipantRecord, SavedTrialRecord } from "@/types/experiment";

interface ExportPayload {
  storageMode: "supabase" | "local_preview";
  participants: ParticipantRecord[];
  trials: SavedTrialRecord[];
}

export default function AdminPage() {
  const [data, setData] = useState<ExportPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/export");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load data");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <main className="min-h-screen py-8 px-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Experiment Data Inspector
          </h1>
          <p className="text-sm text-slate-600">
            Storage backend:{" "}
            <strong className="text-slate-900">
              {data?.storageMode === "supabase"
                ? "Supabase (PostgreSQL)"
                : "Local Preview (.local-data/)"}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            ← Back to Study
          </Link>
          <button
            type="button"
            onClick={loadData}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
          <a
            href="/api/export?format=csv&table=participants"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Download participants.csv
          </a>
          <a
            href="/api/export?format=csv&table=trials"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Download trials.csv
          </a>
        </div>
      </div>

      {loading && (
        <p className="text-sm text-slate-500">Loading recorded sessions...</p>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Participants
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {data.participants.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Completed Sessions
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {data.participants.filter((p) => p.completedAt).length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Saved Trials (Practice + Main)
              </p>
              <p className="text-2xl font-extrabold text-slate-900">
                {data.trials.length}
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Participants
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 uppercase">
                  <tr>
                    <th className="py-2 pr-3">External ID</th>
                    <th className="py-2 pr-3">Platform</th>
                    <th className="py-2 pr-3">Arm</th>
                    <th className="py-2 pr-3">Quiz Att.</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Total Pay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.participants.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 pr-3 font-mono font-semibold">
                        {p.externalId}
                      </td>
                      <td className="py-2 pr-3">{p.platform}</td>
                      <td className="py-2 pr-3">{p.beliefIncentiveArm}</td>
                      <td className="py-2 pr-3">{p.quizAttempts}</td>
                      <td className="py-2 pr-3">
                        {p.completedAt ? (
                          <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800 font-semibold">
                            Completed
                          </span>
                        ) : (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 font-semibold">
                            In Progress
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3 font-semibold">
                        {p.payoutSummary
                          ? p.language === "ja"
                            ? `$${p.payoutSummary.totalPay.toFixed(2)} (¥${Math.round(
                                p.payoutSummary.totalPay * 150
                              ).toLocaleString("en-US")})`
                            : `$${p.payoutSummary.totalPay.toFixed(2)}`
                          : "—"}
                      </td>
                    </tr>
                  ))}
                  {data.participants.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-4 text-center text-slate-400">
                        No participants recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Recent Trials (Latest 30)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 uppercase">
                  <tr>
                    <th className="py-2 pr-3">Type</th>
                    <th className="py-2 pr-3">Cond</th>
                    <th className="py-2 pr-3">Supply</th>
                    <th className="py-2 pr-3">Prior B</th>
                    <th className="py-2 pr-3">Stake</th>
                    <th className="py-2 pr-3">Signals</th>
                    <th className="py-2 pr-3">Revisions</th>
                    <th className="py-2 pr-3">Final Report</th>
                    <th className="py-2 pr-3">Chosen / True</th>
                    <th className="py-2 pr-3">RT (s)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.trials
                    .slice(-30)
                    .reverse()
                    .map((t, idx) => (
                      <tr key={`${t.participantId}-${t.isPractice}-${t.trialIndex}-${idx}`}>
                        <td className="py-2 pr-3">
                          {t.isPractice ? `P${t.trialIndex}` : `M${t.trialIndex}`}
                        </td>
                        <td className="py-2 pr-3 font-mono">
                          {t.conditionId} (Set {t.repSet})
                        </td>
                        <td className="py-2 pr-3">{t.supplyMode}</td>
                        <td className="py-2 pr-3">{t.priorB.toFixed(2)}</td>
                        <td className="py-2 pr-3">${t.stakeAmount.toFixed(2)}</td>
                        <td className="py-2 pr-3">{t.signalsObservedCount}</td>
                        <td className="py-2 pr-3">{t.committedRevisions.length}</td>
                        <td className="py-2 pr-3">
                          {Math.round(t.finalReport * 100)}%
                        </td>
                        <td className="py-2 pr-3">
                          {t.chosenCard} / {t.trueState}{" "}
                          {t.isCorrect ? "✓" : "✗"}
                        </td>
                        <td className="py-2 pr-3">
                          {(t.stoppingTimeMs / 1000).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  {data.trials.length === 0 && (
                    <tr>
                      <td colSpan={10} className="py-4 text-center text-slate-400">
                        No trials saved yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
