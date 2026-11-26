'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { useLegacyBase } from './LegacyBase';

const MainNavigation = ({ isOpen, toggleMenu }) => {
  const pathname = usePathname() || '/';
  const base = useLegacyBase();
  // Gizli v2'de tüm eski menü; blogda yalnızca ana sayfa (v3) ve blog.
  const items = base
    ? [
        { label: 'home', href: `${base}/` },
        { label: 'works', href: `${base}/works/` },
        { label: 'about-me', href: `${base}/about/` },
        { label: 'blog', href: '/blog/' },
        { label: 'contacts', href: `${base}/contacts/` },
      ]
    : [
        { label: 'home', href: '/' },
        { label: 'blog', href: '/blog/' },
      ];
  const norm = p => p.replace(/\/$/, '') || '/';
  const isActive = href => {
    const h = norm(href);
    const p = norm(pathname);
    return h === norm(`${base}/`) || h === '/' ? p === h : p === h || p.startsWith(`${h}/`);
  };

  return (
    <div className="w-full relative">
      <div
        id="mainNav"
        className={`${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        } bg-background flex flex-col absolute w-full h-auto lg:relative lg:flex
          lg:visible lg:opacity-100`}
      >
        <ul className="mt-16 text-4xl space-y-9 font-light text-grey lg:flex lg:space-y-0 lg:mt-0 lg:gap-8 lg:text-lg">
          {items.map(item => (
            <li key={item.label}>
              <Link
                href={item.href}
                onClick={toggleMenu}
                className={`${isActive(item.href) ? 'text-white' : 'text-grey'} block py-2 px-4 lg:py-1 lg:px-2 hover:text-white transition-colors`}
              >
                <span className="text-primary">#</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-28 flex space-x-3 justify-center lg:hidden items-center">
          <a href="https://github.com/serkanursavas" target="_blank" rel="noopener noreferrer">
            <Image
              className="w-[62px] hover:opacity-50 transition-all duration-200"
              src="/github.svg"
              alt="github"
              width={62}
              height={62}
            />
          </a>
          <a href="https://www.linkedin.com/in/serkanursavas/" target="_blank" rel="noopener noreferrer">
            <Image
              className="w-[52px] hover:opacity-50 transition-all duration-200"
              src="/linkedin.svg"
              alt="linkedin"
              width={52}
              height={52}
            />
          </a>
        </div>
      </div>
    </div>
  );
};

export default MainNavigation;