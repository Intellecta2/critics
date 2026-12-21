# How Critics grew and what to build next

## The original idea

The early React prototypes centered discovery on a Critics meter, a featured movie, poster shelves and a personal list. The Git history shows the move to Firebase accounts, MongoDB catalog data, a broader IMDb-derived collection, poster repairs, and finally trailer routing. Those choices give Critics an identity and a catalog worth keeping. The earlier Play action also pointed different movies at the same demonstration stream. A viewer could pick a specific film and receive unrelated footage.

The blank homepage had multiple causes. Render could start listening before connecting to Atlas. An absent outbound range prevented some connections. The database URI could select the default database with four demonstration records, while the intended catalog lived in the critics database. A failed request left the viewer with navigation and an empty page. The current API selects the catalog explicitly, retries connections, and reports readiness. The frontend immediately renders a dated-in-code snapshot with stable title IDs and refreshes it from the API. A failed refresh offers retry.

## The viewing experience

| Viewer decision | How Critics handles it |
| --- | --- |
| What can I watch now? | Watch lists complete films. Home separates features and shorts. Search includes the trailer catalog. |
| Is this the movie I picked? | Each playable record has an approved publisher or a Blender source and license. Atlas supplies discovery metadata. Its old stream fields are excluded. |
| What might I like next? | A content-based recommender weights genres, filmmakers, cast and language by their frequency in the catalog. It combines saved titles and viewing fractions into a preference vector, then ranks unseen playable films by similarity. A new viewer starts with curated shelves. |
| Can I finish later? | Native video events and the official YouTube player API record progress. Each profile can resume on the same device. |
| Which quality will I see? | Direct files have a known resolution. Adaptive streams depend on the source, device and connection. YouTube manages its quality selector. |

Scores on the original records are historical catalog values. In 41 of the 60 records the Critics percentage equals ten times the imported IMDb score. Treat these as discovery metadata. An editorial scoring product needs named reviewers or licensed feeds, source dates, a documented formula and correction history.

## What the reference services teach

**Prime Video.** Its public interface separates browsing from ways to watch. Its provider platform reviews supplied titles for subscription, rental, purchase and ad-supported offers. For Critics, record the publisher, allowed delivery method, territory, dates and playback source before adding a commercial master. A search result or poster is useful for discovery and does not itself supply a movie. [Prime Video](https://www.primevideo.com/) · [Amazon provider licensing guide](https://videocentral.amazon.com/support/licensing-consideration-and-title-review?language=en_US)

**Free streaming portals.** The supplied Movies2Watch homepage advertises keyword search, genre discovery, captions and immediate guest access. Its public claims do not establish who controls its sources, how its backend works, or whether its catalog and quality figures are accurate. EUIPO describes ad-funded portals that link out to streams and documents risks associated with some advertising. Critics uses guest playback and clear availability labels, with sources traceable to publishers. [EUIPO streaming portal research, section 3.2](https://euipo.europa.eu/tunnel-web/secure/webdav/guest/document_library/observatory/documents/reports/2024_online_copyright_infringement/2024_online_copyright_infringement_in_the_EU_FullR_en.pdf)

**Small-catalog personalization.** A content-based model can recommend newly added films using metadata even before those titles accumulate view counts. This suits a library where collaborative data is sparse. The current model runs in the browser without an external AI account. Evaluate starts and completions per recommendation impression before investing in a cross-user model. [Google Research on content-based recommendations](https://research.google/pubs/content-based-related-video-recommendations/)

## Operations and next investments

1. Expand feature-length programming through creators and distributors. For every deal, record the media and artwork grants, attribution, audio languages, subtitle assets, delivery window, territories and takedown contact. Recheck embedded sources periodically. Prioritize genres with search demand and few playable matches.
2. Measure successful starts, time to first frame, stalls, completion and return visits with privacy-conscious instrumentation. Current recommendation relevance has functional tests. Audience impact still needs viewing data.
3. Introduce premium quality title by title. Acquire a native master, inspect its frame size, bit depth, color and audio, and generate an adaptive bitrate ladder with captions. Serve segments from object storage and a CDN. Record available variants and inspect playback on phones, TVs and slow connections. Publish UHD labels only for verified variants. Assess 8K after native source supply, compatible devices and delivery cost justify it. [Apple on multivariant streaming](https://developer.apple.com/documentation/http-live-streaming/creating-a-multivariant-playlist)
4. Before selling access, add the rights and entitlement checks required by each distributor, backups with tested restore procedures, monitoring and playback support. A public YouTube embed continues to use the publisher's distribution settings. [YouTube player behavior and errors](https://developers.google.com/youtube/iframe_api_reference)
