# graywolf-radar
Gray-Wolf Radar: an Android dashboard for Wi-Fi, cell signal, data use and battery power, with itemized receipts.

## Website

The static website can be published from the repository root with GitHub Pages. To preview it locally, run `python3 -m http.server` from the repository root and visit `http://localhost:8000/`. The plans and download availability checks need HTTP and will not work reliably from a `file://` URL.

Before launch:

- Add the release APK at the repository root as `graywolf-radar.apk`. The home page shows “Coming soon” only when the server returns 404; other check failures show a retry message.
- Edit `plans.json` to set each plan's name, description, price, and HTTPS payment link. Checkout is offered only when a price and a valid HTTPS payment link are both present. Otherwise the plan offers “Contact us”.
- Provide customers with a way to contact you outside this site until contact details are ready to publish.
