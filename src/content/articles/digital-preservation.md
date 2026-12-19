---
title: "Digital Preservation"
description: "Why keeping digital knowledge alive takes active work — and the practical strategies archivists use against bit rot, format obsolescence and link rot."
category: "research"
tags:
  - Digital Preservation
  - Archives
  - Bit Rot
  - Research
  - Standards
type: "research"
created: "2026-12-06"
updated: "2026-12-14"
related:
  - zaarchive-itself
  - history-of-encyclopedias
  - the-dress-that-divided-the-internet
references:
  - title: "Digital preservation"
    url: "https://en.wikipedia.org/wiki/Digital_preservation"
    publisher: "Wikipedia"
    accessed: "2026-12-14"
  - title: "Digital Preservation"
    url: "https://www.loc.gov/programs/digital-preservation/"
    publisher: "Library of Congress"
    accessed: "2026-12-14"
  - title: "Reference Model for an Open Archival Information System (OAIS)"
    url: "https://public.ccsds.org/pubs/650x0m2.pdf"
    publisher: "Consultative Committee for Space Data Systems"
    date: "2012"
    accessed: "2026-12-14"
  - title: "Internet Archive"
    url: "https://archive.org/"
    publisher: "Internet Archive"
    accessed: "2026-12-14"
---

Paper rots, burns and tears, but a book left on a dry shelf can still be readable after centuries without anyone actively maintaining it. Digital files do not have that luxury. A file survives only while someone keeps copying it onto media that still work, in formats that still make sense, with enough context to understand what it means.

**Digital preservation** is the set of policies, strategies and actions that keep digital information accessible and usable over the long term. It is less about a magical permanent storage medium — none exists — and more about a continuous practice of care.

## The threats are mundane before they are dramatic

Preservation failures rarely look like a single catastrophe. They accumulate quietly.

| Threat | What happens | Typical defence |
| --- | --- | --- |
| Media failure | Disks, tapes or flash memory degrade or controllers fail | Multiple copies on different media |
| Bit rot | Stored bits change undetected | Checksums and periodic fixity checks |
| Format obsolescence | Software that reads a format disappears | Open formats and format migration |
| Link rot | A citation's URL stops resolving | Web archives and captured metadata |
| Loss of context | Nobody remembers what a file is or who made it | Descriptive metadata and documentation |
| Organisational neglect | Funding, staff or attention move elsewhere | Policies, succession and simple workflows |

The last row is often the most dangerous. A perfectly redundant backup in a format nobody understands, maintained by nobody, is not preserved. It is merely stored.

## Core strategies

### Replication

The oldest and most effective defence is simple: keep more than one copy, in more than one place, on more than one kind of storage. The familiar **3-2-1 rule** suggests at least three copies, on two different media types, with one copy off-site. For personal archives, an external drive plus a reputable cloud copy can approximate this. For institutions, geographic replication and offline copies are common.

Replication protects against hardware loss. It does not by itself protect against silent corruption, because copying a damaged file faithfully copies the damage too.

### Fixity checking

A **checksum** or cryptographic hash is a short fingerprint of a file. Store the hash when the file is ingested and recompute it later; if the hashes differ, the file has changed. Periodic fixity checking detects bit rot and accidental modification before they spread into every backup.

For a small archive, a scheduled script that hashes files and compares the results with a saved manifest is enough to make silent corruption visible. For larger collections, dedicated preservation systems automate this process and manage repair from a healthy replica.

### Format strategy

Some formats are far easier to preserve than others. Plain text, uncompressed images, PDF/A, CSV and well-documented container formats reduce dependence on a single vendor's software. **Open formats** are not automatically safe — someone still has to implement and maintain readers — but their public specifications make independent recovery possible.

When formats age, archivists choose between two broad paths:

- **Migration:** convert files into a newer format. This keeps content usable now but may lose structure or introduce errors.
- **Emulation:** preserve the original file and provide an environment that can run the old software. This preserves behaviour but requires ongoing technical work.

Most programmes use both, and record every transformation so that future users can tell what was changed.

### Metadata and context

A file without context is an artefact without a label. Useful preservation metadata includes:

- title, creator and date;
- provenance — where the file came from;
- rights and licence information;
- relationships to other files or versions;
- technical details such as format, encoding and software;
- a persistent identifier and canonical URL.

The value of metadata becomes obvious the moment an old folder is opened and nobody can tell whether `final_v2_reallyfinal.docx` was the published version.

## The web is a special case

Web content is exceptionally fragile. Pages change silently, links rot, scripts stop working when third-party services disappear, and platforms remove content without notice. A citation to a live page is therefore a moving target.

**Web archiving** captures a page's content and resources at a point in time and gives the capture its own persistent URL. The Internet Archive is the best-known example, but national libraries, universities and community projects also run web archives. For small publishers, good practice is modest: use stable URLs, avoid renaming pages, publish dates and sources, and link to archived copies when citing volatile pages.

ZAARCHIVE's own approach is to prefer plain HTML and Markdown over JavaScript-dependent content, keep article URLs stable, and store citations with retrieved dates. It is a small site, but the same principles scale.

## A preservation checklist for a personal archive

A personal knowledge archive does not need a space agency's reference model. It does need a few deliberate habits:

1. **Use durable source formats.** Markdown and images with open specifications are a strong default.
2. **Keep copies in more than one failure domain.** Local disk alone is one accident away from loss.
3. **Check that restores work.** A backup that has never been restored is a hypothesis.
4. **Record checksums and test them occasionally.**
5. **Write dates, sources and versions into the content itself.**
6. **Export from proprietary platforms.** A note trapped in one app is hostage to that app.
7. **Document the workflow.** Future-you, or whoever inherits the archive, should know how it fits together.

The ZAARCHIVE article you are reading is itself a Markdown file in a Git repository. Git provides history and distributed copies; the build process validates links and metadata; the public HTML adds discoverability. None of this guarantees permanence. It simply makes the archive easier to keep alive.

## Open questions

Digital preservation is full of unresolved trade-offs. How much of a dynamic web experience should be captured? When is a migrated file a faithful copy, and when is it a new work? What do libraries owe future readers of data formats that require obsolete hardware? And how do small archives avoid relying on the long-term survival of a handful of cloud companies?

The archive's answer is pragmatic: keep the essential form simple, write down what you know, make copies, and expect to migrate. Permanence is not a property of a file. It is a practice maintained by people.
