type ExportedManifest = {
  start_url?: string;
  scope?: string;
};

// The props of `AppServiceWorker` in the page's React payload, where quotes
// are escaped.
const registrationPattern =
  /\\*"scriptUrl\\*":\\*"([^"\\]+)\\*",\\*"scope\\*":\\*"([^"\\]+)/;

function readRegistration(html: string) {
  const match = html.match(registrationPattern);

  return {
    scriptUrl: match?.[1],
    scope: match?.[2],
  };
}

/**
 * What a static export registers or declares outside the path it is served
 * under. `publicBasePath` is `/`, or `/<repository>/` on GitHub Pages, where
 * everything above it belongs to other sites.
 */
export function findPathsOutsideBasePath(input: {
  publicBasePath: string;
  /** An exported page. */
  html: string;
  /** The exported `manifest.webmanifest`. */
  manifest: ExportedManifest;
  /** Whether the export has a file at this path, relative to its root. */
  hasFile: (relativePath: string) => boolean;
}): string[] {
  const { publicBasePath, html, manifest, hasFile } = input;
  const failures: string[] = [];
  const { scriptUrl, scope } = readRegistration(html);

  if (!scriptUrl || !scope) {
    failures.push(
      'the page does not say which service worker it registers (scriptUrl and scope of AppServiceWorker)',
    );
  } else {
    if (scope !== publicBasePath) {
      failures.push(
        `service worker scope is ${scope}, expected ${publicBasePath}`,
      );
    }

    if (!scriptUrl.startsWith(publicBasePath)) {
      failures.push(
        `service worker script ${scriptUrl} is outside ${publicBasePath}`,
      );
    } else if (!hasFile(scriptUrl.slice(publicBasePath.length))) {
      failures.push(`service worker script ${scriptUrl} is not in the export`);
    }
  }

  for (const key of ['start_url', 'scope'] as const) {
    const value = manifest[key];

    if (!value?.startsWith(publicBasePath)) {
      failures.push(
        `manifest ${key} is ${value ?? 'missing'}, expected a path under ${publicBasePath}`,
      );
    }
  }

  return failures;
}
