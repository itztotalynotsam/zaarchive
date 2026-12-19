---
title: "Cookie Consent — From technical necessity to EU regulation"
description: "How web cookies evolved from simple session helpers to tracking mechanisms, and how GDPR and ePrivacy directives reshaped the banners that now decorate every website."
category: "geography"
tags: [Cookies, GDPR, ePrivacy, Tracking, Privacy, Regulation, Web Standards]
type: "article"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - orange-slovakia
infobox:
  title: "Cookie timeline"
  fields:
    - label: "Netscape innovation"
      value: "1994 — session cookies introduced"
    - label: "RFC 2965"
      value: "2000 — HTTP state management"
    - label: "EU ePrivacy Directive"
      value: "2002 (updated 2009, 2011, 2018/1169)"
    - label: "GDPR effective"
      value: "2018‑05‑25"
references:
  - title: "HTTP Cookies — Wikipedia"
    url: "https://en.wikipedia.org/wiki/HTTP_cookie"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
  - title: "ePrivacy Directive — European Commission"
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32002L0009"
    publisher: "European Union"
    accessed: "2026-12-19"
---
If you use the web, you've clicked "Accept All" or "Reject All" on a cookie banner more times than you can count. But the modern cookie consent screen is a relatively recent development — and its proliferation is directly tied to European regulation rather than technical necessity.

## What cookies actually do

Cookies were invented by Netscape in 1994 as a way for web servers to remember state across stateless HTTP requests. First‑party cookies — set by the domain the user is visiting — enabled things like shopping carts, login sessions and language preferences. Third‑party cookies — set by a different domain than the one shown in the address bar — enabled cross‑site tracking, allowing advertisers to build profiles of a user's browsing habits across many websites.

From a technical standpoint, first‑party cookies are harmless and essential for anything that remembers who you are on a site you control. Third‑party cookies, however, became the backbone of the advertising ecosystem, powering retargeting, frequency capping and audience segmentation across the web.

## The privacy turning point

As advertising grew more sophisticated, so did privacy concerns. Users had little visibility or control over which entities were tracking them, and the data collected often included sensitive information without consent. By the 2010s, the imbalance between free content (funded by ad tracking) and user privacy had become a major point of contention.

The European Union led the regulatory response with a series of directives and regulations that fundamentally changed how cookies can be used.

## EU ePrivacy Directive

The ePrivacy Directive, first adopted in 2002 and updated in 2009 and 2018, specifically addresses privacy in electronic communications. The 2018 revision (Directive 2002/58/EC as amended by 2018/1169) required that storing or accessing information on a user's device — which effectively means most cookies — requires the user's informed consent. Consent must be "freely given, specific, informed and unambiguous."

In practice, this meant that websites could no longer silently set third‑party tracking cookies. They had to show a banner, explain what cookies were being set, and give users a real choice to accept or reject them.

## GDPR and the consent standard

The General Data Protection Regulation (GDPR), effective May 25, 2018, strengthened the consent standard further. Under GDPR, consent must be as easy to withdraw as it is to give — "granular" and "unbundled." Pre‑ticked boxes, assumed consent, and take-it-or-leave-it dropdowns were ruled insufficient. This is why many cookie banners now present a two‑button choice ("Accept All" / "Reject All") or a detailed slider allowing users to select which categories of cookies (necessary, preferences, statistics, marketing) they allow.

## The current landscape

Today, cookie banners are ubiquitous, but they're also a source of frustration. Studies have found that many sites employ "dark patterns" — such as making "Accept" prominent and "Reject" small or well‑hidden — which may violate GDPR's consent requirements. Browser vendors are responding: Apple's Safari blocks third‑party cookies by default, Mozilla's Firefox offers Total Cookie Protection, and Google Chrome (which historically supported third‑party cookies) announced a phased deprecation starting in 2024 (though the timeline has shifted multiple times).

At the same time, new standards like the Privacy Sandbox (Chrome) and ITP (Intelligent Tracking Prevention, Safari) aim to replace third‑party tracking with privacy-preserving alternatives that don't require the same level of user consent.

## What to watch

The future may see the cookie banner fade entirely, replaced by browser-level controls that handle tracking prevention automatically. If Chrome's Privacy Sandbox successfully replaces third‑party cookies with on-device interest aggregation, the "manage your consent" flow could become an obsolete UI pattern. Until then, expect more attempts at consent design — and more regulatory enforcement against non‑compliant banners.