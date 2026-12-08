import { Suspense } from "react";
import BlueprintResult from "@/components/BlueprintResult";

export const metadata = { title: "Your blueprint — Cynbit Blueprint Prototype" };

type Params = Promise<{ ref: string }>;

async function ResultWithParams({ params }: { params: Params }) {
  const { ref } = await params;
  return <BlueprintResult reference={ref} />;
}

export default function SuccessPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-16 sm:px-6"><p className="text-[#94a3c0]" role="status">Loading your blueprint…</p></div>}>
      <ResultWithParams params={params} />
    </Suspense>
  );
}
