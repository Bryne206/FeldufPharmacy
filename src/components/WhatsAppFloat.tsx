import { whatsappLink } from "@/lib/config";
import { WhatsAppIcon } from "./Icons";

export default function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink("Hello Felduf Pharmacy, I'd like some help with an order.")}
      target="_blank"
      rel="noopener"
      aria-label="Chat on WhatsApp"
      className="btn-whatsapp fixed bottom-4 right-4 z-40 grid h-12 w-12 place-items-center sm:bottom-5 sm:right-5 sm:h-14 sm:w-14 rounded-full shadow-soft transition hover:scale-105"
    >
      <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
    </a>
  );
}
