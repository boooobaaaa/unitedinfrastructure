# Staff Hub: First-Time Setup

The Staff Hub has one Supabase function, `hub`. Your LMS functions (`auth`, `progress`) and the StaffCodes table stay as they are.

## 1. Put The Site On GitHub
1. Create a **public** repo, for example `hub`.
2. Upload everything inside the zip to it.
3. Repo **Settings > Pages**: Source **Deploy from a branch**, Branch **main**, folder **/ (root)**, then **Save**. Your address is `https://boooobaaaa.github.io/hub`.

## 2. Add Two Secrets In Supabase
Same project as the LMS. **Edge Functions > Secrets**, add:

| Name | Value |
|---|---|
| `HUB_FRONTEND_URL` | your site address, for example `https://boooobaaaa.github.io/hub` |
| `HUB_REPO` | owner/repo, for example `boooobaaaa/hub` |

The Roblox, Firebase and `APP_SECRET` secrets from the LMS are reused. Don't change them.

## 3. Deploy The Function
1. **Edge Functions > Deploy a new function > Via Editor**. Name it exactly `hub`.
2. Replace the sample code with everything in `supabase/functions/hub/index.ts`, then **Deploy**.
3. Open the function's settings, turn **Verify JWT** OFF, and save.

## 4. Allow The New Login Address In Roblox
1. Go to create.roblox.com > **OAuth 2.0 Apps** and open the app the LMS uses.
2. Under **Redirect URLs**, **add** this one and keep the LMS one:
   `https://mhnzmjprbktbijjrwfnj.supabase.co/functions/v1/hub`
3. Save.

### While Roblox Reviews It
Add a secret `HUB_SKIP_ROBLOX` with your StaffCodes username (several: separate with commas). Those people log in with just their password. **Delete the secret once Roblox approves the redirect.**

## 5. Connect The Console
1. On GitHub, create a fine-grained token for just this repo with **Contents: Read and write**.
2. Open `admin.html` on your site. The password starts out the same as the LMS console.
3. **Publishing & Settings**: paste the token and check Owner and Repo.

## Later Updates
Later zips leave out `content.json` and `security.json`, so they never overwrite what you published.
