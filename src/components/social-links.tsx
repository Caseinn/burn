import { GithubLogo, InstagramLogo, LinkedinLogo } from '@phosphor-icons/react';
import {
  SITE_AUTHOR_URL,
  SITE_HANDLE,
  SITE_INSTAGRAM_HANDLE,
  SITE_INSTAGRAM_URL,
  SITE_LINKEDIN_HANDLE,
  SITE_LINKEDIN_URL,
} from '@/lib/seo';
import { cn } from '@/lib/utils';

const SOCIAL_LINKS = [
  {
    label: 'GitHub',
    username: SITE_HANDLE,
    href: SITE_AUTHOR_URL,
    Icon: GithubLogo,
  },
  {
    label: 'Instagram',
    username: SITE_INSTAGRAM_HANDLE,
    href: SITE_INSTAGRAM_URL,
    Icon: InstagramLogo,
  },
  {
    label: 'LinkedIn',
    username: SITE_LINKEDIN_HANDLE,
    href: SITE_LINKEDIN_URL,
    Icon: LinkedinLogo,
  },
];

interface SocialLinksProps {
  className?: string;
}

export function SocialLinks({ className }: SocialLinksProps) {
  return (
    <span className="inline-flex items-center gap-3">
      {SOCIAL_LINKS.map(({ label, username, href, Icon }) => (
        <a
          key={label}
          href={href}
          aria-label={`${label}: ${username}`}
          title={`${label}: ${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'inline-flex items-center gap-1 rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
            className,
          )}
        >
          <Icon size={12} aria-hidden="true" />
          <span>{label}</span>
        </a>
      ))}
    </span>
  );
}
