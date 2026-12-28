# Direction

What separates a good video from slides with effects is direction: what is seen, in which order and for how long.

## Shot list

Write it like this before building anything, one row per shot.

| # | Shot | Time | What is seen | Text on screen | Movement | Entry |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Wide, title | 5 s | Title over a grid | «¿Por qué flota un barco de acero?» | Letters rise out of a blur; underline | corte |
| 2 | Medium, drama | 8 s | A screw sinks, a ship stays up | «Los dos son de acero» | Fast fall in air, slow in water | barrido |
| 3 | Close to wide, diagram | 12 s | The ship pushes water away, the arrows appear | Three captions, one per beat | Camera pulls back | empuje |

A structure that works:

1. **Hook** (3 to 5 s). The title as a question or a promise.
2. **Problem** (8 to 12 s). A scene or an example where something is odd or goes wrong. The problem comes before the definition.
3. **Idea** (10 to 15 s). The concept, built piece by piece.
4. **Example** (10 to 15 s). The concept at work in one concrete case.
5. **Contrast or rule** (8 to 10 s). What changes once you know it: before and after, yes and no.
6. **Close** (4 to 6 s). One sentence to remember.

## Kinds of shot

- **Wide.** The whole thing: a full diagram, the title. It situates.
- **Medium.** One or two elements with air around them. The everyday shot.
- **Close.** One element fills the frame. It points at what matters.

Alternate them: three of the same kind in a row are dull. Inside a diagram, change shots with the camera (`Video.camara`) and keep the cuts for a change of idea.

## Rhythm

- **A beat every 1.5 to 3 seconds.** A beat is one new thing to look at. If nothing changes in 3 seconds there is time to spare; if two things enter at once, the eye loses one.
- **Reading time:** half a second plus a third of a second per word, counted from when the text has finished entering. A sentence of 9 words needs 3.5 s at rest.
- **Let the end of each shot breathe**, 0.7 to 1 s before the transition.
- **Stagger**: 0.03 to 0.06 s between letters, 0.08 to 0.15 s between items of a list, 0.4 to 0.9 s when each item has to be read.

## Movement

- **Curves.** What enters uses `suave` (long braking). What appears with character (a pill, a bubble, a node) uses `tension` (overshoots and comes back). Camera and transitions use `cine` or `expo.inOut`. What leaves uses `power2.in` and takes half as long as the entry. `none` only for progress bars and slow drifts.
- **Durations.** Entries 0.5 to 0.9 s, exits 0.3 to 0.5 s, camera 1.2 to 1.8 s, emphasis 0.25 s.
- **Nothing just appears.** Each element comes from somewhere (position, scale, mask or stroke), and from the side the information comes from: the next thing from the right, a result from its cause.
- **Secondary movement.** While a shot is at rest something moves slowly: a 3 % scale drift, the lights, water, a character breathing. Without it the shot looks like a slide.
- **Layers.** Lights, texture (grid or dots), content, vignette and grain. The background moves less than the content.
- **One important thing per shot**, and it carries the accent colour. If everything is accented, nothing stands out.
- **Continuity.** An element that goes on into the next shot keeps its place and size, or the camera takes it there.

## Transitions

| `data-entrada` | When |
| --- | --- |
| `corte` | Same idea, another angle. The default |
| `barrido` | Change of section. A panel of colour crosses the frame |
| `empuje`, `subida` | On to the next step of a sequence |
| `cortina` | From a dark scene to a light one, or back |
| `fundido` | Soft change of tone; not between two shots full of text |
| `zoom` | Into a detail of the previous shot |
| `iris` | Close |

Do not repeat a transition more than twice in a video, except the cut.

## Type

- Headlines of 96 to 150 px, text of 36 to 46 px, nothing under 24 px: the video will be seen on a phone or embedded small.
- One headline per shot, under 8 words and with a verb.
- About 15 new words per shot at most, not counting code.
- Code in pieces of 8 lines at most, with the line that matters marked.
- In Spanish: «» quotes and the opening ¿ and ¡.

## Drawing and acting

- **Draw the thing itself** when it has a shape. Your own SVG: flat shapes, rounded corners, colours of the theme only, and each part that will move as its own element with a class.
- **Act out the problem with two characters at most** (`persona` and `agente` in the kit). `agente` is a robot: use it for an AI or a machine, not as decoration. Emotion is in the gestures, and a gesture changes just before the sentence that explains it.
- A dialogue is two or three short bubbles.
- One visual metaphor per video, kept in every shot.
- Use a `clara` scene for the shot with the key idea: the change of light marks the moment.

## Before rendering

Look at the contact sheet and check each shot:

- [ ] Is it understood without sound and without having read the source?
- [ ] Is it clear what to look at first?
- [ ] Is there time to read each text?
- [ ] Is any text covered, cut or touching an edge? (`--revisar` must come out clean.)
- [ ] Is there any stretch of more than 3 s where nothing moves?
- [ ] Is the accent on one thing only?
- [ ] Do the first frame and the poster (`data-poster`) work as a thumbnail?
- [ ] Is everything it states in `fuente.md`? Does the drawing also tell the truth (directions, proportions, order)?
