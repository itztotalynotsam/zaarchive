---
title: "eSIM Technology"
description: "How embedded universal integrated circuit cards and remote SIM provisioning let devices download and manage mobile operator subscriptions digitally."
category: "telecommunications/mobile-networks"
tags: [eSIM, eUICC, SIM, Mobile Networks, GSMA, Remote SIM Provisioning]
type: "documentation"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - 5g-sa
  - orange-slovakia
  - 2g-sunset
references:
  - title: "How eSIM works"
    url: "https://www.gsma.com/solutions-and-impact/technologies/esim/how-it-works/"
    publisher: "GSMA"
    accessed: "2026-12-19"
  - title: "A guide to eSIM architectures"
    url: "https://www.gsma.com/solutions-and-impact/technologies/esim/wp-content/uploads/2024/07/A-guide-to-eSIM-Architectures-Final.pdf"
    publisher: "GSMA"
    date: "2024"
    accessed: "2026-12-19"
  - title: "Implement eSIM"
    url: "https://source.android.com/docs/core/connect/esim-overview"
    publisher: "Android Open Source Project"
    accessed: "2026-12-19"
  - title: "What is an eSIM?"
    url: "https://www.st.com/content/st_com/en/ecosystems/st4sim-cellular-connectivity/back-to-basics.html"
    publisher: "STMicroelectronics"
    accessed: "2026-12-19"
---

An **eSIM** is a SIM implementation that supports remote provisioning of mobile operator subscriptions. Instead of relying exclusively on a removable plastic card, a compatible device can download an operator profile into a secure component called an **eUICC** (embedded Universal Integrated Circuit Card).

The important distinction is that an eSIM is not simply a smaller SIM card. Its defining capability is the ability to securely install and manage subscription profiles remotely.

## From removable card to digital provisioning

Traditional SIM cards are removable smart cards. They contain credentials and applications used by a mobile device to identify and authenticate its subscription with an operator.

Changing operators traditionally meant obtaining another SIM card and physically replacing the old one. Remote SIM Provisioning (RSP) changes this process: an operator profile can be delivered to a compatible eUICC through a secure provisioning system.

The device still needs compatible hardware and software. An eSIM subscription is not created by an ordinary app alone; the profile is installed into the eUICC under the rules of the relevant GSMA specification.

## Important terminology

| Term | Meaning |
| --- | --- |
| eSIM | Common industry term for a SIM supporting remote provisioning. |
| eUICC | The secure component that stores and manages operator profiles. |
| Profile | A package containing subscription data and credentials for an operator. |
| RSP | Remote SIM Provisioning: the process used to securely download and manage profiles. |
| SM-DP+ | Subscription Manager Data Preparation Plus; prepares and securely delivers profiles. |
| LPA | Local Profile Assistant; device software that manages the profile download and user interaction. |
| eID | A unique identifier associated with an eUICC. |

The terms are related but not interchangeable. In particular, eUICC refers to the secure component, while a profile represents a particular operator subscription stored on it.

## How consumer eSIM activation works

A typical consumer activation can be described in several stages:

1. The customer obtains an eSIM subscription from a mobile operator.
2. The operator makes a profile available through its provisioning infrastructure.
3. The device's Local Profile Assistant contacts the relevant provisioning service.
4. The profile is securely downloaded and installed on the eUICC.
5. The user enables the profile, and the device can attempt to register with the operator's network.

Operators may provide activation through a QR code, an app, a device transfer flow or another supported method. The exact experience depends on the operator, device and eSIM specification.

## Multiple profiles and multiple active subscriptions

An eUICC can store more than one operator profile, depending on its capacity and implementation. This makes it possible to keep profiles for different operators or regions on one device.

However, **stored profiles and simultaneously active profiles are different concepts**. A device may store several profiles while supporting only a limited number of active cellular subscriptions at once. The limit depends on the device's eUICC and radio design, operating system and manufacturer configuration.

A dual-SIM phone might combine a physical SIM and an eSIM, or use two eSIM subscriptions, if the hardware and software support that arrangement.

## eSIM, iSIM and removable SIM cards

| Technology | Physical arrangement | Main distinction |
| --- | --- | --- |
| Removable SIM | Separate card inserted into a slot | Can be physically moved between compatible devices. |
| eSIM / eUICC | Dedicated secure component, commonly soldered into the device | Supports remote profile provisioning. |
| iSIM | SIM functionality integrated into a larger system-on-chip | Integrates the secure SIM function into a broader chip design. |

The word "embedded" is often used to describe the physical placement of an eSIM, but the industry definition focuses on remote provisioning capabilities. A soldered SIM without the relevant remote-provisioning functionality is not automatically equivalent to a GSMA-compliant eSIM.

## Advantages and limitations

### Advantages

- **Simpler operator changes:** compatible subscriptions can be installed without mailing or handling a physical SIM.
- **Useful for travel:** users can add a supported local or travel subscription while keeping another profile stored.
- **Device design:** manufacturers can save space otherwise used by a SIM tray.
- **Connected devices:** remote provisioning is useful for equipment deployed in places that are difficult to access.
- **Reduced physical logistics:** operators can reduce the need to manufacture, package and distribute removable cards.

### Limitations

- **Device compatibility:** not every phone, tablet, watch or modem contains an eUICC or supports the same eSIM features.
- **Operator support:** an operator must offer a compatible provisioning process.
- **Transfer procedures vary:** moving a profile to a replacement phone may require operator approval or a fresh activation.
- **Regional variants:** devices with the same marketing name can have different SIM capabilities in different markets.
- **Profile limits:** storage and simultaneous-use limits depend on the device.

eSIM therefore does not guarantee that every operator can be activated on every device. Compatibility must be checked at both ends.

## eSIM and mobile networks

An eSIM does not represent a new radio technology. Once a profile is active, the device uses the supported radio access technologies and frequency bands in the same general way as a device with a removable SIM.

An eSIM-equipped phone can use LTE or 5G when the device, subscription, operator network and local coverage support them. The eSIM itself does not make a connection faster, improve signal strength or provide 5G Standalone access.

For more on the network architecture behind modern mobile service, see [5G SA](/articles/5g-sa/) and [Orange Slovakia](/articles/orange-slovakia/).

## References and further reading

The GSMA defines the industry eSIM architectures and remote-provisioning specifications. The Android documentation describes the platform components used to support eSIM on Android devices. Semiconductor manufacturers also publish technical introductions to eSIM and iSIM hardware.

