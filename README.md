# accts.org

The static site lives in `public/`. Edit the HTML or replace the relevant
documents and images there. Check the diff and site links before publishing.
Everything in the published directory is public, including unlinked files.

## Cloudflare Pages

- Git integration, production branch: `main`
- Framework: None
- Build command: `exit 0`
- Output directory: `public`
- Custom hostnames: `accts.org`, `www.accts.org`

Keep `_headers`, `_redirects`, and `404.html` at the top of the public directory.
Keep individual assets below 25 MiB. Do not put backups, server code, keys,
DNS exports or internal notes here. Use individual logins and MFA.

For a bad release, restore a verified deployment in Pages, then revert the
offending change in Git so the next deployment does not bring it back.
