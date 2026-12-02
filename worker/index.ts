/**
 * Cloudflare serves every file in dist/ without running this code, so this Worker
 * only sees the requests that match no file. It serves unlisted files: documents
 * shared by link that are not part of the site or of this repository. Each one is
 * stored in the UNLISTED KV namespace under a hard-to-guess key and served at
 * https://rodrigogameiro.com/<key>. Nothing on the site links to them, and search
 * engines are asked not to index them. Every other request gets the 404 page.
 *
 * To add or replace a file (keys are lowercase):
 *
 *   npx wrangler kv key put --binding UNLISTED --remote <key> --path <file> \
 *     --metadata '{"contentType":"application/pdf","filename":"<name>.pdf"}'
 */

/** Stored as the metadata of each file's KV entry. */
interface UnlistedFile {
  /** Media type, such as `application/pdf`. */
  contentType: string;
  /** Name offered when the file is saved: printable ASCII, without quotes or backslashes. */
  filename?: string;
}

/** `/<key>` or `/<key>/`. A key is letters and digits in groups joined by single hyphens. */
const KEY_PATH = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/i;

/** Shorter paths, such as `/about`, are never looked up. */
const MIN_KEY_LENGTH = 8;
const MAX_KEY_LENGTH = 64;

/**
 * Response headers of unlisted files. Cloudflare applies public/_headers only to
 * static assets, so its security headers are repeated here: keep the two in step.
 */
const FILE_HEADERS: Record<string, string> = {
  // Out of search results and shared caches; browsers check for a newer version
  // each time the file is opened.
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'private, no-cache',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

export default {
  async fetch(request, env) {
    return (await unlistedFile(request, env.UNLISTED)) ?? env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;

/** The unlisted file that the request asks for, or null if there is none. */
async function unlistedFile(request: Request, files: KVNamespace): Promise<Response | null> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;

  const key = KEY_PATH.exec(new URL(request.url).pathname)?.[1]?.toLowerCase();
  if (key === undefined || key.length < MIN_KEY_LENGTH || key.length > MAX_KEY_LENGTH) {
    return null;
  }

  const { value, metadata } = await files.getWithMetadata<UnlistedFile>(key, 'arrayBuffer');
  if (value === null || typeof metadata?.contentType !== 'string') return null;

  const headers = new Headers(FILE_HEADERS);
  headers.set('Content-Type', metadata.contentType);
  headers.set('Content-Disposition', contentDisposition(metadata.filename));
  return new Response(value, { headers });
}

/** Shown in the browser rather than downloaded, under its name when it can be quoted as is. */
function contentDisposition(filename: string | undefined): string {
  return filename !== undefined && /^[ -~]+$/.test(filename) && !/["\\]/.test(filename)
    ? `inline; filename="${filename}"`
    : 'inline';
}
