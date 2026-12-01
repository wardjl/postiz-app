import Link from 'next/link';
import { LogoTextComponent } from '@gitroom/frontend/components/ui/logo-text.component';

interface LegalPageProps {
  html: string;
  active: 'privacy' | 'terms';
}

export function LegalPage({ html, active }: LegalPageProps) {
  return (
    <div className="bg-[#0E0E0E] min-h-screen w-full text-white px-4 py-8 md:py-12">
      <div className="max-w-[860px] mx-auto flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 px-2">
          <Link href="/auth/login" className="inline-flex items-center">
            <LogoTextComponent />
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            <Link
              href="/terms"
              className={
                active === 'terms'
                  ? 'text-white font-semibold underline'
                  : 'text-white/70 hover:text-white transition-colors'
              }
            >
              Terms of Service
            </Link>
            <Link
              href="/privacy"
              className={
                active === 'privacy'
                  ? 'text-white font-semibold underline'
                  : 'text-white/70 hover:text-white transition-colors'
              }
            >
              Privacy Policy
            </Link>
            <Link
              href="/auth/login"
              className="text-white/70 hover:text-white transition-colors"
            >
              Sign In
            </Link>
          </nav>
        </header>

        <main className="bg-[#1A1919] rounded-[12px] p-6 md:p-12">
          <article
            className="text-[15px] leading-relaxed text-white/85 [&_h1]:text-3xl [&_h1]:md:text-4xl [&_h1]:font-semibold [&_h1]:text-white [&_h1]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-white [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-2 [&_li]:leading-relaxed [&_strong]:text-white [&_strong]:font-semibold [&_em]:text-white/70 [&_a]:text-[#FC69FF] [&_a]:underline [&_a:hover]:opacity-85"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </main>
      </div>
    </div>
  );
}
