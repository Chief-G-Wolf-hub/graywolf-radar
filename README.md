# graywolf-radar
Gray-Wolf Radar: an Android dashboard for Wi-Fi, cell signal, data use and battery power, with itemized receipts.

## Website

The static website can be published from the repository root with GitHub Pages. To preview it locally, run `python3 -m http.server --bind 127.0.0.1` from the repository root and visit `http://127.0.0.1:8000/`. The plans and download availability checks need HTTP and will not work reliably from a `file://` URL.

Before launch:

- Add the release APK at the repository root as `graywolf-radar.apk`. The home page shows “Coming soon” only when the server returns 404; other check failures show a retry message.
- Edit `plans.json` to set each plan's name, description, price, and HTTPS payment link. Checkout is offered only when a price and a valid HTTPS payment link are both present. Otherwise the plan offers “Contact us”.
- Before launch, replace the plain-text contact notice in `plans.html` with an anchor pointing to an owner-approved public contact channel (an HTTPS contact page or a verified public email address). Verify the link works, uses no private details, and is reachable for every plan without checkout. Until a channel is approved, retain the plain-text “Contact us” placeholder; do not invent an address.
