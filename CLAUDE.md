# Petto website

- This repo is the Petto marketing website. The live site is built from `public/` and deployed by Cloudflare on every push to `main`.
- After every change I approve: run `npx wrangler dev` and check the changed pages, then `git add`, commit with a clear message describing the change, and `git push` to `main`.
- Never push if a page is broken or shows console errors.
- Never commit the `petto-website-source/` folder (it is in `.gitignore`).
