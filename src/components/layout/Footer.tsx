import Link from "next/link";
import { SITE, NAV } from "@/lib/constants";
import { telLink } from "@/lib/utils";

/**
 * Footer — the closing chord.
 *
 * Layout:
 *  - Large wordmark
 *  - Four columns: Contact / Visit / Studio / Follow
 *  - Hairline + microcopy strip
 */

export function Footer() {
  return (
    <footer className="bg-obsidian text-bone pt-22 pb-10 mt-30">
      <div className="container-site">
        {/* Wordmark */}
        <div className="flex flex-col gap-2 mb-22">
          <span className="type-label text-bone/40">Studio · Dubai</span>
          <h2
            className="font-display text-bone leading-none"
            style={{
              fontSize: "clamp(3rem, 11vw, 11rem)",
              fontWeight: 300,
              letterSpacing: "-0.025em",
            }}
          >
            Interior<span className="text-gold">Scape</span>
          </h2>
          <p className="type-body-lg text-bone/65 max-w-xl mt-6">
            {SITE.tagline}
          </p>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-8 pt-14 border-t border-bone/12">
          {/* Contact */}
          <div className="flex flex-col gap-3">
            <span className="type-label text-bone/40">Contact</span>
            <a
              href={`mailto:${SITE.email}`}
              className="type-body-sm text-bone hover:text-gold transition-colors duration-300"
            >
              {SITE.email}
            </a>
            <a
              href={telLink(SITE.phone)}
              className="type-body-sm text-bone hover:text-gold transition-colors duration-300"
            >
              {SITE.phoneDisplay}
            </a>
          </div>

          {/* Visit */}
          <div className="flex flex-col gap-3">
            <span className="type-label text-bone/40">Visit</span>
            <p className="type-body-sm text-bone leading-snug">
              {SITE.address.line1}
              <br />
              {SITE.address.line2}
              <br />
              {SITE.address.city}, {SITE.address.country}
            </p>
            <a
              href={SITE.address.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="type-label text-gold hover:text-gold-light transition-colors duration-300"
            >
              Open in Maps →
            </a>
          </div>

          {/* Studio */}
          <div className="flex flex-col gap-3">
            <span className="type-label text-bone/40">Studio</span>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="type-body-sm text-bone hover:text-gold transition-colors duration-300"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Follow */}
          <div className="flex flex-col gap-3">
            <span className="type-label text-bone/40">Follow</span>
            <a
              href={SITE.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="type-body-sm text-bone hover:text-gold transition-colors duration-300"
            >
              {SITE.social.instagramHandle}
            </a>
          </div>
        </div>

        {/* Bottom strip */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mt-22 pt-8 border-t border-bone/12">
          <p className="type-label text-bone/40">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <p className="type-label text-bone/40">
            Designed and built in Dubai.
          </p>
        </div>
      </div>
    </footer>
  );
}
