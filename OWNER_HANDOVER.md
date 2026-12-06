# ShareHope Website — Owner Handover

Prepared: December 5, 2026  
Repository branch reviewed: `main`  
Repository commit reviewed: `9338dd751a585dbff37326dcd2f8448c86f6da1a`

## 1. What the owner is receiving

The ShareHope website is one GitHub repository containing two applications:

- `sharehope-frontend/` — public website and admin dashboard, built with Next.js and TypeScript.
- `sharehope-backend/` — API, authentication, CMS data, newsletter subscribers, donations, events, and other records, built with Spring Boot and PostgreSQL.

Production also depends on third-party accounts. Transferring only the GitHub repository is not enough; the owner must also receive or be added to Vercel, the backend/database host, Brevo, Stripe, PayPal, Google Cloud, the domain/DNS account, and optionally DeepL.

## 2. Code and source control

| Item | Location |
|---|---|
| GitHub repository | https://github.com/sharehopeforall/sharehope- |
| Main production branch | `main` |
| Frontend source | `sharehope-frontend/` |
| Backend source | `sharehope-backend/` |
| Automated verification | `.github/workflows/verify.yml` |

The GitHub workflow runs backend tests against PostgreSQL and runs frontend linting, a production build, and an npm dependency audit on every push and pull request.

Owner transfer steps:

1. Add the owner to the GitHub organization/repository with Admin access.
2. Confirm the owner can see repository Settings, Actions, branches, and security alerts.
3. Keep `main` protected and require the verification workflow before merging.
4. Do not send secrets through GitHub, email, or this document. Transfer them through each provider's team-access feature or a password manager.

## 3. Production architecture

```text
Visitor
  -> public website / admin dashboard (Next.js on Vercel)
  -> frontend server routes
  -> Spring Boot backend API
  -> PostgreSQL database

External services:
  Vercel Blob -> uploaded website media
  Brevo       -> newsletter contacts and welcome email
  Stripe      -> card donations and subscriptions
  PayPal      -> PayPal donations and subscriptions
  Google      -> admin Google sign-in
  DeepL       -> optional English-to-French CMS drafts
```

The expected public website URL in the code is https://www.sharehopeforall.org.

## 4. Vercel — frontend and media

The local Vercel metadata identifies project `sharehope`, rooted at `sharehope-frontend`, with Git remote `origin`.

The owner should be added to the Vercel team/project, then verify the GitHub connection, deployments from `main`, production and preview domains, Vercel Blob store, and environment variables.

Frontend/Vercel environment variables:

| Variable | Secret? | Purpose |
|---|---:|---|
| `BACKEND_URL` | No | Base URL of the Spring Boot API. |
| `APP_URL` | No | Public frontend URL used for payment return links. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL for sitemap and robots metadata. |
| `BLOB_READ_WRITE_TOKEN` | Yes | Vercel Blob upload/delete access. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | No | Google OAuth browser client ID. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Stripe browser publishable key. |
| `STRIPE_SECRET_KEY` | Yes | Stripe server API access. |
| `STRIPE_WEBHOOK_SECRET` | Yes | Validates Stripe webhooks. |
| `PAYPAL_CLIENT_ID` | No | PayPal application client ID. |
| `PAYPAL_CLIENT_SECRET` | Yes | PayPal server API access. |
| `PAYPAL_ENVIRONMENT` | No | `sandbox` or `live`. |
| `PAYMENT_INTERNAL_SECRET` | Yes | Shared frontend/backend payment secret; values must match. |
| `PUBLIC_FORM_INTERNAL_SECRET` | Yes | Shared frontend/backend form secret; values must match. |

`VERCEL_OIDC_TOKEN` may be created automatically. Do not copy it into documentation or Git.

## 5. Backend and PostgreSQL

The backend requires Java 21, Maven, and PostgreSQL. Flyway migrations in `sharehope-backend/src/main/resources/db/migration/` manage schema changes.

Backend environment variables:

| Variable | Secret? | Purpose |
|---|---:|---|
| `DB_HOST`, `DB_PORT`, `DB_NAME` | No | PostgreSQL location/database. |
| `DB_USERNAME`, `DB_PASSWORD` | Yes | PostgreSQL credentials. |
| `JWT_SECRET` | Yes | Signs admin authentication tokens. |
| `JWT_EXPIRATION_MINUTES` | No | Token lifetime; default 30 minutes. |
| `MFA_ENCRYPTION_SECRET` | Yes | Encrypts MFA data. Keep separate from JWT secret. |
| `GOOGLE_CLIENT_ID` | No | Must match the frontend Google client ID. |
| `CORS_ALLOWED_ORIGINS` | No | Comma-separated frontend origins. |
| `DEEPL_AUTH_KEY` | Yes | Optional DeepL API key. |
| `DEEPL_API_URL` | No | Optional DeepL endpoint override. |
| `PAYMENT_INTERNAL_SECRET` | Yes | Must match the frontend value. |
| `PUBLIC_FORM_INTERNAL_SECRET` | Yes | Must match the frontend value. |
| `BREVO_API_KEY` | Yes | Brevo Contacts and email API access. |
| `BREVO_LIST_ID` | No | Numeric Brevo contact-list ID. |
| `NEWSLETTER_UNSUBSCRIBE_SECRET` | Yes | Signs unsubscribe links. |
| `PUBLIC_SITE_URL` | No | Public site URL. |
| `ADMIN_NOTIFICATION_EMAIL` | No | Admin notification destination. |
| `NOTIFICATION_SENDER_EMAIL` | No | Verified Brevo sender. |
| `SUBMISSION_RETENTION_DAYS` | No | Closed-submission retention; default 730 days. |

Record the actual backend host, service name, API URL, database provider, backup policy, region, and billing owner in the final checklist. Those details are not stored in Git.

## 6. Brevo — newsletter

Newsletter signup flow:

1. The visitor submits first name, last name, email, and language.
2. The frontend forwards the request through `/api/newsletter` to the backend.
3. PostgreSQL stores the subscriber and is the local authoritative record.
4. The backend creates/updates the Brevo contact and supplies `FIRSTNAME`, `LASTNAME`, `LOCALE`, and `UNSUBSCRIBE_URL` attributes.
5. Brevo sends a bilingual welcome email.
6. Unsubscribing removes the subscriber from PostgreSQL and Brevo.

Owner transfer steps:

1. Add the owner as a Brevo user/admin; do not share a personal login.
2. Confirm the Brevo list ID and list name.
3. Confirm sender/domain authentication for `sharehopeforall.org` is healthy (SPF, DKIM, and Brevo-required DNS records).
4. Confirm `NOTIFICATION_SENDER_EMAIL` is verified.
5. Create a new production API key under the owner's control, update the backend, deploy, and revoke the old key.
6. Test one English and one French signup, welcome email, list membership, and unsubscribe.

A Brevo failure does not block local signup. A subscriber can exist in PostgreSQL even if Brevo sync fails, so compare the website subscriber count and Brevo list periodically.

## 7. Payments

### Stripe

- Add the owner using Stripe team roles.
- Verify publishable and secret keys use the same mode.
- Verify the production webhook endpoint and signing secret.
- Test a one-time donation, recurring donation, webhook recording, refund, and donor-management action.

### PayPal

- Add the owner to the PayPal Business/Developer account.
- Verify the production REST application and webhook configuration.
- Set `PAYPAL_ENVIRONMENT=live` only with live credentials.
- Test one-time and recurring donations.

A credential-like PayPal value appeared in the tracked `.env.example` during review. Even if it was only a sandbox credential or has since been removed, revoke/rotate the affected PayPal application credentials before handover because Git history may retain them.

## 8. Google, DeepL, domain, and DNS

- Add the owner to the Google Cloud project. Verify OAuth origins/redirects and that frontend/backend client IDs match.
- Transfer DeepL access and rotate its key if automatic French drafts are used; otherwise document it as unused.
- Add the owner to the registrar and DNS provider for `sharehopeforall.org`.
- Move domain renewal and billing contacts to the owner.
- Export the DNS zone before changes. Preserve Vercel, backend API, Google verification, and Brevo SPF/DKIM records.

## 9. Admin access

Give the owner a named ShareHope admin account, not another person's password. Confirm the owner can sign in, recover access, manage content/programs/events/blog/team/media, and view subscribers, donations, submissions, and registrations. Verify login and recovery before removing the current maintainer.

## 10. Secret-transfer and rotation plan

Do not paste secrets into this document. Prefer provider invitations; use a password manager with expiring access for standalone secrets.

1. Add and test owner accounts in every provider.
2. Rotate the exposed/possibly exposed PayPal credentials immediately.
3. Rotate Brevo, Stripe, PayPal, DeepL, database, and Blob credentials one service at a time, testing after each deploy.
4. Rotate JWT, MFA, payment-internal, public-form, and unsubscribe secrets in a coordinated maintenance window. Shared frontend/backend values must change together.
5. Revoke old keys and remove the former maintainer only after production checks pass.

Changing `JWT_SECRET` signs everyone out. Changing `NEWSLETTER_UNSUBSCRIBE_SECRET` invalidates existing unsubscribe links.

## 11. Final owner sign-off checklist

- [ ] GitHub organization owner/admin: ____________________
- [ ] Vercel team/project owner: ____________________
- [ ] Production frontend URL: ____________________
- [ ] Backend hosting provider and dashboard URL: ____________________
- [ ] Backend production service/API URL: ____________________
- [ ] PostgreSQL provider and dashboard URL: ____________________
- [ ] Database backup schedule and restore owner: ____________________
- [ ] Brevo owner, list name, and numeric list ID: ____________________
- [ ] Brevo verified sender address: ____________________
- [ ] Stripe owner and webhook endpoint: ____________________
- [ ] PayPal Business/Developer owner: ____________________
- [ ] Google Cloud project name/ID: ____________________
- [ ] Domain registrar and DNS provider: ____________________
- [ ] Domain renewal date and billing owner: ____________________
- [ ] DeepL owner or “not used”: ____________________
- [ ] Owner admin-dashboard account tested
- [ ] English and French newsletter signup/unsubscribe tested
- [ ] One-time and recurring Stripe flows tested
- [ ] One-time and recurring PayPal flows tested
- [ ] Database backup and restore procedure tested
- [ ] All old credentials revoked after successful transfer

## 12. Local development

Backend:

```bash
cd sharehope-backend
cp .env.example .env
docker compose up -d
./mvnw spring-boot:run
```

Frontend, in another terminal:

```bash
cd sharehope-frontend
cp .env.example .env.local
npm install
npm run dev
```

Local frontend is `http://localhost:3000`, backend is `http://localhost:8080`, and PostgreSQL uses host port `5433` by default.

Release verification:

```bash
cd sharehope-backend && ./mvnw test
cd ../sharehope-frontend && npm run lint && npm run build -- --webpack
```

## 13. Ownership acceptance

Owner name: ____________________  
Date: ____________________  
Owner confirms access to GitHub, hosting, database, Brevo, payments, Google Cloud, domain/DNS, and the ShareHope admin dashboard: ____________________
