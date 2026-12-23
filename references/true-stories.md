# True stories

A true story holds people longer than an invented one, and it can hurt somebody if it is told carelessly. This is the
order that keeps both the viewer and the family on your side.

## 1. Find it, and keep the links

- Look for a small, complete event: one person, one act, one result. Local news, a fundraiser page and a follow-up story
  are the best kind, because they agree with each other.
- Two sources that do not copy each other, or one good one plus the person's own words. Save the links and give them to
  the user with the script: they belong in the video's description.
- Do not use a post nobody can trace, however good it is. Say that you could not confirm it.

## 2. Write down the facts before the script

A short list: who (age, role), where, when, what they did, what happened, the numbers. Next to each fact its source. A
fact with no source does not go into the script. If two sources differ, use the wording both allow ("over", "nearly") or
leave the number out.

Typical slips, each of them easy to make: "all" when it was "some"; "his dad" when the source says "her husband"; the
amount raised in the end given as the amount he earned; two years squeezed into one; a quote nobody said.

## 3. The people in it

- Private people and children: first name only, or none ("this eight-year-old boy"), no school, no street, no surname,
  even if a newspaper printed them. Check with the user that they have the family's OK, or keep the person unnamed.
- Do not make anyone look worse than the source does, and invent no villain.
- The blocky people are not portraits. Match age, hair and clothes roughly, never a real face.

## 4. The script

Your own words, start to finish. Facts are free to use; a reporter's sentences and another creator's script are not. Keep the
structure of `story.md`; the difference is that you cannot move the facts to make it neater. If the real ending is quiet,
let it be quiet.

Show the user the script with the sources beside it, and say which details you left out and why.

## 5. Things in the picture

- Brands, logos, card art, uniforms and money are somebody's design. Use made-up ones (`props.md` has made-up trading
  cards, bills and a donation page); the voice can say the real name.
- Drawings, posters and messages in the film carry only words you can stand behind. A message "from grandma" that
  nobody sent is an invented quote.

## 6. The real photo at the end

One real photograph after the blocky story is the strongest second of the whole film: it says "this happened".

```js
// film/story.js
ending: { kind: 'photo', image: 'assets/photo/them.jpg', focus: [0.5, 0.4], icon: 'heart', hold: 3 },
```

- **Ask first.** A photo belongs to whoever took it, and the people in it have a say. The user needs the family's OK or the
  photographer's; a news site's picture is not free because it can be saved. If they only have a link, stop there and tell
  them.
- Use it as it is. Cropping, scaling and lightening are fine; never change a face, a body, clothes or what is happening in it.
- It is shown 1080 wide between two white lines, 885 high. `focus` is the point that stays in the middle: put it between
  the eyes of the most important person. Look at the still. A photo under 800 pixels wide will look soft; ask for a larger one.
- A tall photo loses its top and bottom. Check that nobody's head is cut and that no name tag, address or number plate shows.
- Keep it out of anything you publish besides the video itself (a repository, a sample, a portfolio picture) unless the
  family agreed to that too.
- Three seconds is enough to look at it; with a song's chorus under it, 4 to 8 (`captions-and-sound.md`).

No photo? End on a staged one: `photo: { set, mode, cam, act }` in `film/shots.js`, everybody close together. It reads as a
family snapshot, and nobody had to be asked.

## 7. When it is finished

Give the user, in one message: the video, the links to the sources, a line for the description ("Based on a true story:
..."), whom to credit for the photo, and what you were not able to confirm. Tell them what still needs somebody's OK
before it is posted.
