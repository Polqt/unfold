# Launch note

**Unfold: the world, disassembled.**

Your heart opens and shuts four valves on every beat, and no muscle pulls them open.
Most of the air that enters a jet engine never meets the flame.
Your pen hides a ball about a millimetre wide.

Unfold lets you take these things apart in your browser.
Pull the slider and an object opens along the lines it was built on.
Choose a part to learn what it does, how it is made and what breaks it.
Then put it all back together.

There are 255 objects, nine of them covered in depth, free, with sources and without an account: https://unfold-world.pages.dev

# Backlog

Opened since the first release: human heart, human eye, turbofan engine, processor and cooler, suspension bridge, dovetail drawer.

Next exhibits, in order: compound microscope, MRI scanner, below-knee prosthesis, high-rise foundation and core, human brain.
None was started, so that these six could be finished.
Chemistry, physics, manufacturing and road or rail transport have light models but no in-depth exhibit yet.

Improvements:

1. Have a specialist review each exhibit, the heart and the eye first.
2. Replace general references with manufacturer documents and standards where they exist.
3. Test on real phones and with real screen reader users.
4. Check the light models against sources better than the one article each cites.

# Moving to an own domain

1. Buy the domain. At [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) the nameservers are already right. Bought elsewhere, add it to Cloudflare as a site and point its nameservers there.
2. In the Cloudflare dashboard open **Workers & Pages**, the project, **Custom domains**, and add the domain.
3. Change `site` in `astro.config.mjs`. The sitemap, the canonical addresses and the share pictures follow it. Change the links in `README.md` and in this file.
4. Build and deploy.
5. Under **Bulk Redirects**, send `unfold-world.pages.dev` to the new domain with status 301, keeping the path and the query, so that shared links still work ([Cloudflare's steps](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/)).
