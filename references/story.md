# Story

## What kind of story works

These Shorts tell one true-sounding moment about one person, in 10 to 60 seconds, with a narrator and no dialogue.
The viewer decides in the first second whether to stay, so the story must be clear before the picture is.

A story that works has four parts, each one to three shots:

| Part | What it does | Demo ("The puppy on the lawn") |
|---|---|---|
| Person and place | Names who, where, and that something is happening | "This girl found a puppy shivering on her lawn." |
| The trouble | What goes wrong, and what they try | "No collar, no name. She put up forty posters, but nobody came." |
| The turn | Something nobody expected | "Then a vet scanned his chip, and read out the owner's name. It was hers." |
| The payoff | Why, and the feeling to leave with | "Her dad had sent him home, one week before he came home too." |

Pick stories where the action can be seen: someone shields, catches, runs, gives, sells, refuses, carries, waits. A story
that is all feeling or all explanation gives the camera nothing to do.

What makes people watch to the end: a question that opens early and is answered late (whose dog is it?), a number they
can picture (forty posters), and a payoff that changes what they saw before.

## The script

- **Open on the person**: "This dad...", "This girl...", "This nurse...". Not on a date, a place or a question.
- **Plain words, short clauses.** Each clause becomes one or two captions of 1 to 4 words. If a clause will not cut
  into captions that size, rewrite the clause.
- **Speed: 4.2 to 4.8 words a second.** Length in words = seconds x 4.5. Slower than 4 feels like a lecture; faster than
  5 and the captions flicker.
- **One keyword every 2 or 3 captions.** A keyword is the word the picture is about at that instant (PUPPY, NO NAME,
  HERS). It is drawn in colour on the second line. Too many and none of them lands.
- **End on the payoff.** The last caption is the last word; the closing card follows at once. No "follow for more".
- **Numbers and names**: write them as they are spoken ("ten years", not "10 yrs"), because the script is read aloud
  and matched word for word against the captions.

Length guide:

| Film | Words | Shots | Captions |
|---|---|---|---|
| 12 s | 45-55 | 7-10 | 16-22 |
| 28 s | 115-130 | 13-20 | 36-42 |
| 45 s | 190-215 | 22-32 | 60-70 |

## Shots follow the words

Plan the cuts while writing. A new shot starts on a caption change, when the subject or the place changes or the
story turns. Each shot shows what its words say, at the moment they are said: the poster goes up on "posters", the
face changes on "hers". That is what `s.word('hers')` is for.

For each shot decide three things before writing code: what the viewer must see, where the camera starts and ends,
and whose face carries the feeling. Write them in one line each and show the list to the user with the script:

```
hers   vet, room   Mia at the table's end, the dog looks at her   snap in from the front, low   wide -> joytears, hands to her chest
```

Show, do not repeat: if the words say "nobody came", the picture is a girl on a rug watching a door, not an empty street
with a caption.

## Real stories

A story about real people or a real event has its own guide: `true-stories.md`. In short: your own words, facts you can
point to, nothing invented, and nobody private or under age without their family's OK. If you cannot check a detail,
leave it out, or tell a made-up story and say that it is one.

Do not copy another creator's script, caption breaks or shot-by-shot staging: those are their work.

## What the built-in places can stage

| Place | Stories |
|---|---|
| Front yard | a stall, a lost pet, a neighbour, coming home, a goodbye |
| Family home | the living room by day, empty, at night or at a party; the kitchen table with a bill; somebody at the door |
| Vet | a sick animal, a chip, waiting for news, a rescue. With other words, any examination |
| Classroom | a lonely desk, a kind teacher, a lesson that changes something |
| Globe | strangers everywhere help, a letter or parcel crosses the world, two people far apart |
| Clinic and street | waiting, a stranger, something seen through the window, a chase, a car at the kerb |
| Hospital room | the aftermath, a visit, a diagnosis, recovery, "ten years later" |
| Studio | one person and one thing on a plain colour |

Three or four places in 30 seconds is right; every place needs a second to be understood. Anything else needs a new
place: `sets.md`, last section.
