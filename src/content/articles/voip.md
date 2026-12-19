---
title: "VoIP: Voice Calls Over the Internet"
description: "Voice over IP turns speech into data packets and sends it across the internet. It made long-distance calls cheap and changed how telephone networks are built."
category: "telecommunications"
tags: [Telecommunications, VoIP, Internet, Protocols]
type: "article"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - ipv6
  - wangiri-scam
  - orange-slovakia
infobox:
  title: "Voice over IP"
  fields:
    - label: "Full name"
      value: "Voice over Internet Protocol"
    - label: "Core idea"
      value: "Carry voice as data packets instead of a dedicated circuit"
    - label: "Common protocols"
      value: "SIP, RTP, H.323, WebRTC"
    - label: "Common codecs"
      value: "G.711, G.729, Opus"
    - label: "First consumer product"
      value: "VocalTec Internet Phone, 1995"
references:
  - title: "Voice over IP"
    url: "https://en.wikipedia.org/wiki/Voice_over_IP"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
  - title: "RTP: A Transport Protocol for Real-Time Applications"
    url: "https://www.rfc-editor.org/rfc/rfc3550"
    publisher: "IETF"
    date: "2003"
    accessed: "2026-12-19"
---

A traditional phone call reserves a path through the network for its whole duration. The line is yours, even when nobody speaks. VoIP throws that idea away. It cuts speech into small data packets, sends them over the same networks as web pages and email, and rebuilds the sound at the other end.

The result is cheap calls over long distances, because a packet does not care whether it travels one kilometre or ten thousand. It is also why a bad internet connection can make a voice call sound broken. Voice was once a separate, carefully engineered system. Now it shares a road with everything else.

## How speech becomes packets

A VoIP call has three main stages:

1. **Sampling and compression.** The microphone sound is sampled thousands of times per second, then compressed by a codec. G.711 is the classic uncompressed standard used in traditional phone networks. G.729 and Opus compress more aggressively for lower bandwidth.
2. **Packetising.** The codec output is wrapped into packets and sent with the Real-time Transport Protocol (RTP), which carries timing and sequence numbers.
3. **Signalling.** A separate protocol sets up and ends the call. Session Initiation Protocol (SIP) is the most common; H.323 is an older alternative. WebRTC brings similar capability directly into web browsers.

Because RTP packets can arrive late, early, out of order or not at all, the receiver keeps a small buffer to put them back in sequence. Latency, jitter (variation in delay) and packet loss are the three enemies of call quality.

## From novelty to infrastructure

VocalTec released Internet Phone in 1995, and hobbyists spent the late 1990s talking to strangers over their computers. Skype, launched in 2003, made internet calling mainstream by combining voice with a simple contact list and a peer-to-peer network.

Telephone operators followed. Many mobile networks already carry voice as packets internally using VoLTE (Voice over LTE) and VoNR (Voice over New Radio). Newer mobile generations, such as the [5G SA](/articles/5g-sa/) core, are designed around an all-IP network, so voice is just another data service.

Businesses moved too. Office phone systems became software: a company can run a phone exchange in a data centre, connect branches over a private network and give staff softphones on laptops.

## The weak points

VoIP's flexibility brings problems that circuit-switched phone networks did not have.

- **Power and connectivity.** A traditional landline often keeps working during a power cut. A VoIP phone needs working internet and power for the router and phone.
- **Emergency calls.** Emergency services need to know where a caller is. A fixed landline has a known address; an internet phone does not. Regulators in many countries require VoIP providers to let users register a location and to warn users about the limits.
- **Spam and fraud.** Internet calling makes it cheap to place millions of automated calls. Caller ID is easy to fake, which helps scams such as [wangiri](/articles/wangiri-scam/).
- **Security.** Calls and signalling can be intercepted if not encrypted. Modern systems use TLS for SIP and SRTP for the audio.

## Why it matters

VoIP is a clear example of a general shift in communications: separate networks built for one job are replaced by one network that carries many jobs. That lowers cost and speeds up new features, such as video calls and voicemail-to-text.

It also moves responsibility. When a phone is just an app on an internet connection, the quality of the network and the security of the software matter as much as the phone itself. VoIP sits on the same packet networks as [IPv6](/articles/ipv6/) traffic and the international routes carried by [submarine cables](/articles/submarine-cables/).

## See also

- [IPv6](/articles/ipv6/)
- [2G sunset](/articles/2g-sunset/)
- [Telecommunications category](/categories/telecommunications/)
