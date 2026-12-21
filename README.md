# my website

Live at [ian-sequ7.github.io/ian_sequeira](https://ian-sequ7.github.io/ian_sequeira/).

I'm Ian, a fourth-year at UC Santa Barbara doing Statistics & Data Science and Economics. This is where my research, projects, and a cat named Jeff live.

## what's in here

- `index.html` is the home page. Who I am and what I'm into research-wise.
- `research.html` has papers, posters, and stuff still in progress.
- `experience.html` has jobs and projects.
- `life.html` is the fun page. Photos, the car, the dog.
- `fintel.html` and `research-advisor-finder.html` are two things I built, with demo videos.
- `404.html` is where Jeff tells you the page doesn't exist.

## how it works

It's just HTML, CSS, and JavaScript. No framework, no build step, nothing to install. I push and GitHub Pages does the rest.

- `site.css` is all the styling, light and dark mode included.
- `site.js` runs the light/dark button.
- `pet.js` is Jeff.

## Jeff

Jeff is a pixel cat drawn entirely in code. No image files, lowkey the best part of the site.

- Hit "Spawn Jeff" in the footer and he walks in.
- He follows your mouse, hops when you click him, and chases his ball.
- On the Life page he's always out, with a food bowl and a cat tree.
- Show up after 10pm and he's asleep. That's my bedtime too (I'm an adult now I guess). Click him to wake him up.
- "Send Jeff home" makes him leave. He doesn't take it personally.

## note to self

Change the text in whatever `.html` file, then:

```
git add .
git commit -m "what changed"
git push
```

Site updates in a minute or two.

Want to check it before pushing? Run this in the folder and open `localhost:8000`:

```
python3 -m http.server
```

New CV: drop it in `files/` as `Ian_Sequeira_CV.pdf` and push.

`style.css` and `script.js` are from the old site. Nothing uses them anymore, I just haven't deleted them.
