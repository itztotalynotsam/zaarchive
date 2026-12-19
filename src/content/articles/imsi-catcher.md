---
title: "IMSI Catchers: Fake Cell Towers That Listen"
description: "An IMSI catcher pretends to be a mobile cell tower to collect the identity numbers of nearby phones. The technique is used by law enforcement, and by criminals."
category: "telecommunications/mobile-networks"
tags: [Telecommunications, Mobile Networks, Security, Privacy, Surveillance]
type: "article"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - 5g-sa
  - wangiri-scam
  - 2g-sunset
infobox:
  title: "IMSI catcher"
  fields:
    - label: "Also called"
      value: "StingRay, cell-site simulator, fake base station"
    - label: "Target"
      value: "IMSI (International Mobile Subscriber Identity)"
    - label: "How it works"
      value: "Mimics a legitimate cell tower and attracts nearby phones"
    - label: "Main generations affected"
      value: "2G heavily; 3G; limited against 4G and 5G"
    - label: "Defences"
      value: "Encryption, identity concealment, anomaly detection"
references:
  - title: "IMSI-catcher"
    url: "https://en.wikipedia.org/wiki/IMSI-catcher"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
  - title: "A Practical Attack to Disclose the Identity of Mobile Network Users"
    url: "https://en.wikipedia.org/wiki/IMSI-catcher"
    publisher: "Wikipedia — further reading"
    accessed: "2026-12-19"
---

A mobile phone keeps in touch with the network by listening for the strongest nearby cell. An IMSI catcher exploits that simple rule. It is a small transmitter that pretends to be a legitimate tower, broadcasts a strong signal and waits for phones to connect. When they do, it reads their IMSI, the unique number stored on the SIM card that identifies the subscriber.

The technique sits at the border of security research, law enforcement and crime. Police in several countries use cell-site simulators to locate suspects. Criminals also use fake base stations to send scam text messages or to track people. Because the device imitates normal network equipment, the phone has no easy way to know it is talking to an impostor.

## The identity problem

A mobile network needs to know who its subscriber is, in order to bill correctly and route calls. The IMSI is that identity. Early mobile standards sent it in the clear when a phone first attached to a network, because the network needed to identify the subscriber before encryption could begin.

An IMSI catcher takes advantage of this handshake. It typically:

1. Broadcasts a cell identifier that nearby phones see as a strong candidate.
2. Collects the IMSIs of phones that attach to it.
3. May downgrade the connection to 2G, where encryption is weak or can be disabled entirely.

Once an IMSI is linked to a person, that link can be stored and re-used. Some devices are also used to capture call and text metadata, or to deliver targeted messages.

## Police use and the law

Cell-site simulators are sold to law enforcement agencies, and their use is controversial. They collect identities from many phones in an area, not just the target's, which raises questions about collateral surveillance. Several countries require warrants or other legal authorisation before use. In the United States, agencies have faced criticism for secrecy and for the way the devices can disrupt service.

The debate matters because the technology is dual-use. The same capability that helps locate a kidnap victim can be used to track protesters or journalists. Rules about retention, oversight and transparency differ widely between countries.

## Limits and defences

Newer mobile generations make the attack harder. In LTE, temporary identities called GUTIs replace the permanent IMSI for most signalling, so a passive listener sees changing codes rather than a fixed subscriber identity. In 5G, the permanent identity is concealed using public-key encryption as part of the SUCI (Subscription Concealed Identifier) scheme. A fake base station cannot easily decrypt it.

That does not eliminate the risk. A catcher can still record which devices are present, detect IMSIs through downgrade attacks or exploit misconfigured networks. Phones that fall back to 2G or 3G are easier targets, which is one reason the retirement of older networks is relevant. The [2G sunset](/articles/2g-sunset/) and standalone [5G](/articles/5g-sa/) cores reduce the attack surface, though legacy fallback can persist.

Researchers and app developers have built detection tools that watch for suspicious behaviour: a tower that asks for the IMSI, an unexpected switch to an unencrypted mode, or many phones suddenly dropping to 2G. These tools are imperfect but useful. The most practical defences are network-level: strong encryption, protected identity exchange and removing old insecure protocols.

## Why it matters

IMSI catchers show how trust in a network depends on the network being honest. A phone cannot easily verify who is behind a radio signal. Closing the gap requires better protocols, careful regulation and awareness that cell towers are not always what they appear to be. For more on secure mobile architecture, see [5G SA](/articles/5g-sa/).

## See also

- [5G SA](/articles/5g-sa/)
- [2G sunset](/articles/2g-sunset/)
- [Mobile Networks category](/categories/telecommunications/mobile-networks/)
