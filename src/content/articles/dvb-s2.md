---
title: "DVB-S2"
description: "An introduction to the second-generation Digital Video Broadcasting standard for satellite transmission, including modulation, error correction and its role in television distribution."
category: "telecommunications"
tags: [DVB-S2, Satellite Television, Broadcasting, Satellites, Digital Television, Modulation]
type: "documentation"
created: "2026-12-19"
updated: "2026-12-19"
references:
  - title: "DVB-S2 — Second Generation Satellite"
    url: "https://dvb.org/?standard=second-generation-framing-structure-channel-coding-and-modulation-systems-for-broadcasting-interactive-services-news-gathering-and-other-broadband-satellite-applications-part-1-dvb-s2"
    publisher: "DVB Project"
    accessed: "2026-12-19"
  - title: "DVB-S2 Technology"
    url: "https://www.rohde-schwarz.com/us/technologies/satellite-broadcast/dvb-s2/dvb-s2-technology/dvb_s2_technology_55598.html"
    publisher: "Rohde & Schwarz"
    accessed: "2026-12-19"
---

**DVB-S2** is the second-generation Digital Video Broadcasting standard for satellite transmission. It specifies framing, modulation and channel coding methods used to send digital television, data and other services over satellite links.

DVB-S2 was designed as an improvement over the original DVB-S system. Its more flexible transmission modes and stronger error-correction techniques allow broadcasters and satellite operators to use available transponder capacity more efficiently.

## Background: from DVB-S to DVB-S2

The original DVB-S standard was introduced in the 1990s and became widely used for digital satellite television. It defined a system based on QPSK modulation and concatenated channel coding.

As digital broadcasting developed, operators needed more efficient use of satellite capacity, support for additional modulation schemes and greater flexibility for different services. DVB-S2 addressed these requirements with a new framing structure, more advanced forward error correction and a wider range of transmission configurations.

DVB-S2 was standardised by the DVB Project and published as an ETSI standard.

## How a satellite television signal is delivered

A simplified satellite broadcasting chain looks like this:

1. Television channels are encoded into digital audio and video streams.
2. The streams are multiplexed into a transport stream or another supported input format.
3. The DVB-S2 system frames the input data and applies forward error correction.
4. The resulting data is mapped onto a radio-frequency carrier using the selected modulation.
5. An uplink station transmits the signal to a satellite.
6. The satellite relays the signal toward its coverage area.
7. A receiving dish and low-noise block downconverter (LNB) provide the signal to a compatible satellite receiver.
8. The receiver demodulates and decodes the signal before the television service is presented.

This is a simplified model. Real broadcast networks can include contribution links, multiple multiplexes, conditional access, service information, regional feeds and additional distribution stages.

## Modulation

Modulation maps digital information onto a radio-frequency carrier. DVB-S2 supports several modulation schemes, including:

- QPSK
- 8PSK
- 16APSK
- 32APSK

Higher-order modulation can carry more bits per symbol, improving spectral efficiency. However, it generally requires a cleaner signal and a higher carrier-to-noise ratio to achieve a given error performance.

The best modulation is therefore not always the one with the highest number of bits per symbol. Operators select a configuration that balances capacity, link margin, coverage and reception reliability.

## Forward error correction

Satellite signals travel through a radio link affected by noise, interference, weather and other propagation effects. Forward error correction (FEC) adds structured redundancy so that a receiver can recover the transmitted information even when some bits are corrupted.

DVB-S2 uses Low-Density Parity-Check (LDPC) codes concatenated with Bose–Chaudhuri–Hocquenghem (BCH) codes. These coding techniques provide strong error-correction performance and are a major part of the efficiency improvements over DVB-S.

A receiver must support the relevant DVB-S2 mode and be able to decode the signal's framing and coding parameters.

## Adaptive Coding and Modulation

One of DVB-S2's important capabilities is Adaptive Coding and Modulation (ACM). ACM allows transmission parameters to be adjusted according to the reception conditions reported by a receiving terminal in supported interactive or point-to-point systems.

For example, a system can use a more robust modulation and coding configuration when the link is degraded, then use a more efficient configuration when conditions improve.

Broadcast services that transmit one signal to a large audience commonly use a fixed configuration suitable for the intended coverage area. ACM is especially useful in applications where the transmitter can adapt to individual receiving links.

## DVB-S2 and television reception

For viewers, DVB-S2 is usually encountered as a compatibility requirement in a satellite receiver or television with a satellite tuner.

A receiver may support DVB-S but not DVB-S2, or it may support both. A DVB-S2-compatible receiver still needs to support the modulation, symbol rate, coding configuration and any additional service features used by the broadcaster.

DVB-S2 describes the transmission system; it does not itself specify the video codec, channel lineup, subscription package or encryption system. Those are separate parts of a satellite television service.

## DVB-S2 and DVB-S2X

DVB-S2X is an extension of DVB-S2 that adds further modes and performance improvements for applications including professional satellite links and broadband services. It is not simply another name for DVB-S2.

Compatibility depends on the receiver and the specific transmission mode. A device advertised as DVB-S2 compatible should not automatically be assumed to support every DVB-S2X feature.

## Why DVB-S2 matters

Satellite broadcasting remains useful because a single satellite transmission can cover a very large geographic area. It can distribute television channels to homes, cable headends, terrestrial transmitters and professional broadcast facilities.

DVB-S2 helped make that distribution more efficient and flexible. Its technical design also demonstrates how modulation and error correction are balanced against the realities of a long-distance radio link.

## References

The DVB Project publishes the standard and its technical overview. Rohde & Schwarz provides an engineering explanation of the modulation and coding features used by DVB-S2.
