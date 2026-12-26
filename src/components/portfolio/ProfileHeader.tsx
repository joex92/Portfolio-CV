import { Globe, Mail, MapPin, Pencil } from 'lucide-react';
import type { Profile } from '../../types/portfolio';
import { MarkdownContent } from './MarkdownContent';
import { SocialIcon } from '../icons/SocialIcons';

interface ProfileHeaderProps {
  profile: Profile;
  sectionLabel?: string;
  editLabel?: string;
  isEditMode: boolean;
  onEditProfile: () => void;
}

/** Studio profile hero displaying avatar, name, tagline, role badges, Markdown bio, availability status, and social links. */
export function ProfileHeader({
  profile,
  sectionLabel = '00 // PROFILE',
  editLabel = 'Edit',
  isEditMode,
  onEditProfile,
}: ProfileHeaderProps) {
  const statusColor =
    profile.availability.status === 'available'
      ? 'var(--success)'
      : profile.availability.status === 'limited'
        ? 'var(--warning)'
        : 'var(--fg-faint)';

  return (
    <section id="top" className="studio-card print-avoid-break overflow-hidden">
      {/* Top technical strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-[var(--fg-faint)]">
          <span>{sectionLabel}</span>
          {profile.location && (
            <span className="inline-flex items-center gap-1 text-[var(--fg-muted)] normal-case tracking-normal">
              <MapPin className="h-3 w-3 text-[var(--accent)]" />
              {profile.location}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {profile.availability.show && profile.availability.label && (
            <span className="inline-flex items-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--fg)]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: statusColor }}
              />
              {profile.availability.label}
            </span>
          )}

          {isEditMode && (
            <button
              type="button"
              onClick={onEditProfile}
              className="no-print studio-btn min-h-[28px] px-2 py-0.5 text-xs"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>{editLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main profile body */}
      <div className="p-5 sm:p-8 print-compact-tight">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {profile.avatarUrl && (
            <div className="shrink-0">
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="print-avatar h-24 w-24 rounded-[var(--radius)] border border-[var(--border-strong)] object-cover sm:h-28 sm:w-28"
              />
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)] sm:text-4xl">
                {profile.name}
              </h1>
              {profile.tagline && (
                <p className="mt-1.5 text-base font-medium text-[var(--accent)] sm:text-lg">
                  {profile.tagline}
                </p>
              )}
            </div>

            {profile.roles.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {profile.roles.map((role, idx) => (
                  <span key={`${role}-${idx}`} className="studio-tag">
                    {role}
                  </span>
                ))}
              </div>
            )}

            {profile.bioMarkdown && (
              <div className="max-w-3xl pt-1">
                <MarkdownContent markdown={profile.bioMarkdown} />
              </div>
            )}

            {/* Contact & Social Links */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="studio-btn min-h-[32px] px-2.5 py-1 font-mono text-xs no-underline"
                >
                  <Mail className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>{profile.email}</span>
                </a>
              )}

              {profile.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn min-h-[32px] px-2.5 py-1 font-mono text-xs no-underline"
                >
                  <Globe className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>{profile.website.replace(/^https?:\/\//, '')}</span>
                </a>
              )}

              {profile.links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn min-h-[32px] px-2.5 py-1 font-mono text-xs no-underline"
                >
                  <span className="text-[var(--fg-muted)]">
                    <SocialIcon name={link.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
