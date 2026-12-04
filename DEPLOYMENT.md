The approved products use the mobile renderer on all browsers. Ethereal uses
`ethereal-film-09` in development and production. Comparison controls are
development-only.

The 4 December release request promotes the 17 November DEV iteration for testing
through the LIVE test theme: mirrored camera, face beauty in all product families,
lower cheek placement, updated Flush/Bronzer colors, diffuse Blush nose application,
and the brighter, thinner Lip Bloom material with camera texture resize handling.
It retains the existing lip tracker and the stronger Lipstick pigment validated by
Alex. Visual acceptance remains open in [BACKLOG.md](BACKLOG.md); deploying this
backend does not publish the Shopify theme.

Shopify has two unpublished test themes with distinct iframe destinations:

| Theme | ID | Script | Iframe base |
| --- | --- | --- | --- |
| DEV_Idony_Try-On | 189213442385 | `app/product.liquid` | `https://idonytryon.eu.ngrok.io/tryon` |
| Live_Idony Try-On | 194818965841 | `shopify/tryon-live-script.liquid` | `https://tryon.idonycosmetics.com/tryon` |

The script blocks are identical except for `TRYON_IFRAME_BASE`. The DEV theme
uses the local development server through ngrok. The LIVE test theme uses the
production build on Google Cloud. Neither theme is published by this workflow.

Cloud Run project/service: `idony-tryon`; region: `europe-west1`. The custom
domain `tryon.idonycosmetics.com` maps to this service. The main Shopify domain
`www.idonycosmetics.com` is separate.

Validate the production build and renderer checks, then commit and push. Build
the committed source as a no-traffic candidate first:

```bash
bash scripts/deploy-shopify-preview.sh
```

The script exports committed source, inherits runtime Shopify variables and
excludes local environment files and camera captures. Its `shopify-preview` tag
is an internal verification URL, not the destination used by the Shopify LIVE
theme. After verifying the candidate, promote the exact revision to the custom
domain:

```bash
gcloud run services update-traffic idony-tryon --project idony-tryon --region europe-west1 --to-revisions=REVISION_NAME=100 --quiet
```

This updates the backend behind the custom domain. Publishing a Shopify theme
remains a separate step controlled by the store owner. Roll back by assigning
100 percent to the previous revision recorded in the deployment traffic snapshot.

## Verified LIVE test release · 4 December 2026

- Runtime source commit: `ea1c1cd068b29a8ca90c41b3868ac83da6a38a09`.
- Serving revision (100%): `idony-tryon-preview-ea1c1cd068b2`.
- Previous revision for rollback: `idony-tryon-preview-abc7bf07114b`.
- Cloud Build: `4b38161b-e5ae-41c0-8dff-fc29fed522c6` (`europe-west1`).
- Container image digest: `sha256:8956a05da5e37c851890afb6e8777587a5f80be7a4bcfcfff7774b916a352557`.
- Custom domain and candidate both serve `page-b8e1f0bc6f19b2cd.js`, SHA256
  `0cfe684a3d5c1c4059aae4649292cc27d198fb02706ff6b2799fd6f92665b91a`.
- Webpack production build, TypeScript and 17 renderer checks passed. All 12
  Shopify variants resolved to the requested shade through both candidate and
  custom domain. Camera/makeup appearance still requires the visual review.
- No Shopify theme was published in this deployment.
