# uNFOLD

A site where ordinary things come apart, so that people can see how they work and put them back together.

## Language

**Daily Puzzle**:
The one object that everyone is asked to put back together on a given date.
_Avoid_: challenge, game of the day

**Day number**:
How many Daily Puzzles there have been, counting the first as 1. It changes at midnight where the player is.
_Avoid_: puzzle ID, round

**Loose piece**:
One of the parts a player moves. Parts fixed to another part move with it and are not counted.
_Avoid_: part (an object can have more parts than loose pieces)

**Result**:
The first finish of a day: a time, or With help. Playing again never changes it.
_Avoid_: score, best time

**With help**:
A Result in which the site placed at least one Loose piece. It has no time, and it keeps the Streak.
_Avoid_: failed, assisted time

**Streak**:
How many days in a row have a Result on this device.
_Avoid_: points, level
