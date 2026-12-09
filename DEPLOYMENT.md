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

## Verified Ethereal mouth correction · 7 December 2026

- Runtime source commit: `d7448804cfd11a72d95a6a9941eeaa0e8ca14620`.
- Serving revision (100%): `idony-tryon-preview-d7448804cfd1`.
- Previous revision for rollback: `idony-tryon-preview-ea1c1cd068b2`.
- Cloud Build: `74cafba2-f181-4431-a386-8e8a6f998b14` (`europe-west1`), successful.
- Container image digest: `sha256:c84dc6e4ac2475bae80be263f48b543b9c0a74bf9a9da7afddfbcf56dbd104d1`.
- Custom domain and candidate both serve `page-9f340183e870313d.js`, SHA256
  `dfc8bfd4819afba8e229ca2ffb4d47d168df3e09477291a45b84f71dd724a89f`.
- The bundle contains the real lip contour protection; `ethereal-film-09`
  remains unchanged. Five renderer/geometry checks, the offline WebGL mouth
  regression and a clean Webpack production build with TypeScript passed.
- All 12 Shopify variants resolved to the requested shade through candidate and
  custom domain. Final appearance still requires the visual mobile review.
- Traffic snapshots: `/tmp/idony-preview.G8hJdq`. Private camera fixtures and
  review HTML were not included in the source archive. No Shopify theme was published.

Alex then requested that the remaining products be corrected and tested one at a
time in DEV, with a combined deployment after those corrections. This request
arrived just after the Ethereal release completed. Do not deploy further
intermediate corrections during that review cycle.

## Combined December marketing review · 9 December 2026

- Runtime source commit: `c73cc762b882`.
- Serving revision (100%): `idony-tryon-preview-c73cc762b882`.
- Previous revision for rollback: `idony-tryon-preview-d7448804cfd1`.
- Cloud Build: `c08ab2a2-ee75-4b94-871b-080a7edd23a8` (`europe-west1`), successful.
- Container image digest: `sha256:67d722a163fe0ae61b05d90deb14f58a25caa42662f25b924f02b34aa6a87967`.
- Candidate and public domain both serve `page-bf1947fd0d52ce79.js`, SHA256
  `fb465ac192c657474a561c31fe65a8b7a1eb2d4b92d06a1d7844ba72ac953151`.
- All 12 Shopify variants resolved to the exact requested shade in DEV,
  candidate and LIVE. Local frame comparisons, renderer checks and a clean
  Webpack/TypeScript build passed. Mobile visual acceptance remains open.
- Traffic snapshots: `/tmp/idony-preview.bqcbyg`. No Shopify theme was published.
