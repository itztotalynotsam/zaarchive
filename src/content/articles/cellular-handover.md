---
title: "Cellular Handover"
description: "How mobile networks transfer an active connection between radio cells, frequency layers and sometimes different radio technologies as a device moves."
category: "telecommunications/mobile-networks"
tags: [Handover, LTE, 5G, Mobility, Radio Access Network, Mobile Networks]
type: "documentation"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - 5g-sa
  - orange-slovakia
  - 2g-sunset
references:
  - title: "E-UTRAN architecture description — TS 36.401"
    url: "https://www.etsi.org/deliver/etsi_ts/136400_136499/136401/18.01.00_60/ts_136401v180100p.pdf"
    publisher: "ETSI / 3GPP"
    date: "2024-08"
    accessed: "2026-12-19"
  - title: "Service principles — TS 22.101"
    url: "https://www.etsi.org/deliver/etsi_TS/122100_122199/122101/19.03.00_60/ts_122101v190300p.pdf"
    publisher: "ETSI / 3GPP"
    date: "2026-07"
    accessed: "2026-12-19"
  - title: "Handover requirements between radio systems — TS 22.129"
    url: "https://www.etsi.org/deliver/etsi_ts/122100_122199/122129/19.00.00_60/ts_122129v190000p.pdf"
    publisher: "ETSI / 3GPP"
    date: "2025-10"
    accessed: "2026-12-19"
---

A **cellular handover** is the transfer of a device's active radio connection from one cell or radio resource to another. It allows a phone, modem or other mobile device to remain connected while moving through a network.

Without mobility management, a device moving away from the area served by its current cell could lose its radio link even when another cell is available nearby. Handover is one of the mechanisms mobile networks use to maintain service continuity.

## What is a cell?

A mobile network is divided into coverage areas served by radio equipment. Each cell uses a configured set of radio resources, such as a carrier frequency, bandwidth and physical cell identity.

A single physical site can provide several cells. For example, a site may operate multiple frequency bands, sectors or radio technologies. A cell is therefore not necessarily the same thing as a mast or tower.

The device measures radio conditions and reports information that helps the network decide whether it should continue using its current cell or move to another one.

## Why handover happens

Mobility is the best-known reason, but a handover or related mobility procedure can occur for several reasons:

- **Movement:** the device travels toward the edge of its serving cell and another cell becomes more suitable.
- **Radio conditions:** interference, obstacles or changing propagation conditions affect the serving link.
- **Load management:** network configuration may move a device to another cell or frequency layer to balance resources.
- **Coverage and technology changes:** the network may move a device between different radio layers or, where supported, between radio access technologies.

The exact triggers and decision rules vary by technology, operator configuration and network implementation.

## A simplified handover sequence

The details differ between GSM, UMTS, LTE and 5G, but a simplified network-controlled handover can be understood as follows:

1. **Measurement:** the device measures serving and neighbouring radio conditions according to network configuration.
2. **Reporting:** it sends measurement information to the network when reporting conditions are met.
3. **Decision:** the serving network node evaluates the measurements and decides whether a handover is appropriate.
4. **Preparation:** the target cell and network resources are prepared.
5. **Execution:** the device is instructed to move to the target radio resources and access the target cell.
6. **Completion:** the network updates the connection context and releases resources that are no longer needed.

This is a conceptual overview, not a universal message sequence. Different radio generations use different procedures and terminology.

## Handover in LTE

In LTE, mobility control is part of the Evolved Universal Terrestrial Radio Access Network (E-UTRAN) architecture. The eNodeB is responsible for important radio resource management functions, including mobility decisions.

The 3GPP architecture specification describes handover as a mobility-control function based on radio measurements and used to maintain the quality of service required by the network. It also describes the transfer of context data between the source and target nodes.

LTE supports handovers between cells served by the same or different base-station nodes, as well as mobility between supported radio systems.

## Handover in 5G

5G New Radio also supports mobility between cells. A 5G device can move between cells and configured frequency layers while the network manages radio resources and connection continuity.

The presence of 5G does not mean every handover is exclusively between 5G cells. Depending on deployment architecture and network support, mobility can involve LTE and NR, including interworking arrangements used during the transition from 4G to 5G.

In a common 5G Non-Standalone deployment, LTE remains an important part of the connection architecture. In 5G Standalone, the device connects to a 5G Core, but mobility still depends on radio coverage, configuration and supported interworking.

See [5G SA](/articles/5g-sa/) for an explanation of the two deployment architectures.

## Handover and roaming are not the same

Handover and roaming are related to mobility, but they describe different things.

| Term | Meaning |
| --- | --- |
| Handover | Moving an active radio connection to another cell or radio resource. |
| Cell reselection | A device in idle mode selects a suitable cell on which to camp. |
| Roaming | A subscriber uses a network other than their home operator's network under an agreement. |

A handover can happen entirely inside one operator's network. Roaming can involve a different operator, and a roaming device may perform ordinary cell reselection and handover within the visited network.

A device changing from one cell to another is therefore not automatically roaming.

## Why a handover can be noticeable

Well-designed handovers are intended to preserve service, but users may sometimes notice a brief interruption or change in performance. The result depends on radio conditions, the type of service, network configuration, device support and whether the target cell is ready.

A voice call, a large data transfer and an application using real-time communication can react differently to the same mobility event. Handover also cannot guarantee uninterrupted service if there is no suitable target coverage or if the procedure fails.

## Measuring mobility

Network-monitoring applications can display serving-cell information and, on supported devices, neighbouring cells and radio measurements. Such observations can help explain why a device changes cells, but a single screenshot rarely reveals the complete handover procedure.

Useful context includes:

- Radio technology and frequency band.
- Serving and target cell identifiers.
- Signal measurements before and after the change.
- Whether the device was idle or actively connected.
- Whether the change was intra-frequency, inter-frequency or inter-RAT.

Cell identifiers and signal measurements are useful evidence, but they should not be treated as proof of the network's internal decision process.

## References

The 3GPP specifications published by ETSI define the architecture and service requirements behind cellular mobility. They are the primary technical references for the concepts described here.
