# Release verification

- Run both packages' tests and the Vite production build.
- Verify the Vercel homepage, Render readiness and all original Atlas IDs through the same-origin API.
- Check one complete publisher movie, one open film, a trailer and an unavailable embed. Confirm the fallback link reaches the publisher.
- On a phone-sized viewport, filter Watch by genre, save a film, play it and refresh. Check Resume, Continue Watching and My List.
- Test account sign-in and watchlist sync using a test Firebase account on two devices.
- Check media availability from the target viewer regions. YouTube status and publisher policies may change after a release.
