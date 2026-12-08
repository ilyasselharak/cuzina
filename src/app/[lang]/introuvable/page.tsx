import { notFound } from "next/navigation";

/**
 * Target of the Proxy rewrite for unknown category / brand / guide / product slugs (CUZ-026):
 * renders the localized not-found UI with a 404 status, decided before any HTML is streamed.
 */
export default function Introuvable() {
  notFound();
}
