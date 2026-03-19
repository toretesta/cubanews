import Link from 'next/link';
import { useTranslations } from 'next-intl';

interface FooterProps {
  locale: string;
}

export function Footer({ locale }: FooterProps) {
  const t = useTranslations('footer');
  const tSite = useTranslations('site');

  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-gray-500">
            © {new Date().getFullYear()} {tSite('name')}. {t('copyright')}.
          </div>
          <nav className="flex gap-6 text-sm text-gray-500">
            <Link href={`/${locale}`} className="hover:text-gray-700">{t('about')}</Link>
            <Link href={`/${locale}`} className="hover:text-gray-700">{t('privacy')}</Link>
            <Link href={`/${locale}`} className="hover:text-gray-700">{t('contact')}</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
