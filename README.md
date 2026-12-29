# Movie-Gala

A WeChat Mini Program for browsing movies, reading film news and trying a simulated checkout.

Search for a film, open its details and add it to the cart. The cart stores movie identifiers locally. Checkout simulates a purchase without processing a payment or granting streaming rights. Other pages display cinema locations, reviews and RSS news.

## Preview in WeChat DevTools

1. Import the directory containing `project.config.json` and `app.json` using your development AppID.
2. Copy `config.example.js` to the ignored `config.local.js` at the project root. Supply an OMDb-compatible endpoint in `API_BASE`, a development API key in `KEY` and RSS URLs in `FEED1`, `FEED2` and `FEED3`.
3. Configure the relevant request and web-view domains for your Mini Program. Compile and test search, cart persistence and news links separately.

The client reads its configuration directly. Ignoring the local file keeps it out of Git, but packaged client values remain visible to users. Avoid embedding privileged credentials.

## Exploring the Mini Program

| Flow | Pages and helpers | What to try |
| --- | --- | --- |
| Discover | `home`, `results`, `details` | Search for a title, open a result and inspect its full plot. |
| Cart | `cart`, `utils/storage.js` | Add a film, leave the page, reopen the cart and remove the item. |
| Review | `auth`, `review` | Open a film with a valid identifier. The review screen checks for a locally signed-in user. |
| News | `news`, `webview` | Refresh the feeds and follow an article link. |
| Cinemas | `map`, `utils/cinemas.js` | Compare map markers with the cinema information bundled with the project. |

## Data and network boundaries

`app.json` registers the pages. The API helper in `utils/api.js` constructs search requests, retrieves a film by its IMDb identifier and parses RSS responses. Search results and full movie details use different response shapes. An empty result list can occur even if a separate details request works.

The cart stores identifiers in WeChat local storage. To display the cart, the app requests details for those identifiers. This means a saved cart can survive a restart while its movie details remain unavailable during a network failure. Purchases, reviews and sign-in state also use local storage. Do not rely on them for cross-device synchronization.

## Troubleshooting

- **No search results** — Check that the endpoint accepts OMDb-style search parameters and that the development key is valid for it.
- **News loads but links fail** — Check the article host separately from the RSS host. Loading a feed and opening a web view use different domain settings.
- **Review page returns to the previous screen** — Start from a movie detail page so that a movie ID is available, then check local sign-in.
- **Checkout testing** — Use fictional data. The purchase flow is a local simulation and creates no real entitlement.
