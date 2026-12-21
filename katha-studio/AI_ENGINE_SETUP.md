# KATHA STUDIO AI — real video engine setup

The GitHub Pages website is only the front end. Real AI animation needs a separate secure server and a video-generation provider. This folder includes a Cloudflare Worker proxy template for Runway Dev.

## Important before enabling generation
- Runway Dev currently requires a developer account and prepaid credits; its setup guide says the minimum initial credit purchase is $10. This is not an unlimited-free service.
- Ask a parent/guardian to review provider terms, age requirements, and any payment before creating or funding an account.
- Never paste an API key into this website, GitHub source, or a chat. Store it only as a Worker secret named `RUNWAY_API_KEY`.
- The current Worker creates a 5-second image-to-video task per uploaded image. It does not yet combine multiple clips into one finished long video or generate narration/music.

## Deploy the secure proxy
1. Create a Cloudflare Worker project (a parent/guardian should supervise account setup).
2. Copy `worker.js` into the Worker editor and deploy it.
3. In Worker Settings → Variables and Secrets, add a secret named `RUNWAY_API_KEY` with the provider key. Do not expose it as a public variable.
4. In the KATHA Studio website, enter the deployed Worker URL in the API endpoint setting (once that setting is added to the UI).
5. Test with one small image first. Each completed generation may use credits.

## Provider documentation
- API quickstart: https://docs.dev.runwayml.com/guides/using-the-api/
- API pricing: https://docs.dev.runwayml.com/guides/pricing/
- API reference: https://docs.dev.runwayml.com/api/

This template is a starting integration, not a claim that the live website already has an active generation engine.
