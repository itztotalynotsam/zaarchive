---
title: "Mobile Network Sharing"
description: "A guide to passive infrastructure sharing, MORAN, MOCN and national roaming, and how operators cooperate while competing."
category: "telecommunications/mobile-networks"
tags:
  - Mobile Networks
  - Infrastructure
  - MORAN
  - MOCN
  - Roaming
type: "article"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - 5g-in-slovakia
  - mobile-spectrum-in-slovakia
  - 5g-sa
  - slovak-telecom-market
infobox:
  title: "Mobile network sharing"
  fields:
    - label: "Common forms"
      value: "Passive sharing, MORAN, MOCN and national roaming"
    - label: "MORAN"
      value: "Shared radio equipment, separate operator spectrum"
    - label: "MOCN"
      value: "Shared radio access network and spectrum"
    - label: "Typical motivation"
      value: "Reduce cost and extend coverage"
references:
  - title: "5G Implementation Guidelines: NSA Option 3"
    url: "https://www.gsma.com/solutions-and-impact/technologies/networks/gsma_resources/5g-implementation-guidelines-nsa-option-3/"
    publisher: "GSMA"
    accessed: "2026-12-19"
  - title: "5G Network Co-Construction and Sharing Guide"
    url: "https://www.gsma.com/solutions-and-impact/technologies/networks/wp-content/uploads/2023/02/5G-NCCS_GSMA-Guide_27.02.2023.pdf"
    publisher: "GSMA"
    date: "2023-02-27"
    accessed: "2026-12-19"
---

Mobile network operators compete for customers, but they do not always need to build every part of a network separately. In many countries, operators share towers, buildings, power systems, antennas or even parts of the radio access network. Sharing can lower costs and improve coverage, especially in rural areas, while still allowing companies to sell separate services and maintain their own brands.

The term **network sharing** covers several different arrangements. A shared tower is not the same thing as two operators using one radio access network, and neither is the same as national roaming.

## Passive infrastructure sharing

The simplest form is passive sharing. Operators use the same physical site or supporting infrastructure but keep their active radio equipment separate.

Examples include:

- A shared tower or rooftop location.
- Shared access roads, fences and equipment shelters.
- Shared electricity supply and backup power.
- Shared masts, ducts or other civil infrastructure.

Each operator can still install and operate its own antennas, radio units, spectrum and network equipment. Passive sharing can reduce the cost and environmental impact of building duplicate sites, although it does not necessarily reduce the amount of active radio equipment.

## Radio access network sharing

More extensive arrangements involve the radio access network (RAN), the part of a mobile network that communicates with phones and other radio devices.

Two terms often appear in technical documents:

### MORAN

**Multi-Operator Radio Access Network (MORAN)** describes a model where operators share radio access infrastructure but retain separate spectrum allocations. The same physical radio site and equipment can support multiple operators, while each operator's traffic uses its own assigned carrier resources.

### MOCN

**Multi-Operator Core Network (MOCN)** allows operators to share the radio access network and radio spectrum resources. A shared radio node can broadcast the identities of participating networks, allowing subscribers to connect to the operator associated with their SIM while using the shared radio infrastructure.

The precise implementation depends on the agreement, equipment and network design. MORAN and MOCN are not interchangeable labels: the key difference is whether spectrum is shared as well as radio infrastructure.

## National roaming

National roaming is different from RAN sharing. It allows a subscriber of one mobile operator to use another operator's network within the same country, usually under a wholesale agreement. The visited network provides radio access, while the subscriber's home operator remains responsible for the customer's subscription and core service relationship according to the roaming arrangement.

National roaming can help a new operator offer broad coverage before it has built a complete network of its own. It can also be used in specific areas where operators have agreed to provide access to one another.

A customer may see the visited network name or a roaming indicator, depending on the device and network configuration. The technical and commercial details vary by agreement.

## Why operators share networks

Network sharing can make rural coverage more economical because fewer towers and access roads need to be built. It can also speed up deployment, reduce energy consumption and help operators use capital more efficiently.

The GSMA describes network sharing as one way to reduce costs and accelerate 5G deployment, particularly outside dense urban areas. Operators may still build independent networks in city centres where capacity, differentiation and control are especially important.

## Trade-offs and regulatory questions

Sharing also creates challenges. Operators need clear rules for capacity, maintenance, upgrades, fault handling, security and service quality. A shared site can become a common point of failure if responsibilities are not well defined.

Regulators also consider the effect on competition. Sharing can improve coverage and reduce unnecessary duplication, but arrangements that reduce independent network control may affect how operators differentiate their services. Competition authorities may therefore review agreements, especially where spectrum or a large part of the active network is shared.

## How to identify the arrangement

When reading about a network-sharing agreement, ask:

1. Are operators sharing only the tower and power, or active radio equipment too?
2. Do they keep separate spectrum carriers?
3. Is the radio access network shared?
4. Is spectrum shared as well?
5. Does the agreement include national roaming or only infrastructure access?
6. Who operates the core network and handles customer services?

These questions reveal what the agreement actually changes. A press release saying that two operators are "sharing a network" may describe anything from a shared rooftop to a deeply integrated radio access system.

## Sources and further reading

The GSMA's technical guidance distinguishes passive sharing, MORAN and MOCN and discusses the role of sharing in 5G deployment. The exact model used in a particular country should be verified from regulator decisions or the operators' own agreement announcements.

See [5G in Slovakia](/articles/5g-in-slovakia/), [mobile spectrum awards in Slovakia](/articles/mobile-spectrum-in-slovakia/) and the [Slovak telecom market](/articles/slovak-telecom-market/).
