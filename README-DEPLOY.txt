MINI GAMES ARENA - CLOUD DEPLOYMENT STARTER

1. Create a free Supabase project at https://supabase.com.
2. Open SQL Editor and run supabase-schema.sql once.
3. In Supabase Project Settings / API, copy Project URL and PUBLISHABLE key (sb_publishable_...).
4. Edit supabase-config.js. NEVER paste a secret or service_role key into a website file.
5. In Supabase Authentication / URL Configuration, set Site URL to your final GitHub Pages URL and add the same URL plus profile.html to Redirect URLs as needed.
6. In Supabase Authentication, enable email/password and email confirmation.
7. Create a public GitHub repository, upload all files to the root.
8. Settings > Pages > Deploy from branch > main > /(root) > Save.
9. Open the GitHub Pages URL, go to Player Profile, register and verify email, sign in, create nickname/avatar.
10. Play chess and abacus; revisit Player Profile and Leaderboard to check progress.

IMPORTANT: This is a prototype. The website is public, but pages redirect to login if not authenticated. Static HTML and JS remain publicly downloadable. The leaderboard is not cheat-proof because results are submitted from the browser. Do not launch competitive rankings or collect children's personal data without parental consent, appropriate privacy review, moderation and server-side game validation. Existing local profile data is not automatically migrated.

Supabase Free projects may pause after inactivity. This package requires internet access and working Supabase configuration.
