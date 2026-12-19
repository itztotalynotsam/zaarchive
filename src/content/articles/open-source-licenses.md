---
title: "Open Source Licenses — From GNU GPL to today's ecosystem"
description: "A brief history of the major open source licenses, their philosophical roots, and how they've shaped the modern software supply chain."
category: "software-projects"
tags: [Open Source, Licenses, GNU GPL, MIT, Apache, Software Freedom]
type: "article"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - risc-v
infobox:
  title: "License lineage"
  fields:
    - label: "First major copyleft"
      value: "GNU GPL v1 (1989)"
    - label: "Permissive alternative"
      value: "MIT License (1988/1990s popularisation)"
    - label: "Corporate-friendly permissive"
      value: "Apache License 2.0 (2004)"
    - label: "Most widely used"
      value: "MIT and Apache 2.0 consistently rank top in industry surveys"
references:
  - title: "License list — Open Source Initiative"
    url: "https://opensource.org/licenses"
    publisher: "Open Source Initiative"
    accessed: "2026-12-19"
    note: "OSI-certified license registry."
  - title: "GNU GPL — GNU Project"
    url: "https://www.gnu.org/licenses/gpl-3.0.en.html"
    publisher: "Free Software Foundation"
    accessed: "2026-12-19"
---
Open source licensing has been a foundational force in modern software, but the landscape was not always this diverse. The roots go back to the 1980s and the free software movement, which sought to guarantee users the freedom to run, study, modify and redistribute code.

## The early copyleft: GNU GPL

The GNU General Public License (GPL), first version released in 1989 by the Free Software Foundation, was the first widely adopted copyleft license. "Copyleft" uses copyright law to ensure that downstream users receive the same freedoms: any modified version must also be open under the same terms. GPL v2, released in 1991, became the de facto standard for open source software throughout the 1990s and 2000s, powering Linux, Perl, MySQL and countless other projects.

The GPL's viral nature — if you link against GPL code, your whole work must also be GPL — drew both passionate supporters and vocal critics. Companies building proprietary products on GPL code often found themselves facing licensing dilemmas, which spurred the development of alternatives.

## The rise of permissive licenses

By the 2000s, many organisations wanted the benefits of open source without the copyleft restrictions. The MIT License, a minimal permissive license dating back to the 1980s, saw a surge in adoption as platforms like GitHub made open source sharing easier. The Apache License 2.0 (2004) added an explicit patent grant and anti‑tivoisation clause, making it attractive for corporate-backed projects. Today MIT and Apache 2.0 consistently rank as the two most widely used open source licenses in industry surveys, powering everything from React and .NET to Kubernetes and Android.

## License proliferation and compatibility

The 2010s and 2020s saw an explosion of specialized licenses: AGPL for server-side software, MPL for mixed proprietary‑open source code, and dozens of vendor‑specific licenses. The Open Source Initiative maintains a registry of over 100 OSI‑certified licenses, but compatibility became a real concern — a project depending on multiple licenses might face conflicting terms. Tools like `licensee` and `scancode-toolkit` help automate compliance checking, but the sheer variety still trips up many development teams.

## License viability and sustainability

Choosing a license is no longer just a philosophical statement; it's a business decision. Permissive licenses lower the barrier for adoption and corporate contribution, while copyleft licenses ensure the project stays open if it gains commercial traction. Some projects dual‑license (e.g., Elasticsearch, Redis) to gain enterprise customers while keeping the core open. Others use the Business Source License (BSL) as a time-limited bridge to full openness.

## What to watch

The next frontiers in licensing include source-available models that sit between "fully open" and "fully proprietary," legislative efforts to standardise open source obligations, and the growing role of license compliance in AI training data. How the ecosystem balances openness, sustainability and commercial viability will shape the next generation of software infrastructure.