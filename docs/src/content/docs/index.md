---
title: Introduction
description: A Starlight plugin that links glossary terms at build time and shows their definition in a popover.
---

This site demonstrates [starlight-static-glossary](https://github.com/ElfenB/starlight-static-glossary), a plugin for Starlight, the documentation theme for Astro.

Terms from the site's glossary are underlined wherever they appear. Hover over or focus a term to see its definition in a popover, or click it to open the [glossary page](glossary/).

Try it here: this site is built by a static site generator from Markdown files. The links are added at build time, so they are part of the HTML and also work without JavaScript.

## How it works

1. You list your terms and their definitions in a JSON file.
2. While Astro builds the site, the plugin finds every mention of a term in your Markdown and MDX pages and links it to the glossary.
3. The plugin generates the glossary page for every locale of your site.
4. In the browser, a small script loads the definitions on the first hover and shows them in a popover.

The [examples](examples/publishing/) show more terms in a longer text. To use the plugin in your own site, follow the setup in the [README](https://github.com/ElfenB/starlight-static-glossary#setup).
