---
title: "Fibre to the Home: Glass All the Way"
description: "FTTH delivers internet over optical fibre directly to a building. It replaces copper lines and cable with a passive optical network and promises very high speeds."
category: "telecommunications"
tags: [Telecommunications, Broadband, Fibre, Infrastructure]
type: "article"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - orange-slovakia
  - submarine-cables
  - 5g-sa
infobox:
  title: "Fibre to the home"
  fields:
    - label: "Abbreviation"
      value: "FTTH"
    - label: "Medium"
      value: "Optical fibre, usually glass"
    - label: "Typical technology"
      value: "Passive optical network (PON)"
    - label: "Common standards"
      value: "GPON, XGS-PON, 10G-EPON"
    - label: "GPON speed"
      value: "2.5 Gbit/s down, 1.25 Gbit/s up, shared"
    - label: "Advantage"
      value: "High speed over long life with low maintenance"
references:
  - title: "Fiber to the x"
    url: "https://en.wikipedia.org/wiki/Fiber_to_the_x"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
  - title: "Passive optical network"
    url: "https://en.wikipedia.org/wiki/Passive_optical_network"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
---

Most internet connections still end on metal. A telephone line uses copper twisted pair; a cable network uses copper coaxial cable. Fibre to the home (FTTH) replaces both with glass. Light travels through the fibre, carrying data at speeds that copper cannot match, and the fibre runs all the way into the customer's building.

FTTH is the final step of a family called FTTx, where x marks where the fibre stops. FTTC stops at a street cabinet, FTTB at the building, FTTH at the home. Each step closer to the living room removes a slower metal segment.

## Why glass

Optical fibre carries data as pulses of light. Compared with copper, it has much higher capacity, loses very little signal over distance and is not affected by electrical interference. A single fibre can carry many wavelengths at once using a technique called wavelength division multiplexing.

For operators, the operating cost matters as much as the speed. Copper corrodes, is sensitive to water and requires powered equipment in street cabinets. A passive optical network has no active electronics between the central office and the customer, which means fewer failures and lower power use. The fibre itself can last for decades.

## How a PON works

The most common FTTH design is a passive optical network (PON). In the central office, an optical line terminal (OLT) connects to one or more fibres. A passive splitter, usually in a street cabinet or a building basement, divides one fibre into many, often 32 or 64 homes.

Downstream data is broadcast to all homes on the splitter, and each home's terminal filters out what is not addressed to it. Upstream data is sent in assigned time slots to avoid collisions. The customer side ends in an optical network terminal (ONT) or a small router with a fibre port.

| Standard | Downstream | Upstream | Notes |
| --- | --- | --- | --- |
| GPON | 2.5 Gbit/s | 1.25 Gbit/s | Shared across the splitter; widely deployed |
| XGS-PON | 10 Gbit/s | 10 Gbit/s | Symmetric; newer upgrades |
| 10G-EPON | 10 Gbit/s | 10 Gbit/s | Ethernet-based alternative |

Because a splitter is shared, one heavy user can affect others, but modern PON systems and traffic shaping keep this manageable.

## The cost of a rollout

FTTH is expensive to build. The fibre is cheap; the digging is not. New ducts, poles, street cabinets and in-building wiring can dominate the cost, and permits or landlord agreements can delay a project for months. In dense cities, installing fibre in older buildings can cost more than in new developments.

Governments and regulators have used subsidies, open-access rules and "dig once" policies to encourage build-out. Some countries now have most homes passed by fibre; others still rely on hybrid fibre-coaxial or FTTC networks with the fibre stopping at a cabinet.

## Where it fits

FTTH and 5G are complements more than rivals. Fibre carries the heavy traffic back from mobile base stations, homes and businesses, while mobile covers movement. A [5G SA](/articles/5g-sa/) network with many antennas needs strong backhaul, and fibre is the usual answer. Long-haul [submarine cables](/articles/submarine-cables/) use the same glass technology across oceans.

In markets such as Slovakia, fibre and cable networks from different operators compete in cities while fixed wireless and slower copper remain in some rural areas. The [Slovak telecom market](/articles/slovak-telecom-market/) shows how a small country can have several competing physical networks.

## Why it matters

FTTH is infrastructure with a long life. Once the glass is in the ground, the electronics at each end can be upgraded without replacing the fibre, raising speeds step by step. The main obstacle is not the technology but the cost and persistence needed to wire every street and every building.

## See also

- [Orange Slovakia](/articles/orange-slovakia/)
- [5G SA](/articles/5g-sa/)
- [Telecommunications category](/categories/telecommunications/)
