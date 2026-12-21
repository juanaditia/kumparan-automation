import type { BrowserContext, Page } from '@playwright/test';
import { isSiteOrigin } from './navigation';

type AccessEvent = { type: 'blocked' | 'external-resource'; description: string };

function googleSignInBlocked(url: URL) {
  return url.hostname === 'accounts.google.com' && /\/(rejected|denied|oauth2error)(\/|$)/i.test(url.pathname);
}

function assessResponse(
  url: URL, status: number, resource: string, navigation: boolean,
  headers: Record<string, string>, method: string,
): AccessEvent | undefined {
  const host = url.hostname;
  if (headers['cf-mitigated'] === 'challenge') {
    return { type: 'blocked', description: `Verifikasi keamanan pada ${host}` };
  }
  if (status !== 403 && status !== 429) return;

  const kumparan = host === 'kumparan.com' || host.endsWith('.kumparan.com');
  const sumber = kumparan ? 'Kumparan' : 'pihak ketiga';
  const description = `HTTP ${status} ${sumber} (${host}, ${resource})`;
  const media = status === 403 && method === 'GET' && !navigation && resource === 'media'
    && url.protocol === 'https:' && /(^|\.)googlevideo\.com$/.test(host)
    && url.pathname === '/videoplayback' && !('retry-after' in headers)
    && !('www-authenticate' in headers) && !/text\/html/i.test(headers['content-type'] ?? '');
  return { type: media ? 'external-resource' : 'blocked', description };
}

export function monitorAccess(context: BrowserContext, id: string, notify: (event: AccessEvent) => void) {
  const report = ['TC18', 'TC19', 'TC20'].includes(id);
  let main: Page | undefined;
  context.on('response', response => {
    const request = response.request();
    const event = assessResponse(new URL(response.url()), response.status(), request.resourceType(),
      request.isNavigationRequest(), response.headers(), request.method());
    if (event) notify(event);
  });

  const monitorPage = (page: Page) => {
    main ??= page;
    if (id === 'TC01') {
      const checkGoogle = () => {
        if (URL.canParse(page.url()) && googleSignInBlocked(new URL(page.url()))) {
          notify({ type: 'blocked', description: 'Google menolak proses masuk.' });
        }
      };
      checkGoogle();
      page.on('framenavigated', frame => {
        if (frame === page.mainFrame()) checkGoogle();
      });
    }
    if ((report || id === 'TC07' || id === 'TC14') && page !== main) {
      const url = new URL(page.url());
      const target = url.pathname === '/watch' ? '/watch' : '';
      notify({ type: 'blocked', description: `Tab tak terduga pada ${id}: ${url.hostname || url.protocol}${target}` });
      return;
    }
    if (report) {
      page.on('framenavigated', frame => {
        if (frame !== page.mainFrame() || frame.url() === 'about:blank') return;
        const url = new URL(frame.url());
        if (!isSiteOrigin(url.origin) || url.pathname === '/watch') {
          notify({ type: 'blocked', description: `Navigasi pelaporan tak terduga pada ${url.hostname}` });
        }
      });
    }
    let warning = page.getByText(/verify (that )?you are human|checking your browser|just a moment\.\.\.|verifikasi keamanan|verifikasi bahwa anda manusia|akses dibatasi|access denied|this browser or app may not be secure|browser atau aplikasi ini mungkin tidak aman/i);
    if (['TC01', 'TC04', 'setup-email'].includes(id)) {
      warning = warning
        .or(page.getByText(/saya bukan robot|i['’]?m not a robot|i am not a robot|verifikasi captcha|verification failed/i))
        .or(page.locator('iframe[title*="captcha" i], iframe[src^="https://challenges.cloudflare.com/"][src*="/turnstile/"]'));
    }
    const challenge = warning.filter({ visible: true }).first();
    const stop = async () => notify({ type: 'blocked', description: 'Verifikasi keamanan atau pembatasan akses.' });
    void page.addLocatorHandler(challenge, stop);
    void challenge.waitFor({ state: 'visible', timeout: 0 }).then(stop, () => {
      if (!page.isClosed()) notify({ type: 'blocked', description: 'Pemantauan verifikasi keamanan terhenti.' });
    });
  };
  context.on('page', monitorPage);
  context.pages().forEach(monitorPage);
}
