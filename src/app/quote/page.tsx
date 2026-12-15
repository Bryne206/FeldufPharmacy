import { db } from "@/lib/db";
import { config, whatsappLink } from "@/lib/config";
import QuoteForm from "@/components/QuoteForm";
import { WhatsAppIcon } from "@/components/Icons";

export const metadata = { title: "Request a quote" };
export const dynamic = "force-dynamic";

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const { product: slug } = await searchParams;
  const product = slug
    ? await db.product.findUnique({ where: { slug }, select: { id: true, name: true } })
    : null;

  return (
    <div className="container-page grid max-w-5xl gap-8 py-8 sm:py-12 md:grid-cols-[1fr_320px] md:gap-10">
      <div>
        <h1 className="text-3xl font-semibold sm:text-4xl">Request a quote</h1>
        <p className="mt-3 text-muted">
          Buying for a clinic, hospital or in bulk? Tell us what you need and
          we&apos;ll reply with pricing and delivery details, usually the same day.
        </p>
        <QuoteForm productId={product?.id} productName={product?.name} />
      </div>

      <aside className="card h-fit space-y-4 p-5 sm:p-6">
        <h2 className="text-xl font-semibold">Prefer to chat?</h2>
        <p className="text-sm text-muted">
          Message us directly on WhatsApp or call {config.phone}.
        </p>
        <a
          href={whatsappLink(product ? `Hello, I'd like a quote for "${product.name}".` : "Hello, I'd like a quote.")}
          target="_blank"
          rel="noopener"
          className="btn btn-whatsapp w-full"
        >
          <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
        </a>
      </aside>
    </div>
  );
}
