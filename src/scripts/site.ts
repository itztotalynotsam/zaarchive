/**
 * Small, progressive enhancements shared across the archive:
 * - mobile navigation toggle
 * - copy buttons for syntax-highlighted code blocks
 * - active-section highlighting for the table of contents
 */

function initMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    const target = event.target as Node | null;
    if (target && !nav.contains(target) && !toggle.contains(target)) setOpen(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && toggle.getAttribute('aria-expanded') === 'true') setOpen(false);
  });
}

function languageLabel(pre: HTMLPreElement, code: HTMLElement | null): string {
  const dataLanguage = pre.getAttribute('data-language');
  if (dataLanguage) return dataLanguage;
  const className = code?.className ?? '';
  const match = /language-([\w-]+)/.exec(className);
  if (match) return match[1];
  return 'text';
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function initCodeBlocks(): void {
  const blocks = document.querySelectorAll<HTMLPreElement>(
    '.prose pre:not([data-enhanced-code])',
  );
  blocks.forEach((pre) => {
    pre.setAttribute('data-enhanced-code', 'true');
    const code = pre.querySelector('code');
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';

    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';

    const label = document.createElement('span');
    label.textContent = languageLabel(pre, code);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code to clipboard');

    let resetTimer = 0;
    button.addEventListener('click', async () => {
      const text = code?.textContent ?? pre.textContent ?? '';
      const ok = await copyText(text.replace(/\n$/, ''));
      button.textContent = ok ? 'Copied' : 'Press Ctrl+C';
      button.classList.toggle('is-copied', ok);
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        button.textContent = 'Copy';
        button.classList.remove('is-copied');
      }, 1800);
    });

    toolbar.append(label, button);
    pre.parentNode?.insertBefore(wrapper, pre);
    wrapper.append(toolbar, pre);
  });
}

function initTocSpy(): void {
  const tocLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"], .toc-mobile a[href^="#"]'),
  );
  if (!tocLinks.length) return;

  const headings: { id: string; element: HTMLElement }[] = [];
  const seen = new Set<string>();
  tocLinks.forEach((link) => {
    const id = decodeURIComponent(link.hash.slice(1));
    if (!id || seen.has(id)) return;
    const element = document.getElementById(id);
    if (element) {
      seen.add(id);
      headings.push({ id, element });
    }
  });
  if (!headings.length) return;

  const setActive = (id: string) => {
    tocLinks.forEach((link) => {
      const target = decodeURIComponent(link.hash.slice(1));
      link.classList.toggle('is-active', target === id);
      if (target === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    const offset = 120;
    let current = headings[0].id;
    for (const heading of headings) {
      if (heading.element.getBoundingClientRect().top <= offset) current = heading.id;
      else break;
    }
    setActive(current);
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  update();
}

function init(): void {
  initMenu();
  initCodeBlocks();
  initTocSpy();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
