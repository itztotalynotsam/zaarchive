---
title: "IPv6: The Internet's Other Address System"
description: "IPv6 gives every device a 128-bit address and was designed to replace IPv4. It has been ready for decades, yet much of the internet still runs on both."
category: "telecommunications"
tags: [Networking, Internet, Protocols, IPv6]
type: "article"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - submarine-cables
  - voip
infobox:
  title: "IPv6"
  fields:
    - label: "Full name"
      value: "Internet Protocol version 6"
    - label: "Standards body"
      value: "Internet Engineering Task Force (IETF)"
    - label: "Address size"
      value: "128 bits, written as eight groups of four hex digits"
    - label: "Main standard"
      value: "RFC 8200 (2017)"
    - label: "Status"
      value: "In wide use alongside IPv4"
references:
  - title: "IPv6"
    url: "https://en.wikipedia.org/wiki/IPv6"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
  - title: "Internet Protocol, Version 6 (IPv6) Specification"
    url: "https://www.rfc-editor.org/rfc/rfc8200"
    author: "S. Deering, R. Hinden"
    publisher: "IETF"
    date: "2017"
    accessed: "2026-12-19"
---

Every device on an IP network needs an address. The internet's original system, IPv4, uses 32-bit addresses, which gives about 4.3 billion possible numbers. That seemed huge in 1981. It is not enough for a world where phones, laptops, televisions, doorbells and sensors all want to be online.

IPv6 is the replacement. It uses 128-bit addresses, about 340 undecillion possible values (3.4 × 10³⁸). That is enough to give every grain of sand on Earth its own address many times over. The standard has existed since the late 1990s, but the transition is still unfinished: most large networks run both IPv4 and IPv6 at the same time.

## Why IPv4 ran out

IPv4 address space is managed in blocks by five regional internet registries. The last large blocks were handed out in 2011, when the registry for the Asia-Pacific region exhausted its free pool. Other regions followed within a few years.

Networks coped with tricks. Network address translation (NAT) lets many devices share one public IPv4 address, which is why home routers work at all. Address blocks were traded and re-used. These measures stretched IPv4 far beyond its designers' expectations, but they add complexity. NAT breaks some peer-to-peer applications and makes direct connections between devices harder.

## What IPv6 changes

The most visible change is the address format. An IPv6 address looks like `2001:db8:85a3::8a2e:370:7334`. Eight groups of four hexadecimal digits can be shortened: leading zeros in a group may be dropped, and one run of zero groups may be replaced by `::`.

Other changes sit below the surface:

- **No broadcast.** IPv6 uses multicast and a new "anycast" method instead.
- **Built-in autoconfiguration.** A device can build its own address from a network prefix using Stateless Address Autoconfiguration (SLAAC), often without a central address server.
- **A simpler fixed header.** Optional features moved to extension headers, which helps routers process packets faster.
- **Neighbour Discovery Protocol.** It replaces ARP for finding other devices on the same link.

Every interface also has a link-local address starting with `fe80::`, used only on the local link.

## Where it stands today

Most major websites, cloud providers and mobile networks support IPv6. Mobile operators were early adopters because they have millions of phones and no legacy stock of IPv4 addresses to protect. Fixed broadband adoption varies a lot by country.

The awkward part is dual stack. Because IPv4 still works and some old equipment does not speak IPv6, most networks run both protocols side by side. That means two routing tables, two firewall configurations and two sets of monitoring. Transition tools such as NAT64 and DNS64 translate between the two for isolated legacy networks, but they add another moving part.

Security tools and monitoring had to catch up too. IPv6 has extension headers that can confuse older firewalls, and its enormous address space changes how network scanning works. A scanner cannot walk through 2¹²⁸ addresses one by one.

## Why it matters

The internet's growth in connected devices keeps increasing the demand for addresses. IPv6 removes that limit and restores end-to-end connectivity, so two devices can talk directly without a translation layer.

The slow part is human, not technical. Retraining staff, replacing old equipment and changing long-standing habits takes years. The protocol is ready; the rollout is a long migration, one network at a time. It is one of the many hidden layers in the infrastructure described in [submarine cables](/articles/submarine-cables/), and it carries the same kind of traffic as [VoIP](/articles/voip/).

## See also

- [VoIP](/articles/voip/)
- [Number portability](/articles/number-portability/)
- [Telecommunications category](/categories/telecommunications/)
