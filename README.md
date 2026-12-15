# eggbot

Welcome to eggbot! This is a bot that records the amount of times the word "egg", or an egg-related emoji is sent in your discord server!
I'll add an actual list of features eventually.

## CHANGELOG

### v0.7.0
!c\[ommands\] now displays all available ! commands and what they do

### v0.6.0
New special event for Christmas!
The Grinch will steal your eggs during December, but will become filled with Christmas spirit on Christmas day!
(Between Dec 1 - Dec 24, the egg counter decreases, but on Dec 25 it's increased by two for one day only)

### v0.5.1
eggbot's avatars have been added to the repository
The avatar will now change after the first message is sent per month (retrying every 30 minutes upon failure) according to the number on the files (e.g. November = month 11, so it will use 11.png as the avatar)
Any month that does not have an image yet will default to 0.png

### v0.5.0
!rank exists now - for anyone not in the top 20 (not on leaderboard), they can see their level and xp
Leaderboard and !rank also show total and percentage xp required to level!

### v0.4.4
Ability to hide a channel with a role, only accessible when a user joins a voice call (a mute channel)
Added an anti-blue heart for negative messages (opposite of the blue heart functionality)
Celsius/Fahrenheit converter, "!c x" converts the value x from fahrenheit to celsius

### v0.4.3
Fixed for more generalised level management and accounts for when the user leaves the server and rejoins.

### v0.4.2
Added automatic role assignments for when a specific level is met. Need to clean this up for more generalised level management.

### v0.4.1
F is for :FurretWalk: has made its beloved return

### v0.4.0
April Fools!!
Also added a message that states eggbot version on startup

### v0.3.1

Reduced XP per minute in voice call
Cannot gain XP from voice calls while muted/deafened
Cannot gain XP from messages while unmuted/undeafened in a voice call
Cannot gain enough XP for multiple levels while in the voice call

### v0.3.0

No longer reliant on a third-party bot. Using Mee6's documentation, I implemented my own version of their level up system! Also, you can gain experience in this version by spending time in a voice call, since those are also server interactions! Same rate as messages, 15-25 XP/min.

### v0.2.1

There is now a message whenever the special user reacts with a "💙" emoji.
Also, a message triggered whenever the word "hope" is used. Inside joke.

### v0.2.0

We used to have a bot that would save quotes from users after they "levelled up" off of Mee6's bot. It doesn't work anymore, so I rewrote the original code from Python to JS and added it to eggbot. So now, if you have Mee6 and levels enabled, you can archive the quotes in a channel of your choice.

Also, you can assign a random unique role out of a selection every time someone joins your server (one role = they all get that one)!

### v0.1.0

The "💙" emoji can now only be used as a reaction by a single user.
The bot now also responds to egg-related emojis.

### v0.0.2

Containerisation implemented. Still learning basics of containerisation so this may not be perfect right now. Also got a workflow going (if it ever works)!

### v0.0.1

Server specific stats. The bot increments by 1 every time a user posts a message containing the three letters "egg" with no spaces or other characters in between. Currently no cooldown so this is abusable.

TODO:
- [ ] /eggs command to display server total without incrementing
- [X] /leaderboard command to display top server leaderboard (this is now !rank)
- [ ] /stats command to display personal egg count
- [x] increment when an emote contains 'egg' (:eggplant:)
- [x] containerisation
