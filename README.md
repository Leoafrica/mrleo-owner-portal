# MRLEO DIGITAL Owner Portal

Private owner-only management dashboard for `owner.mrleodigital.online`.

## Deployment
GitHub Actions deploys the static portal to GitHub Pages on every push to `main`.

In repository Settings → Pages, select **GitHub Actions** as the build and deployment source. Add the custom domain `owner.mrleodigital.online` in Pages settings and configure its DNS CNAME as instructed by GitHub.

## Authentication and authorization
- Uses the existing MRLEO DIGITAL Supabase Auth project.
- No public sign-up form is provided.
- Password and Google sign-in use existing Supabase Auth.
- Every dashboard request is checked by the `owner-portal-api` Edge Function.
- The Edge Function verifies the access token with Supabase Auth and checks the server-side `withdrawal_admins.role = owner` record.
- Never put the Supabase service-role key in this repository or browser code.

## Important
The portal is a first-stage owner dashboard. User management, admin/agent management, financial actions and audit logs must be added as separately authorized backend features before exposing those controls.
