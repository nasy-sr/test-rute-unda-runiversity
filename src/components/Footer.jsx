import { Mail, Instagram } from 'lucide-react';
import { CONTACT_INFO } from '../config/constants';

export default function Footer() {
  return (
    <footer className="relative z-10 mt-10 border-t border-royal/15 bg-white/95">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-4 py-6 text-center text-sm text-navy">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <a
            href={`mailto:${CONTACT_INFO.email}`}
            className="inline-flex items-center gap-1.5 font-medium text-navy transition hover:text-royal"
          >
            <Mail className="h-4 w-4 text-accent" />
            <span>{CONTACT_INFO.email}</span>
          </a>

          <a
            href={`https://instagram.com/${CONTACT_INFO.instagram1}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-navy transition hover:text-royal"
          >
            <Instagram className="h-4 w-4 text-accent" />
            <span>@{CONTACT_INFO.instagram1}</span>
          </a>

          <a
            href={`https://instagram.com/${CONTACT_INFO.instagram2}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-navy transition hover:text-royal"
          >
            <Instagram className="h-4 w-4 text-accent" />
            <span>@{CONTACT_INFO.instagram2}</span>
          </a>
        </div>

        <p className="text-xs text-navy/60">
          &copy; 2026 UNDA RUNiversity #CampusRoadRace7K &bull; Universitas
          Darwan Ali Sampit
        </p>
      </div>
    </footer>
  );
}
