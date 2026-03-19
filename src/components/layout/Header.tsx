import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  locale: string;
}

export function Header({ locale }: HeaderProps) {
  const t = useTranslations('nav');
  const tSite = useTranslations('site');

  const navItems = [
    { key: 'travel', href: `/${locale}/viaggi` },
    { key: 'news', href: `/${locale}/notizie` },
    { key: 'guides', href: `/${locale}/guide` },
    { key: 'costs', href: `/${locale}/costi` },
    { key: 'safety', href: `/${locale}/sicurezza` },
  ];

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href={`/${locale}`} className="text-xl font-bold text-emerald-700">
            {tSite('name')}
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="text-sm text-gray-600 hover:text-emerald-600 transition-colors"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <LanguageSwitcher currentLocale={locale} />
        </div>
      </div>
    </header>
  );
}
