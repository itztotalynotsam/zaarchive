---
title: "Retrieval-Augmented Generation"
description: "How retrieval-augmented generation grounds language models in a searchable document collection — and why retrieval quality matters more than the acronym."
category: "ai-machine-learning"
tags:
  - AI
  - RAG
  - LLMs
  - Retrieval
  - Search
type: "documentation"
created: "2026-12-08"
updated: "2026-12-15"
related:
  - zaarchive-itself
references:
  - title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks"
    url: "https://arxiv.org/abs/2005.11401"
    author: "Patrick Lewis et al."
    date: "2020"
    publisher: "arXiv"
    accessed: "2026-12-15"
  - title: "Retrieval-Augmented Generation for Large Language Models: A Survey"
    url: "https://arxiv.org/abs/2312.10997"
    author: "Yunfan Gao et al."
    publisher: "arXiv"
    accessed: "2026-12-15"
  - title: "Retrieval-augmented generation"
    url: "https://en.wikipedia.org/wiki/Retrieval-augmented_generation"
    publisher: "Wikipedia"
    accessed: "2026-12-15"
infobox:
  title: "Retrieval-Augmented Generation"
  fields:
    - label: "Also known as"
      value: "RAG"
    - label: "Proposed"
      value: "2020"
    - label: "Core idea"
      value: "Retrieve relevant passages, then generate with them in context"
    - label: "Main failure points"
      value: "Retrieval misses, noisy chunks, stale sources"
---

A large language model is good at producing fluent text, but its weights are not a database. It cannot reliably quote a document it has never seen, and it may confidently misremember something it saw during training. **Retrieval-augmented generation** — usually shortened to **RAG** — addresses this by giving the model a library card and an open book before asking it to answer.

The pattern is straightforward to describe and surprisingly subtle to make reliable. This entry explains the core architecture, the trade-offs hidden in each stage and why RAG is best understood as a search problem wearing a generation coat.

## The basic loop

A RAG system has two pipelines: one that prepares knowledge, and one that answers questions.

```text
Indexing (offline)
  documents → clean → chunk → embed → vector + keyword index

Answering (online)
  question → retrieve top-k chunks → assemble prompt
           → language model → answer with citations
```

This text-book version is enough to build a prototype. Production systems add reranking, filtering, caching, evaluation and careful access control around it.

### The retrieval step

Retrieval finds passages that are likely to help answer the query. Three families of method are common:

- **Sparse / keyword retrieval** (for example BM25) excels at exact names, codes and rare terms.
- **Dense retrieval** uses embeddings to match meaning even when wording differs.
- **Hybrid retrieval** combines both, which is often stronger than either alone.

A query such as *"What changed in Release 15?"* benefits from keyword matching on "Release 15". A query such as *"Why does fibre matter for mobile backhaul?"* may benefit from semantic matching to passages that use different words. Hybrid retrieval hedges against both failure modes.

### The generation step

The retrieved chunks are inserted into the model's context along with instructions. Ideally the prompt tells the model to answer only from the supplied evidence, say when the evidence is insufficient, and cite its sources. The model then synthesises an answer rather than relying on parametric memory.

Long-context models have not removed the need for retrieval. Putting every document into a prompt is expensive, slow and often counter-productive: relevant details can get lost among irrelevant ones. Retrieval is as much about excluding noise as including evidence.

## Where RAG goes wrong

Most disappointing RAG systems fail before the language model gets a chance. The table below lists the usual suspects.

| Stage | Failure | What it looks like |
| --- | --- | --- |
| Ingestion | Bad parsing | Tables flattened into nonsense, headings separated from text |
| Chunking | Wrong granularity | A definition split across two chunks, or one chunk containing five topics |
| Retrieval | Missed evidence | The right document exists, but the query returned something else |
| Ranking | Relevant-but-not-best | A vaguely related passage outranks the precise one |
| Generation | Unfaithful answer | The model adds a fact absent from the supplied evidence |
| Evaluation | Vague success | The demo looks good, but nobody measures failures |

A useful rule: **a RAG answer is only as trustworthy as the passage it was allowed to read.**

### Chunking is a design decision

Fixed-size chunking is simple, but documents have structure. A Markdown archive already has headings, lists, tables and links. Splitting on semantic boundaries — a section, a table row, a definition — usually preserves meaning better than blindly cutting every 500 tokens.

Good chunks are:

- **Self-contained** enough to make sense without their neighbours.
- **Topically focused** so one embedding represents one main idea.
- **Annotated with context**, such as the document title and heading trail.
- **Traceable** back to a source URL and, where possible, a section anchor.

Overlap between adjacent chunks can reduce boundary losses, but too much overlap creates duplicate evidence and inflates the index.

### Citations are an output, not a decoration

A citation should let a reader verify the claim. That means the answer needs to attach claims to specific passages, and the interface needs to show the source clearly. If a model lists a document at the end without indicating which sentence it supports, the user still has to do all the verification work.

## RAG and ZAARCHIVE

ZAARCHIVE uses a much simpler retrieval model: a build-time search index with field boosts and prefix matching, running entirely in the browser. It is not an LLM. That is deliberate — the site is [static and backend-free](/articles/zaarchive-itself/), and its corpus is small enough that a transparent keyword index is fast and predictable.

RAG could be added later as an optional layer without changing the archive's publishing model. Its retrieval step could reuse the same Markdown corpus and metadata, and every answer could cite the canonical article URL. The archive's raw Markdown, stable links and machine-readable index exist partly to make that future integration straightforward.

## Evaluating a RAG system

A serious evaluation separates three questions:

1. **Retrieval quality:** did the system find the passages that contain the answer?
2. **Faithfulness:** is every claim in the generated answer supported by those passages?
3. **Usefulness:** does the answer actually resolve the user's question?

Metrics such as recall@k, mean reciprocal rank and answer faithfulness help, but the most revealing tool is a small set of real questions with known evidence. Without that set, teams optimise vibes.

RAG is not a cure for unreliable models, and it is not a substitute for curated knowledge. It is a way of connecting a generator to a source of truth. Build the source of truth first.
