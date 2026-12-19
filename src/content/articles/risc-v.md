---
title: "RISC-V"
description: "An introduction to RISC-V, the free and open instruction set architecture that anyone can implement without royalties."
category: "hardware"
tags:
  - RISC-V
  - CPUs
  - Open Standards
  - Hardware
type: "article"
created: "2026-12-07"
updated: "2026-12-13"
related:
  - zaarchive-itself
infobox:
  title: "RISC-V"
  fields:
    - label: "Type"
      value: "Instruction set architecture"
    - label: "Style"
      value: "Load-store RISC design"
    - label: "Origin"
      value: "UC Berkeley, 2010"
    - label: "Steward"
      value: "RISC-V International"
    - label: "Specifications"
      value: "Open, permissively licensed"
references:
  - title: "RISC-V"
    url: "https://en.wikipedia.org/wiki/RISC-V"
    publisher: "Wikipedia"
    accessed: "2026-12-13"
  - title: "RISC-V specifications"
    url: "https://riscv.org/technical/specifications/"
    publisher: "RISC-V International"
    accessed: "2026-12-13"
  - title: "The RISC-V Instruction Set Manual"
    url: "https://riscv.org/technical/specifications/"
    publisher: "RISC-V International"
    accessed: "2026-12-13"
---

A processor's **instruction set architecture** (ISA) is the contract between software and hardware. It defines which operations a CPU understands, how registers are organised and how memory is addressed. For decades, most commercial CPUs implemented proprietary ISAs: x86 in PCs and servers, ARM in phones and increasingly in laptops. **RISC-V** offers a different arrangement. Its specifications are open, and anyone can implement them without paying royalties.

## Where it came from

RISC-V began in 2010 as a research project at the University of California, Berkeley, where computer scientists wanted a clean, extensible instruction set for architecture research. The name means "RISC five", following earlier Berkeley RISC designs. Rather than keeping the ISA proprietary, the project published it openly, and adoption grew beyond universities into startups, chip companies and standards bodies.

Today the specification is developed under the stewardship of **RISC-V International**, a global non-profit organisation. The base ISA is stable, and a growing family of extensions adds features such as multiplication, atomics, vector processing and compressed instructions.

## How the ISA is organised

RISC-V is modular. Instead of one enormous mandatory instruction set, it starts with a small base and adds optional extensions.

| Part | Purpose | Examples |
| --- | --- | --- |
| Base integer ISA | Minimal complete instruction set | RV32I, RV64I |
| Standard extensions | Common features with agreed encodings | M for multiply/divide, A for atomics, F/D for floating point, C for compressed instructions |
| Profiles | Named combinations for a market | Microcontroller, application processor |
| Custom extensions | Implementation-specific additions | Vendor accelerators or specialised instructions |

The **I** in RV32I means the 32-bit base integer instruction set; **RV64I** is the 64-bit version. A processor described as **RV64GC** typically implements the 64-bit base plus general-purpose extensions including compressed instructions. This composability lets designers start small for a microcontroller and scale up to an application-class core without changing fundamental conventions.

RISC-V is a load-store architecture. Arithmetic instructions operate on registers; memory is reached through explicit load and store instructions. That simplicity keeps decoding manageable and gives silicon designers room to optimise pipelines, caches and power use.

## Why open matters — and what it does not mean

RISC-V's open licensing lowers a real barrier. A startup or university can design a CPU core without negotiating a proprietary ISA licence, and researchers can publish implementations freely. The ISA is also designed to remain usable for decades, with ratified extensions and a stable base.

It is important not to overstate the openness:

- **An open ISA is not automatically open-source hardware.** A chip implementing RISC-V may still have proprietary logic, documentation and fabrication.
- **RISC-V does not guarantee performance.** The ISA describes what a processor can do, not how fast or efficiently it does it. Microarchitecture and manufacturing determine that.
- **Fragmentation is a risk.** Custom extensions can differentiate products but also break software portability if used carelessly. Profiles exist partly to prevent this.

These distinctions matter when comparing RISC-V with ARM or x86. RISC-V changes the licensing and governance layer; it does not remove the engineering work of building a competitive processor or a software ecosystem.

## Where RISC-V is showing up

Three areas are especially active:

1. **Microcontrollers and embedded systems.** Small RISC-V cores fit naturally into low-cost control chips, sensors and storage devices.
2. **Specialised accelerators.** Engineers can add custom instructions for AI, signal processing or networking without designing an ISA from scratch.
3. **Application processors and servers.** More ambitious cores target Linux-capable devices, laptops and data-centre workloads, though the software ecosystem is still maturing.

Software support has grown alongside the hardware. Compilers such as GCC and LLVM support RISC-V, Linux runs on several RISC-V platforms, and open-source operating systems and toolchains make experimentation accessible to hobbyists as well as companies.

## The long view

Historically, successful ISAs survived because a large software ecosystem formed around them. x86 and ARM both benefited from decades of tools, operating systems and developer familiarity. RISC-V is attempting something unusual: building a similar ecosystem around an open, modular standard from the beginning.

Whether RISC-V dominates any particular market is an open question. It does not need to replace x86 overnight to matter. By making the hardware-software contract a public standard available to anyone, it gives chip designers an option that did not exist at this level of maturity before — and that alone is already shaping the next generation of hardware.
