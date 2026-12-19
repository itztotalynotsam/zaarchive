---
title: "The Enigma Machine: Rotors, Keys and the Codebreakers"
description: "The Enigma machine was a German rotor cipher device used for secret communications. Its cracking at Bletchley Park shaped the course of the Second World War."
category: "hardware"
tags: [Hardware, Cryptography, History, Computing]
type: "article"
created: "2026-12-19"
updated: "2026-12-19"
related:
  - turing-test
  - punch-card
  - risc-v
infobox:
  title: "Enigma machine"
  fields:
    - label: "Type"
      value: "Electromechanical rotor cipher machine"
    - label: "Used by"
      value: "German military and diplomatic services"
    - label: "Key parts"
      value: "Rotors, reflector, plugboard, keyboard, lamps"
    - label: "First broken"
      value: "Polish Cipher Bureau, from 1932"
    - label: "Wartime work"
      value: "Bletchley Park, UK, from 1939"
references:
  - title: "Enigma machine"
    url: "https://en.wikipedia.org/wiki/Enigma_machine"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
  - title: "Cryptanalysis of the Enigma"
    url: "https://en.wikipedia.org/wiki/Cryptanalysis_of_the_Enigma"
    publisher: "Wikipedia"
    accessed: "2026-12-19"
---

The Enigma machine looks like a typewriter in a wooden box. Press a letter key, and a lamp lights up with a different letter. Behind the simple interface is a maze of wires and rotating wheels that scrambles each letter using a secret setting that changes every day.

Germany used Enigma machines for military and diplomatic traffic in the 1920s and 1930s. In the Second World War, the German armed forces relied on Enigma for a huge volume of messages. Breaking that traffic became one of the most important intelligence efforts of the war.

## How it works

The machine is an electrical cipher. When a key is pressed, current flows through several components:

- A **plugboard** that swaps some pairs of letters.
- A set of **rotors**, each with internal wiring, that turn like wheels when keys are pressed.
- A **reflector** that sends the current back through the rotors.
- A **lampboard** that lights the output letter.

Because the rotors move with every key press, the same letter typed twice usually produces different output letters. The machine is symmetric: if a letter maps to another in one direction, the reverse mapping holds, which means a letter never encrypts to itself.

The secret settings included the choice and order of rotors, the ring settings, the starting position of the rotors and the plugboard connections. These settings changed daily, which made the cipher hard to break.

## Cracking Enigma

Polish mathematicians did the first major work. In the early 1930s, the Polish Cipher Bureau, led by Marian Rejewski and colleagues Jerzy Różycki and Henryk Zygalski, used mathematics and German operating mistakes to reconstruct the machine and break messages. They built machines called "bombas" to find daily settings.

In July 1939, with war approaching, Poland shared its methods with Britain and France. At Bletchley Park, British codebreakers built on that work. Alan Turing and Gordon Welchman designed an improved electromechanical device called the Bombe, which tested many rotor settings quickly.

Breaking Enigma also depended on human error. Operators sometimes chose predictable settings, reused keys or sent the same message in slightly different forms. Codebreakers used these patterns, called "cribs", to attack messages. The capture of naval Enigma materials from German ships and submarines, including U-110 in 1941, gave Bletchley Park access to codebooks and spare parts.

The Lorenz cipher, used for high-level German messages, was attacked separately with the Colossus, one of the first electronic programmable computers.

## Secrecy and legacy

The work at Bletchley Park stayed secret for decades after the war. Many of the people who worked there, including thousands of women in supporting roles, could not speak about their contributions. The story became public in the 1970s.

Enigma machines are now museum pieces and collector's items. The mathematics and engineering behind their analysis helped build the fields of modern cryptography and computing. The Bombe was a special-purpose machine, not a general computer, but it showed how machines could automate parts of difficult reasoning.

## Why it matters

Enigma is a story about the limits of technology without good practice. The machine was strong, but human habits and operational mistakes gave analysts a way in. It is also a story about cooperation: Polish mathematicians, British codebreakers and intelligence from captured ships all mattered.

The war effort around Enigma connects to another strand of computing history, the theoretical work of [Alan Turing](/articles/turing-test/) and the early data machines that used [punch cards](/articles/punch-card/).

## See also

- [The Turing test](/articles/turing-test/)
- [Punch cards](/articles/punch-card/)
- [RISC-V](/articles/risc-v/)
- [Hardware category](/categories/hardware/)
