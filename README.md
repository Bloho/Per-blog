# [4yu.xyz](https://4yu.xyz)

hi im ayush. i work on software and hardware and wanted somewhere to put the stuff i make. i also wanted a blog so i could write about whatever i run into while making it. that's what the “thoughts” tab is for.

![homepage with the image gallery on the right](docs/screenshots/home.png)

## running it locally

you'll need git, node.js and npm. i used node 24.

```sh
git clone https://github.com/Bloho/Per-blog.git
cd Per-blog
npm run build
npx serve dist
```

open the local link it prints, usually [localhost:3000](http://localhost:3000). if npm asks to install `serve`, press `y`.

oh an, if you think even after adding the images, they are not showing up: the gallery gets its list of filenames when you build the site. so if you drop a gif into `public/images/homepage-hero/`, run `npm run build` again in another terminal and refresh

## a few more things i got stuck on

i had two frames in figma for the homepage. in one, the picture was on the right. in the other, it was in the middle. all i wanted was for it to move between the two as you scrolled. at one point it just disappeared lol, after a bit of troubleshooting with GPT 6.3, it worked out well. 

the bit i kept going back to was the image preview on [thoughts](https://4yu.xyz/thoughts). i wanted the edges to look like clouds. i tried making them move too, but hovering over the titles got really jittery. so now the edges stay still and the picture opens up from the middle, which is kind of better because it doesn't eat up your computer's performance in rendering that particular animation.

![a thought with a soft-edged photo next to the text](docs/screenshots/thought.png)

my favourite part is probably the [archive](https://4yu.xyz/archive). scroll down and watch what happens to the images as they pass under that thin line.

![three passes sliding behind the glass at the bottom of the archive](docs/screenshots/archive.png)

## where i used ai

i designed the site in figma. one of the main reason of manking this entire site by myself, without the help of AI was to make sure I still have "it". Codex helped me debug the image viewer, fill in missing files, and some help in setting up the urls in vercel. But, the entire codebase, atleast 99% of it is manual raw code by me with occasional formatting by Codex. 
