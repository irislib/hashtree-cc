export const IRIS_TOOLKIT_WEB_URL = 'https://iris.to';
export const IRIS_APPS_OWNER_NPUB =
  'npub1xdhnr9mrv47kkrn95k6cwecearydeh8e895990n3acntwvmgk2dsdeeycm';
export const IRIS_APPS_TREE_NAME = 'sites';
export const IRIS_APPS_HTREE_URL = `htree://${IRIS_APPS_OWNER_NPUB}/${IRIS_APPS_TREE_NAME}`;

export interface IrisToolkitLocationLike {
  protocol?: string;
  hostname?: string;
  port?: string;
  origin?: string;
  pathname?: string;
}

export interface IrisToolkitLink {
  href: string;
  target?: string;
  rel?: string;
}

function isWindowFramed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.top !== window;
  } catch {
    return true;
  }
}

export function resolveIrisToolkitLink(
  locationLike: IrisToolkitLocationLike | null | undefined =
    typeof window !== 'undefined' ? window.location : null,
  options: { isFramed?: boolean; openWebInNewTab?: boolean } = {},
): IrisToolkitLink {
  const openWebInNewTab = Boolean(options.openWebInNewTab);
  const isFramed = options.isFramed ?? isWindowFramed();

  if (!locationLike) {
    return openWebInNewTab
      ? { href: IRIS_TOOLKIT_WEB_URL, target: '_blank', rel: 'noopener' }
      : { href: IRIS_TOOLKIT_WEB_URL };
  }

  const protocol = (locationLike.protocol || 'https:').toLowerCase();
  const hostname = (locationLike.hostname || '').trim().toLowerCase();
  const port = locationLike.port ? `:${locationLike.port}` : '';
  const pathname = locationLike.pathname || '';

  if (protocol === 'htree:') {
    return { href: IRIS_APPS_HTREE_URL };
  }

  if (hostname.endsWith('.sites.iris.localhost')) {
    return {
      href: `${protocol}//sites.iris.localhost${port}/`,
      ...(isFramed ? { target: '_top' } : {}),
    };
  }

  if (hostname === 'iris.localhost' || hostname.endsWith('.iris.localhost')) {
    return {
      href: `${protocol}//${IRIS_APPS_TREE_NAME}.${IRIS_APPS_OWNER_NPUB}.iris.localhost${port}/`,
    };
  }

  if (hostname.endsWith('.hashtree.cc')) {
    return {
      href: IRIS_TOOLKIT_WEB_URL,
      ...(isFramed
        ? { target: '_top' }
        : openWebInNewTab
          ? { target: '_blank', rel: 'noopener' }
          : {}),
    };
  }

  if (
    locationLike.origin &&
    locationLike.origin !== 'null' &&
    /^\/(?:npub1[a-z0-9]+|nhash1[a-z0-9]+)\//i.test(pathname)
  ) {
    return {
      href: `${locationLike.origin}/${IRIS_APPS_OWNER_NPUB}/${IRIS_APPS_TREE_NAME}/index.html`,
    };
  }

  return openWebInNewTab
    ? { href: IRIS_TOOLKIT_WEB_URL, target: '_blank', rel: 'noopener' }
    : { href: IRIS_TOOLKIT_WEB_URL };
}
