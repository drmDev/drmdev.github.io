# Why Jimmy Bumps His Head on the Spiked Ceilings

When I started on a computer-controlled Jimmy for Double Dragon II, I kept him simple on purpose. This is NES hardware, and every instruction I give the AI costs precious processing time. The first version only did the basics: follow the player, go after anything that gets close, and don't walk off a ledge into a pit. That was enough to have a functional partner. But then I started wondering how far I could push him.

![Jimmy hits the big beach dude with a flying knee, right under the spiked ceiling](/assets/blog/flying-jimmy-spiked-ceiling.png)

The question that changed things was whether he could have a plan for each screen. In Mission 4, there's a stretch of screens that shows why. You're in a cramped area with a low ceiling covered in spikes. You'd think jumping up there would hurt a lot, but it doesn't. Waiting for you is a big beach dude who slaps you around, and if you try to punch and kick your way through, you'll lose about half your health. The flying knee only works coming up out of a crouch, so the trick is to jump, bonk your head, land, and throw the flying knee. That's how I preferred to get through that section, so Jimmy needed to know it too. Teaching him a strategy for a section like that and watching him pull it off is a big part of the fun of customizing the AI.

## You make the jump, he'll catch up

![The player jumps between spinning gears over a floor of spikes while Jimmy waits on the ledge](/assets/blog/flying-jimmy-gears.png)

Platforming is where I had to get more creative. Teaching Jimmy every tricky jump in the game would have taken way too many instructions, so on the hardest ones, he doesn't even try. He waits until you've made it across, then zooms over to join you. He may be Flying Jimmy, but he's not going to carry you through those parts.

I was thinking about the user experience here, and how I felt as I played it. If your buddy on the couch keeps missing a jump, you can root for them. When it's the AI, no, man, just make the jump! Nobody wants to stand around watching the computer fall in a pit over and over, and you definitely don't want it burning through lives while it does.

## Letting Jimmy loose

In the later stages of Double Dragon II, there's a whole gauntlet of tough enemies, one after another, or multiple at the same time. To make it through there, you really need to be using your most powerful moves. You can't just be doing regular punches and kicks. I'm sure someone has beaten it that way, so don't come at me with that. That's just not how most people are going to survive those last few stages.

My first idea was to have Jimmy ramp up, using the stronger attacks more often as the game went on. It made sense in my head, but when I played it, he spent the first half of the game kind of idling around while I did the work. Meanwhile, I was constantly using the most damaging moves, the flying knee and the jumping spin kick. I wanted a partner who would still be contributing to the battle somehow, not standing there or throwing weak attacks that just get interrupted by the enemies swarming them.

So I thought, what if I go absolutely crazy and optimize the hell out of his damage? Now he's throwing those two moves pretty much nonstop, with a few regular attacks mixed in for variety. It felt amazing, and it was how I'd wanted to play the game all along.

You can also learn from watching how he handles the difficult sections. Back in the 90s, if some enemy kept wrecking you, you couldn't just look up what to do. You'd call up a friend, and they'd come over to your house and show you how they got past it. Playing with Jimmy can feel a little like that.

Most of the work in getting him there was just playing the game. I have my emulator set up so that when something feels off, I can press the M key to mark that exact moment. It saves what was happening in the game right then, so Claude, the AI I use for coding, can look into what went wrong without me having to describe it all. Then I just yabber at it about what I didn't like and what I want instead, get a new build, and play it again until it feels right.

## He doesn't have to be your Jimmy

I customize the AI to my liking, and not everybody likes to play the way I do. I have a history with speedrunning, so I'm always looking for a better way to handle a section or clear it faster, and that rubs off on the partners I make. Somebody told me my AI partner in TMNT II is a little too efficient, and fair enough. The special attack in that game doesn't drain your health at all, so I had him do it pretty much all the time, because that's how I play.

If you'd like Jimmy, or any of my other AI partners, to work a different way, let me know. I'll gladly add it to my queue, and if I get multiple requests for the same thing, I'll move it higher up the list.
