---
title: "Rubber Duck Debugging"
description: "Explaining code to a toy duck sounds like a joke until it fixes your bug. A short field guide to the most quietly useful ritual in software engineering."
category: "random"
tags:
  - Debugging
  - Rubber Ducks
  - Software Culture
  - Random
  - Funny
type: "article"
created: "2026-12-03"
updated: "2026-12-12"
related:
  - banana-equivalent-dose
  - zaarchive-itself
infobox:
  title: "Rubber duck debugging"
  fields:
    - label: "Also known as"
      value: "Rubber ducking"
    - label: "Popularised by"
      value: "The Pragmatic Programmer (1999)"
    - label: "Essential equipment"
      value: "One rubber duck, real or imagined"
    - label: "Typical duration"
      value: "Until you hear yourself say the wrong thing"
    - label: "Required dignity"
      value: "Optional"
references:
  - title: "Rubber duck debugging"
    url: "https://en.wikipedia.org/wiki/Rubber_duck_debugging"
    publisher: "Wikipedia"
    accessed: "2026-12-12"
  - title: "The Pragmatic Programmer: Your Journey to Mastery"
    author: "Andrew Hunt and David Thomas"
    publisher: "Addison-Wesley"
    date: "1999"
    note: "20th anniversary edition published in 2019."
  - title: "The Rubber Duck Debugging Story"
    author: "Andrew Hunt"
    publisher: "The Pragmatic Bookshelf"
    accessed: "2026-12-12"
---

A programmer is stuck. They have stared at the same function for forty minutes. They call a colleague over, begin explaining the problem, and halfway through a sentence stop and say: *"Oh. Never mind. I see it."* The colleague has not spoken yet. The bug has been found by the act of explaining.

**Rubber duck debugging** turns that everyday experience into a technique. Instead of a patient colleague, you explain your code to a rubber duck. The duck does not know JavaScript. It does not need to.

## The method

The ritual is simple enough to fit on a sticky note:

1. **Place the duck beside your screen.** A real toy is traditional; an imaginary duck is acceptable. A houseplant, a mug or a small plastic dinosaur may be substituted without loss of function.
2. **State what the code is supposed to do.** Out loud, in plain language, as if the duck has never seen the project.
3. **Walk through what the code actually does.** Line by line, or step by step at the level that matters.
4. **Explain every assumption.** What is in the variable? Which function runs first? Can that value ever be empty? What happens when the request fails?
5. **Listen for the moment you hesitate.** That is usually where the bug lives.

The technique works best when you resist the urge to summarise. The bug hides in the sentence you skip because it is "obviously fine".

## A worked example

Suppose a page shows an empty list when it should show three articles. The internal monologue goes nowhere. The duck gets this:

> "The function fetches the index and returns the articles. Then I filter for published ones. Then I sort by date. Then I slice the first five. The list is empty, so either there were no articles, the filter removed them all, or the fetch returned nothing. Wait — the fetch runs before the index has loaded, and I catch the error and return an empty array. There it is."

The duck did not identify the race condition. The programmer did, because saying "or the fetch returned nothing" made the silent error handler impossible to ignore.

```js
async function loadArticles() {
  try {
    const response = await fetch('/articles/index.json');
    return await response.json();
  } catch {
    // The bug was here: every failure looked like "no articles".
    return [];
  }
}
```

The lesson is not "never catch errors". It is that explaining code converts a vague mental blob into statements that can be checked.

## Why does it work?

Several well-known cognitive effects are probably involved. Explaining forces you to translate compressed intuition into sequence and cause. That translation exposes gaps. You also adopt a listener's perspective: the duck needs context, so you notice which context you never verified. And unlike a human colleague, the duck never interrupts to suggest its own theory, so your train of thought stays yours.

Computer science educators use a version of this with students: ask them to explain the algorithm aloud to a partner or to the class. The improvement often happens before any feedback is given. The listener is almost incidental. The explanation is the debugger.

### The duck is not magic

Rubber duck debugging is not a substitute for tools. It will not find a race condition that only appears under load, and it cannot reason about a system you refuse to inspect. It is a **first-pass technique**: cheap, immediately available and effective against the large class of bugs caused by fuzzy thinking. It pairs well with breakpoints, logs, tests and the occasional conversation with someone who actually knows the codebase.

## A small taxonomy of duck-heard bugs

| What you say to the duck | What it usually means |
| --- | --- |
| "This value is always defined here." | It is undefined in exactly one code path you forgot. |
| "Then the loop runs once." | It runs zero times, or forever, or on the wrong collection. |
| "The API returns the user." | The API returns a wrapper object containing the user, two levels down. |
| "This is just a simple regex." | Cancel your evening plans. |
| "It works on my machine." | Your machine has a cache, an environment variable or a file the other machine lacks. |
| "I don't even need to explain this part." | Explain that part. |

## Duck etiquette

Purists insist on a physical duck, ideally one that squeaks when squeezed after a bug is fixed. Remote teams sometimes keep a shared "duck channel" where asking a question in writing produces the same effect as speaking to a toy. The medium does not matter much. What matters is the commitment to explain without skipping.

There is also a social benefit: explaining to the duck first means that when you do ask a colleague, you arrive with a clearer question. That is a kindness to both of you.

## A serious technique wearing a silly hat

Rubber duck debugging is funny because the image is absurd. Under the joke is a serious claim about how understanding works: we often know less than we think, and articulation is a test of knowledge. The same principle underlies design reviews, teaching, technical writing and [why I keep this archive](/articles/why-i-built-zaarchive/). Writing something down for someone else is how you find out what you actually meant.

So keep a duck on your desk. It costs almost nothing, never checks its phone during your explanation and has an excellent track record. If you want another piece of scientific folklore for the same shelf, try [the banana equivalent dose](/articles/banana-equivalent-dose/).
