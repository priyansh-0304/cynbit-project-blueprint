import { Suspense } from "react";
import BlueprintWizard from "@/components/BlueprintWizard";
import { isService } from "@/lib/schema";

export const metadata = { title: "Build your blueprint — Cynbit Blueprint Prototype" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

/**
 * `?service=ai-automation` prefill: this is exactly what every
 * "Inquire" button on cynbit.in/services should link to, instead of
 * dropping the visitor on a context-free contact form.
 * Next 16 (Cache Components): searchParams access lives inside Suspense.
 */
async function WizardWithParams({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const serviceParam = typeof params.service === "string" ? params.service : undefined;
  const initialService = isService(serviceParam) ? serviceParam : "";
  return <BlueprintWizard initialService={initialService} />;
}

export default function BlueprintPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-16 sm:px-6"><p className="text-[#3e494a]" role="status">Loading blueprint builder…</p></div>}>
      <WizardWithParams searchParams={searchParams} />
    </Suspense>
  );
}
