import { ArrowRight, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Category } from '../api/normalize';
import { navigate } from '../routes';
import { COMPANY } from '../company';
import { storefrontDepartments } from './catalog';

/** Gold "B" monogram used beside the company name in the header. */
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
      <circle cx="24" cy="24" r="21" stroke="#d9b76a" strokeWidth="1.4" />
      <path d="M22.5 12H15v24h7.5M15 23.5h6.5M33 15.5a10.5 10.5 0 1 0 0 17"
        stroke="#d9b76a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const go = (slug: string) => navigate('/shop?category=' + encodeURIComponent(slug));
const categoryKey = (value: string) => value.toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();

function DepartmentLinks({ categories, depth = 0 }: { categories: Category[]; depth?: number }) {
  if (!categories.length) return null;
  return <ul className={depth ? 'department-submenu' : 'department-links'}>
    {categories.map((category) => (
      <li key={category.id}>
        <button role="menuitem" onClick={() => go(category.slug)}>{category.name}
          {category.children.length > 0 && <ChevronDown size={13} />}
        </button>
        {category.children.length > 0 && <DepartmentLinks categories={category.children} depth={depth + 1} />}
      </li>
    ))}
  </ul>;
}

/** Department links use fixed storefront labels and live API category trees. */
export function CatalogNav({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const departmentCategory = (label: string, slug: string) => categories.find((category) =>
    categoryKey(category.slug) === categoryKey(slug) || categoryKey(category.name) === categoryKey(label));

  useEffect(() => {
    const close = () => setOpen(null);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('routechange', close);
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('routechange', close); window.removeEventListener('keydown', esc); };
  }, []);

  return (
    <div className="catalog-nav-wrap" onMouseLeave={() => setOpen(null)}>
      <nav className="catalog-nav" aria-label="Main">
        <button onClick={() => { setOpen(null); navigate('/latest-arrivals'); }}>New Arrivals</button>
        {storefrontDepartments.map((department) => {
          const category = departmentCategory(department.label, department.slug);
          const expanded = open === department.slug;
          return <div className="department-nav-item" key={department.slug}
            onMouseEnter={() => setOpen(department.slug)} onFocus={() => setOpen(department.slug)}>
            <button aria-haspopup={category?.children.length ? 'true' : undefined} aria-expanded={expanded}
              onClick={() => { setOpen(null); go(department.slug); }}>
              {department.label}{category?.children.length ? <ChevronDown size={13} className={expanded ? 'rot' : ''} /> : null}
            </button>
            {expanded && category?.children.length ? <div className="department-menu" role="menu">
              <div className="department-menu-heading">
                <button onClick={() => { setOpen(null); go(department.slug); }}>Shop {department.label}<ArrowRight size={15} /></button>
                <span>Explore collections</span>
              </div>
              <DepartmentLinks categories={category.children} />
            </div> : null}
          </div>;
        })}
        <button className="sale-nav-link" onClick={() => { setOpen(null); navigate('/sale'); }}>Sale</button>
      </nav>
    </div>
  );
}

/** Logo mark + registered company name; the single source for branding across store, admin and vendor. */
export function Brand({ className = '' }: { className?: string }) {
  return (
    <span className={`brand-lockup ${className}`}>
      <LogoMark />
      <span className="company-wordmark font-serif-ed">{COMPANY.legalName}</span>
    </span>
  );
}
