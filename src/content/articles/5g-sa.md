---
title: "5G SA"
description: "A technical explainer on 5G Standalone: why a dedicated 5G core matters and how it differs from non-standalone deployment."
category: "telecommunications/mobile-networks"
tags:
  - 5G
  - Mobile Networks
  - Standalone
  - 3GPP
type: "documentation"
created: "2026-12-09"
updated: "2026-12-16"
related:
  - orange-slovakia
  - slovak-telecom-market
references:
  - title: "5G"
    url: "https://en.wikipedia.org/wiki/5G"
    publisher: "Wikipedia"
    accessed: "2026-12-16"
  - title: "5G System specifications"
    url: "https://www.3gpp.org/technologies/5g-system-overview"
    publisher: "3GPP"
    accessed: "2026-12-16"
  - title: "IMT-2020 vision and framework"
    url: "https://www.itu.int/en/ITU-R/study-groups/rsg5/rwp5d/imt-2020/Pages/default.aspx"
    publisher: "International Telecommunication Union"
    accessed: "2026-12-16"
---

Most of the 5G that arrives first on a phone is **non-standalone (NSA)**. It adds a fast 5G radio alongside an existing 4G core network. **5G Standalone (SA)** is the more complete version: a 5G radio network connected to a purpose-built 5G core. The distinction sounds bureaucratic, but it determines which of 5G's most interesting capabilities are actually available.

## Two ways to build 5G

In a non-standalone deployment, the 5G cell site works with a 4G master node and relies on the 4G core for control functions. This lets operators reuse existing infrastructure and launch faster. It is a sensible migration path, but the network remains anchored to 4G assumptions.

A standalone deployment replaces that anchor:

| Aspect | 5G NSA | 5G SA |
| --- | --- | --- |
| Core network | Existing 4G evolved packet core | New 5G core |
| Control anchor | 4G master node | 5G radio and core |
| Typical early use | Faster mobile broadband | Slicing, low latency, private networks |
| Rollout difficulty | Lower — reuses 4G core | Higher — new core and radio integration |

The radio interface in both cases is 5G NR (New Radio), specified by 3GPP. The difference lies in how the whole system is assembled.

## What a 5G core changes

The 5G core is built around a **service-based architecture**: network functions expose services through well-defined interfaces, making it easier to deploy, scale and combine them. Two ideas matter most for readers of telecom documentation.

### Network slicing

Slicing lets one physical network support several logically separate networks with different service guarantees. An operator could, in principle, run a slice for ordinary mobile broadband, another for a factory's robots and another for a public-safety service. Each slice has its own capacity and latency targets.

Slicing is not magic. It depends on careful radio resource management and on the 5G core's ability to coordinate policy, session management and user-plane functions. It is also much harder to offer on a network still anchored to a 4G core.

### Lower latency and edge computing

Standalone architecture allows traffic to be steered more flexibly, including to computing resources close to the customer. That can reduce round-trip delays for applications such as industrial control, cloud gaming or connected vehicles. Again, the end-to-end latency a user experiences depends on the radio link, transport network, application servers and software — not on 5G SA alone.

## Spectrum still decides the experience

5G is not a single frequency. Operators deploy it in low-band spectrum for broad coverage, mid-band for a useful balance of capacity and reach, and high-band millimetre waves for very dense local capacity. A 5G SA core does not change physics: low-band 5G can be slower than a well-loaded mid-band 4G carrier, while millimetre-wave signals are easily blocked by walls and foliage.

That is why coverage maps labelled simply "5G" can be hard to interpret. Useful documentation records the band, the mode (NSA or SA), and whether the service is available to all customers or only a limited group.

## Why operators take their time

Standalone 5G requires new core equipment, updated radio software, new operational processes and handsets that support SA. It also needs a business case. For an operator in a competitive market such as [Slovakia](/articles/slovak-telecom-market/), the question is not whether the technology works, but where its advantages justify the cost.

Early SA launches tend to concentrate on dense urban areas and on enterprise customers. Consumer phones often still spend much of their time on 4G or on 5G NSA, and that is normal during a long transition.

## A practical reading checklist

When reading an announcement about 5G SA, look for:

1. **Mode** — is it genuinely standalone, or is the copy describing ordinary 5G?
2. **Scope** — nationwide, a city, a venue, a campus or a single industrial site?
3. **Spectrum** — which bands carry the SA service?
4. **Devices** — which phones or modems can use it?
5. **Applications** — what can the network do that the previous deployment could not?

Those five questions separate a meaningful technical milestone from a press release. They also connect local operator news, like the rollout history of [Orange Slovakia](/articles/orange-slovakia/), to the global standards work that makes it possible.
