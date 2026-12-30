# How I Use AI to Make ROM Hacks

I use AI to make my ROM hacks, and it writes all of the low-level assembly code. That doesn't mean I type in "add co-op" and get a finished game back. I've spent more than 15 years in software development and QA, and I speedrun retro games, and I use all of that to get a hack to where I want it.

![The orange Claude icon in front of green code on a black screen](/assets/blog/claude-coding.png)
*I made this myself with Canva and [Hacker Typer](https://hackertyper.net/). You can tell.*

By the time I pick a game for my next hack, I usually have the main idea already. For this post, let's say it's adding a co-op partner. First I get Claude, the AI I use for coding, started on it, and while it's working, I go play the original to refresh myself on how the game feels and looks.

I've done this enough times now that I have standards I follow for all of my co-op hacks, and I've turned them into a skill, which is a set of instructions Claude can reuse. I type `/hack-coop` with the name of the game, point it at the folder with the original ROM, and it starts going from there. The computer partner it gives me at first has some really dumb AI, but that's for me to refine.

## Playing director

Once there's something playable, I play it a bit to get a sense of where it's at, and from then on I'm kind of like a film director. I'm overseeing everything and guiding it, saying this doesn't feel good here, or that doesn't look right, and constantly making changes. Think of it like I'm George Lucas making [remastered versions of classics](/hacks/super-star-wars-sa-1/). Or well. Bad example. You get the point though!

A lot of directing is figuring out exactly how to describe what I want. Take the Wraiths in King of Dragons, a boss fight where a bunch of them circle around you. They're so damn annoying! An old GameFAQs guide said to stay in the center, so that's what I had the partner do. He got the moving part down, drifting left and right along with the circle, but he was barely doing any damage.

![The partner attacks from the bottom left corner as the Wraiths circle into him](/assets/blog/king-of-dragons-wraiths.png)

It took me a while to find something better, and it came from watching a speedrun. You stay at the bottom left and just keep attacking, and the Wraiths keep spinning towards you. You'll take some damage that way, but you'd take a lot more in the center trying to push them all away from you (and it's a lot slower too). So it turns into more of a DPS race, where you're doing your damage as fast as you can.

The new instructions were to stand at the bottom left, face right, attack whatever comes into reach, and only move to dodge when absolutely necessary. Claude then turns that into assembly, the language these old consoles run on, and I test it. With the Wraiths, the partner ended up doing about 65% more damage in our test fights, and he lost less than half as much health as before! It was a HUUUUGE improvement!

## Press M to complain

I talked a little about the M key in [my post about Jimmy](/blog/flying-jimmy/), but it's such a big part of how I work that it deserves a better explanation. I have my emulator, BizHawk, set up to record my input while I play. If you've ever seen a tool-assisted speedrun, it's a similar idea, where you have every button that was pressed on every frame of the game.

When something looks wrong, I press M on my keyboard, and that puts a mark at that spot in the recording and takes a screenshot. Claude can jump right to that moment and see which objects were in the game, which memory addresses were in use, and what values they had at the time. I use it all the time to say this is the problem I'm talking about, and this is what I want to see instead, and then I let it go back and [cook](/whats-cooking/).

## The night shift

While I'm playing, I'm also looking out for slowdowns. On the Super Nintendo, fixing them can mean converting the game to the faster SA-1 chip. That kind of work takes a while, so I usually leave it as a nightly run.

![A test pyramid with quick checks at the wide bottom, stages and boss fights in the middle, and the full game at the top](/assets/blog/test-pyramid.png)
*The wider it is, the more often I run it.*

The other thing I use those nightly runs for is automated tests. I'm always looking for ways to make them run more efficiently, and I follow the test pyramid idea, where you have a lot of small, fast tests at the bottom and only a few of the big, slow ones at the top. That way the feedback comes in quickly while the hack is being developed, and a lot of bugs get caught before a build ever gets to me. It saves us a ton of back and forth! 

The tests can't tell me if the game is fun, though. That's still up to me as the human here, so I grab the controller, play it again, and find the next thing to complain about.
