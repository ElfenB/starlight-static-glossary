---
title: Publishing docs
description: An example article with many glossary terms.
---

This page is an ordinary documentation article. None of the links to the glossary were written by hand.

## Writing

Each page is a Markdown file. The frontmatter at the top sets the title and description, and the rest of the file is the content. If a page needs interactive elements, write it in MDX instead and add a component, such as tabs or a card.

## Building

At build time, the static site generator turns every page into plain HTML. Starlight also runs Pagefind, so the site gets a search index without a server. If the site has more than one locale, each locale gets its own set of pages and its own glossary page.

An SSG does all of this work once, before anyone visits the site.

## Hosting on a CDN

The finished pages are files, so any web server can host them. Most sites put them behind a CDN: a Content Delivery Network keeps copies close to the readers, so pages load quickly everywhere.

## Matching rules

Terms are matched as whole words, with an optional plural suffix: "components" links to _component_, and "CDNs" links to _CDN_. The first letter may be upper- or lowercase, so a term at the start of a sentence is found too:

Markdown files are easy to review. Popovers only show a definition; the glossary page lists them all.

Terms in inline code such as `Markdown`, in headings like the one of the hosting section above, and inside existing links such as [the Markdown specification](https://commonmark.org) are not linked. Neither are code blocks:

```md
Code blocks mention Markdown and MDX, but stay untouched.
```
