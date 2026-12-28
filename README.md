# Harkare-Yantra · हर्करे-व्याकरणयन्त्रम्

**A digital reconstruction of Gunde Rao Harkare’s Sanskrit Grammar Machine.**

Gunde Rao Harkare (1887–1979), a Hyderabad judge and Pāṇinian scholar, built a machine that taught the *Aṣṭādhyāyī* with coloured bulbs. This app simulates Pāṇinian derivation in the spirit of his design. It is not a copy of the original hardware.

![The derivation of ātitheyaḥ at step 9 of 12](docs/screenshot.png)

## Use it

Open `index.html` in any modern browser. It is one file and needs no internet, so it works on a classroom projector or a phone.

| To | Do this |
|---|---|
| Step through a form | ◀ ▶ or the arrow keys |
| Play the whole prakriyā | **Run** or the space bar |
| Go to the step where a sūtra fires | Press its bulb |
| Derive another word | **Any word**, then type it in Devanagari, Telugu or IAST |
| See the bulbs as on Harkare’s machine | **Harkare’s layout**, above the board |
| Switch between Devanagari and IAST | **IAST** button |

The board shows one tile with a bulb for every sūtra, in the order of the Aṣṭādhyāyī. The current sūtra glows, applied sūtras stay dimly lit, sūtras still to come are white tiles with a grey bulb, and sūtras not needed are faded. A blocked sūtra is crossed out, for example 6.1.102 in रामौ.

## What is inside

Nine forms, 95 steps and 51 sūtras.

| Form | Source | Steps |
|---|---|---|
| ध्यायं ध्यायम् | *Prabhāvatī-Pradyumnam* 2/143 | 10 |
| आतिथेयः | *Prabhāvatī-Pradyumnam* 1/29 | 12 |
| कुत्रत्यः | *Prabhāvatī-Pradyumnam* 4/50 | 12 |
| रामः, रामौ, रामाः | paradigm | 31 |
| रामम्, रामेण | paradigm | 13 |
| भवति | paradigm | 17 |

These nine derivations are encoded by hand. The sūtra sequences of Harkare’s three forms follow Chapter 5.3 of Bolli Sathyam’s thesis (Osmania University).

Where a suffix is introduced, the app gives its page in Harkare’s *Pratyayakośa* (Hyderabad, 1983). Only page numbers are given: the text of the dictionary is still in copyright and is not included.

## Any word

Under **Any word**, the app derives other Sanskrit words. Type a finished word and choose one of the possible analyses, or build a form from a stem or root. These derivations are **not hand-made**: they come from [Prakriyā-Dīpikā](https://github.com/drsathyambolli/prakriya-dipika), a Pāṇinian engine by the same author, kept here as one file, `engine/prakriya-dipika.js`. It runs inside the page, so this also works offline.

- It knows 266 roots and most of their causatives in all the lakāras of classical Sanskrit (not the Vedic leṭ), with one upasarga; eleven kṛt suffixes and lyap; and the common nouns, numerals and pronouns.
- It does not make compounds or taddhita suffixes, or the present of some roots.
- It lists what grammar allows, not what the word means in a sentence. Type one word at a time, without sandhi with its neighbours.
- The order of the rules may differ from the nine hand-made forms. No scholar has checked these derivations. Check a result before citing it.

To update the engine, copy `prakriya-dipika.js` from its repository into `engine/` and run `python3 build.py`.

## Harkare’s machine in the sources

The machine was shown at the International Sanskrit Computational Linguistics Symposium in Hyderabad in 2009. Gérard Huet showed photographs of it in his [Distinguished Lecture](https://www.youtube.com/watch?v=bxkp_fuZkks) at the University of Hyderabad on 7 November 2019, and called it a partial prototype, left incomplete for want of funds. In his photograph the panels are labelled for the eight adhyāyas and their pādas, beside the words *saṃjñā*, *prakṛti*, *pratyayāḥ* and *prakriyā*. The board in this app follows the same order; its colours are our own.

**Harkare’s layout**, above the board, arranges the bulbs as in that photograph: one panel for each pāda, with adhyāyas 6 to 8 above, 3 to 5 in the middle, and 2 and 1 below. On the machine, steps go down after 8.1, under chalk letters that seem to read *pūrvatrāsiddham*; we take them to be the tripādī (8.2 to 8.4). The dial has the words *sup*, *tiṅ*, *kṛt* and *taddhita*, and others that cannot be read. How the steps and the dial were used is our guess. The drawing is new; the photograph is not reproduced.

The front matter of *Prabhāvatīpradyumnam* (2nd ed., Hyderabad, 2005) has a photograph of Harkare with his machine, calls the scheme “Sanskrit Grammar Made Easy”, and lists these reports:

- *Bharat Vani* (Sanskrit), Poona, 30 January 1965
- Government of India News Reel No. 856, “Sanskrit Made Easy”, March 1965
- *Organiser*, Delhi, 19 May 1965
- *The Deccan Chronicle*, Hyderabad, 30 May 1965
- *The Hindu*, Madras, 29 August 1965
- *Veda Vani* (Hindi), Banaras, vol. 19, no. 9, p. 7

## Add a form

Load a JSON file under **Notes → Adding a form**, or add it to `data/derivations.json`. Example:

```json
{
  "id": "ramam",
  "form": "रामम्",
  "source": "rāma, 2nd case singular",
  "meaning": "Rāma (object)",
  "steps": [
    {"s": "1.2.45", "w": "राम{prakrti}", "g": "rāma is a prātipadika."},
    {"s": "4.1.2", "w": "राम{prakrti} + अम्{pratyaya}", "g": "The second-case singular ending is am."},
    {"s": "6.1.107", "w": "रामम्{rupa}", "g": "The earlier vowel alone replaces both."}
  ]
}
```

- `s` is the sūtra, `w` the state of the word and `g` a short gloss.
- Slots are joined by ` + `. Each has one role: `prakrti`, `vikarana`, `pratyaya`, `adesa`, `agama`, `pada` or `rupa` (the finished form).
- An it-marker goes in square brackets and is struck through: `राम{prakrti} + स्{pratyaya}[उ]`.
- `"blocks": "6.1.102"` marks a sūtra blocked at that step. `"blockedBy"` marks a step whose own sūtra is then blocked.
- Optional: `"k": ["अम्", 35]` on a step gives a page of the *Pratyayakośa*, and `"verse"` on a form quotes the line where it occurs.
- A sūtra that is not yet on the board must first be added to `data/sutras.json`.

## Develop

```bash
python3 build.py      # joins src/ and data/ into index.html
node tests/test.js    # checks the data, the counts and the engine
```

## Cite

Bolli Sathyam. 2027. Harkare-Yantra: A Digital Reconstruction of Gunde Rao Harkare’s Sanskrit Grammar Machine. Demonstration, 9th International Sanskrit Computational Linguistics Symposium (ISCLS 2027), Deccan College, Pune.

## Licence

Code and data: MIT, © 2026 Dr. Bolli Sathyam. The embedded fonts, Noto Sans and Noto Sans Devanagari, are under the SIL Open Font License 1.1 (`src/fonts/`).
