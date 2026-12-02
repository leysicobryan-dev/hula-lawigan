# Hula-Lawigan with accounts, weekly ranking and community

## 1. Create the database (free, about 5 minutes)
1. Sign up at https://supabase.com and create a new project.
2. Open **SQL Editor > New query**, paste everything from `supabase.sql`, and press **Run**.
3. Open **Project Settings > API**. Copy the **Project URL** and the **anon public** key.
4. Paste both into `js/config.js`.
5. Optional but recommended for testing: **Authentication > Providers > Email**, turn off "Confirm email" so new players can log in at once. Leave it on if you want email verification.
6. **Authentication > URL Configuration**: set **Site URL** to the address where you host the site (needed for password-reset emails).

## 2. Put the site online (free)
Upload this whole folder to Netlify (drag and drop at app.netlify.com/drop), GitHub Pages or Vercel.
The site must be opened from a web address. Logging in will not work from a file on your computer.
To test locally: run `python3 -m http.server 8000` in this folder and open http://localhost:8000.

## 3. Seal images
Put images in `seals/` named by province slug (for example `bohol.png`) and list the file names in `seals/manifest.json`:
`{ "files": ["bohol.png", "cebu.png"] }`

## Moderation
Open Supabase > Table Editor > `posts` and delete any row. Players can delete their own posts only.

## Known limits
- Scores are calculated in the player's browser, so a determined player could submit a false score. Fine for a school project, not for prizes.
- No rate limit on posting. Add one in Supabase if the site becomes public and busy.
