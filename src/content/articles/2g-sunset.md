---
title: "The 2G Sunset"
description: "2G still carries phones, meters and alarms around the world, but its long retirement is forcing users, businesses and regulators to plan for a mobile network without it."
category: "telecommunications/mobile-networks"
tags: [Telecommunications, Mobile Networks, 2G, Spectrum, Infrastructure]
type: "article"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - 5g-sa
  - orange-slovakia
  - slovak-telecom-market
infobox:
  title: "2G (GSM)"
  fields:
    - label: "First commercial launch"
      value: "1991, Radiolinja in Finland"
    - label: "Main bands in Europe"
      value: "900 MHz and 1800 MHz"
    - label: "Original design"
      value: "Circuit-switched digital voice telephony"
    - label: "Later add-ons"
      value: "SMS, GPRS and EDGE"
    - label: "Typical shutdown order"
      value: "3G retired first in many markets; 2G lingers for IoT and fallback"
    - label: "Replacement technologies"
      value: "LTE, 5G NR, VoLTE, LTE-M, NB-IoT and LTE Cat-1"
references:
  - title: "2G"
    url: "https://en.wikipedia.org/wiki/2G"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
    note: "Origins, shutdown rationale, security weaknesses and national phase-out table."
  - title: "GSM"
    url: "https://en.wikipedia.org/wiki/GSM"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
    note: "Technical background, spectrum bands, security and early shutdowns."
  - title: "3G"
    url: "https://en.wikipedia.org/wiki/3G"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
    note: "Decline and decommissioning of 3G networks."
  - title: "Voice over LTE"
    url: "https://en.wikipedia.org/wiki/Voice_over_LTE"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
    note: "VoLTE requirements, roaming, emergency calling and device compatibility."
  - title: "2G/3G Sunset: What It Means for IoT Connectivity"
    url: "https://iot.telenor.com/technologies/connectivity/2g-3g-sunset/"
    publisher: "Telenor IoT"
    accessed: "2026-12-19"
    note: "Shutdown patterns, IoT migration risks and replacement technologies."
---

2G is the mobile generation that refuses to go quietly. Launched commercially in 1991 by Radiolinja in Finland as GSM, it was engineered for circuit-switched voice calls and later extended with SMS and packet data. More than three decades on, it is still reading utility meters, monitoring alarm panels, tracking vehicles and providing a fallback signal for phones that cannot make calls over 4G.

Yet the 2G sunset is real. Operators around the world are retiring 2G and 3G networks to reuse the spectrum for 4G and 5G and to cut the cost of maintaining several generations of radio equipment. The transition is neither quick nor uniform. Telenor IoT describes the 2G and 3G sunset as a fragmented, multi-year shift that is complete in some markets, under way in others and still years away in selected regions.

## Why operators switch off legacy networks

The case for retiring 2G rests on three arguments: money, spectrum and security. Running a separate 2G radio layer means maintaining older base stations, spares, power and specialist support while most traffic has already moved to newer networks. Spectrum is the sharper incentive. In Europe, GSM mainly uses the 900 MHz and 1800 MHz bands. The same frequencies can be refarmed for LTE or 5G NR, which carry more data per hertz; low-band spectrum is valuable for wide coverage, while 1800 MHz adds capacity in busier areas.

Security adds urgency. GSM authenticates the subscriber to the network, not the network to the subscriber, and several of its encryption algorithms — including A5/1, A5/2 and the GPRS ciphers GEA/1 and GEA/2 — have been broken. Android 12 and later allow users to disable 2G, and iOS 16 and later can disable it through Lockdown Mode. For operators, keeping 2G alive for a shrinking set of devices increasingly looks like keeping a door unlocked for old habits.

### Radio layer versus service

Part of the confusion around the sunset comes from treating 2G as a list of services rather than a radio technology. SMS outlived the earliest text-capable phones; voice can travel over LTE as VoLTE or over 5G as VoNR; VoLTE also carries SMS over IP. An operator can therefore keep a service alive while switching off the 2G radio that once carried it. The reverse is equally true: a device whose modem only speaks GSM cannot use a service that has moved to another radio layer, however familiar the branding on the SIM.

In many regions 3G is being retired first, while 2G remains longer for legacy IoT, payments, emergency fallback and low-bandwidth uses. 2G sunsets are then more fragmented and can continue later in some markets. In Slovakia, the main mobile operators have retired 3G while 2G has not yet been switched off. Any final 2G date should be read as an operator announcement to watch, not a fixed deadline.

## The long tail: machines and older phones

Consumers replacing old handsets are the easy part. The hard part is everything embedded in the physical world. Utility meters, alarm panels, fleet trackers and payment terminals were often sold with a 2G modem because GSM offered wide coverage, low power draw and a simple path to SMS or GPRS data. Many are expected to stay in service for a decade or more, far beyond the point where their operator wants to keep a GSM network running.

Replacing them is not a single swap. Telenor IoT's migration guidance points to firmware behaviour, fallback logic, SMS dependence, roaming agreements, power consumption and firmware update paths. A device that keeps retrying a vanished 2G signal can drain its battery or struggle to attach to the new network. There is no universal replacement: LTE Cat-1 and Cat-1 bis are often a lower-risk baseline for global fleets, while LTE-M and NB-IoT suit low-power, coverage-sensitive uses. Some devices will need new hardware, not just a new SIM.

For people, the risk is older handsets: feature phones, emergency-only phones and early 4G phones that fall back to 2G for calls. VoLTE requires a compatible device, firmware, carrier profile and interconnect, so a handset sold as "4G" may still rely on 2G or 3G for voice. Roaming makes this worse. A phone without VoLTE roaming can lose voice service in a country whose 2G and 3G networks have gone, even if its data connection looks fine. Emergency calling is the sharpest edge: not every VoLTE-capable phone can call emergency services over 4G. Australia's 3G switch-off in 2024 prompted a review of older VoLTE handsets after the government warned that hundreds of thousands of phones might be unable to reach emergency services.

## Who is affected, and what to check

| User or device | Why 2G matters | What to check |
| --- | --- | --- |
| Feature phone or simple backup handset | Uses GSM for calls and SMS | Whether 4G or 5G voice is supported |
| Early 4G or imported phone | May fall back to 2G for voice | VoLTE support and carrier configuration |
| Smart meter, alarm or tracker | Often built around a 2G or GPRS modem | Migration plan and replacement date |
| Payment terminal | May use 2G in rural or backup locations | Connectivity options and fallback |
| Traveller with an older phone | Roaming may depend on 2G or 3G | VoLTE roaming support at the destination |
| IoT fleet manager | Mixed device generations across markets | Per-market shutdown dates and firmware |

## What to watch

Watch three things: operator shutdown dates in each market, device support for VoLTE and emergency calling, and the migration of long-lived machines to LTE-M, NB-IoT or Cat-1. The 2G sunset is not a single event but a decade-long handover between the radio layer that launched digital mobile and the packet-switched stack that succeeds it. The [5G SA](/articles/5g-sa/) rollout, the plans of operators such as [Orange Slovakia](/articles/orange-slovakia/) and the shape of competition in the [Slovak telecom market](/articles/slovak-telecom-market/) all belong to the same story: new capacity at the top, and a slow, stubborn queue of legacy devices at the bottom.
