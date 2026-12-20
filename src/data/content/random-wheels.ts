import type { ToolContent } from "../tool-content";

/** Unique content for the eight Random Wheels & Pickers pages. */
export const WHEEL_TOOLS_CONTENT: Record<string, ToolContent> = {
  "wheel-of-names": {
    intro:
      "The Wheel of Names turns any list into a spinning wheel that the whole room can watch. Add your names, press Spin wheel, and the pointer comes to rest in the middle of a slice to reveal the winner, while the six most recent results stay on screen for reference. It suits raffles, classroom turns, stand-up order and any draw that has to look and feel impartial.",
    instructions: [
      "Type or paste your names into the Entries box, one per line. Commas also separate names, blank lines are ignored, and duplicates are removed automatically.",
      "Check the counter beside Entries to see how many slices you have — the wheel needs at least 2 entries — and use Shuffle or Sort if you want to change the order around the wheel.",
      "Press Spin wheel, or click the wheel itself, and wait for the pointer to stop. The winner appears above the wheel and is added to Recent winners.",
      "Tick Remove winner automatically after spin to take the winner off the wheel for the next spin, or remove a name by hand with Remove winner or the × beside it in Active slices.",
      "Use Fullscreen for a shared screen, the sound button to mute the ticking, Reset to restore the default names, and Share link to copy a link that opens the same wheel.",
    ],
    example: {
      input: "Entries: Alice, Ben, Cara, Dan, Eve, Frank — six names, with Remove winner automatically after spin left unticked.",
      result:
        "Six equal slices of 60 degrees. Each spin draws one of the six names with the same chance, the pointer stops in the centre of that slice, and the name joins Recent winners, which keeps the six most recent results.",
    },
    faqs: [
      {
        q: "Is the winner chosen fairly?",
        a: "Yes. Before the wheel starts turning, the tool draws one entry position using your browser's cryptographically secure random number generator and then animates the wheel so the pointer stops in the middle of that slice. Every slice is the same size, so every name has the same chance. It is a fair randomiser for everyday draws, not a certified gambling device.",
      },
      {
        q: "What happens if I type the same name twice?",
        a: "Duplicates are removed before the wheel is drawn, so a name typed twice still gets one slice. Matching is exact after spaces are trimmed, which means 'Alice' and 'alice' are treated as two different entries — keep your spelling consistent.",
      },
      {
        q: "How many names can I put on the wheel?",
        a: "There is no fixed maximum in the tool, but the wheel will not spin with fewer than 2 entries and very long lists make the slices narrow and the labels hard to read. Labels longer than 14 characters are shortened on the wheel itself; the full name still shows in the entries list and in the winner banner.",
      },
      {
        q: "Does the wheel keep a record of winners?",
        a: "Recent winners shows the six most recent results, newest first, and Clear empties that list. The winners list is not stored anywhere, so it disappears when the page reloads. Your entries themselves are saved in this browser, which is why they are still there next time you open the page.",
      },
      {
        q: "Can other people see my wheel?",
        a: "Fullscreen enlarges the wheel for a shared screen. Share link copies a web address with your entries encoded into it, so anyone who opens that link sees the same wheel — and the link is not encrypted, so only share lists you are happy for other people to read.",
      },
      {
        q: "Why did the winner stay on the wheel when automatic removal was ticked?",
        a: "Automatic removal matches whole lines. If your names are separated by commas on a single line, that line does not match the winner and nothing is removed, so put one name per line. When a name appears on several lines, all of those lines are removed.",
      },
    ],
    accuracy:
      "Every spin uses cryptographically secure randomness from your browser, and the animation always stops on the slice that was drawn, so the name you see is the name that was picked. It is a fair randomiser for classrooms, teams and casual draws, not a certified or audited gambling device, and no result can be predicted or reproduced on demand. Names you enter stay in your browser — they are saved locally and, if you press Share link, encoded in the address you copy — and are never sent to the server, although the site does record anonymous aggregate usage counts such as completed spins and may load analytics or advertising cookies after you consent.",
  },

  "yes-no-wheel": {
    intro:
      "The Yes or No Wheel is a two-slice spinner for questions that need a quick, visible answer. It starts with Yes and No, each filling half the wheel, so every spin is an even chance, and you can edit the entries whenever a decision needs more than two outcomes. Press Spin wheel, let the pointer settle, and the answer appears above the wheel.",
    instructions: [
      "Leave the default Yes and No entries in place, or type your own options into the Entries box, one per line.",
      "Check the counter beside Entries: the wheel needs at least 2 entries, and with exactly two the outcome is an even chance.",
      "Press Spin wheel, or click the wheel itself, and wait about four seconds for the pointer to stop. The chosen answer appears above the wheel and joins Recent winners.",
      "Use Fullscreen to show the wheel on a shared screen, the sound button to mute the ticking, and Reset to put Yes and No back.",
      "Press Share link to copy a link that opens the same wheel, or Spin again to ask the question once more.",
    ],
    example: {
      input: "Leave the default entries Yes and No, then press Spin wheel.",
      result:
        "Two slices of 180 degrees, so Yes and No each have the same chance. The pointer stops in the centre of the chosen slice and that answer is shown above the wheel; with two entries the result is an even split.",
    },
    faqs: [
      {
        q: "Is the Yes or No Wheel a true 50/50?",
        a: "With the default two entries, yes: each slice covers half of the wheel and the winning position is drawn with a cryptographically secure random number generator. If you add a third option the slices become a third each, so the answers are no longer an even pair — the wheel always gives every entry the same share.",
      },
      {
        q: "Can I change the answers?",
        a: "Yes. The Entries box is an ordinary list: replace Yes and No with any wording you like, add more options, or separate them with commas. Reset restores the original Yes and No entries.",
      },
      {
        q: "Is it the same as flipping a coin?",
        a: "It gives the same even chance as a fair coin, but the result is shown on screen so a room can see it, and you can use words such as 'Later' or 'Ask again' instead of heads and tails. It is a fair randomiser for everyday decisions, not a certified gambling device.",
      },
      {
        q: "Why will the wheel not spin?",
        a: "It needs at least 2 entries, so the Spin wheel button stays disabled while the list is empty or holds a single line. Duplicates are removed first, which means two identical lines count as one entry and the wheel stays disabled.",
      },
      {
        q: "Can I weight the answers, for example 70% Yes?",
        a: "No. Every entry gets a slice of the same size, and duplicate entries are merged into one, so repeating an answer does not give it a bigger share. Adding more distinct options does change the shares — with three options each answer has a one-in-three chance.",
      },
      {
        q: "Are my questions private?",
        a: "Your entries are processed in your browser and saved in this browser only; they are never sent to the server. The site does record anonymous aggregate usage counts, such as how many spins were completed, and may load analytics or advertising cookies after you consent. If you press Share link, your entries are encoded in the link you copy, so treat that link as public.",
      },
    ],
    accuracy:
      "With two entries the wheel is an even split, and the pointer always stops on the slice that was drawn with cryptographically secure randomness. It is a fair randomiser for everyday decisions, not a certified gambling device, and it cannot weight answers or guarantee any particular result. Your entries stay in this browser and are never sent to the server, though the site records anonymous aggregate usage counts and may load analytics or advertising cookies after consent.",
  },

  "random-picker": {
    intro:
      "The Random Picker takes a list and returns one name, without the ceremony of a wheel. It is built for quick draws — a raffle at the end of a meeting, a volunteer from a group chat, a turn in a workshop — and it can remove each winner from the pool so that nobody is picked twice in the same round. Paste the list, press the button, read the answer.",
    instructions: [
      "Paste your names into the box labelled Names to pick from, one per line. Commas also work as separators, blank lines are ignored, and duplicates are removed before the pick.",
      "Tick Eliminate winner each round (no repeats until reset) if you want each name to come out only once. The banner then shows how many names are left in the pool.",
      "Press Pick a random winner. You need at least two different names, because duplicates are merged first.",
      "Press Reset pool to put every name back while elimination is switched on. Editing the list also clears the pool and the last result.",
    ],
    example: {
      input: "Alice, Ben, Cara, Dan, Eve in the list with Eliminate winner each round ticked, then press Pick a random winner five times.",
      result:
        "Each of the five names comes out exactly once, in a random order, and the banner counts down 4, 3, 2, 1, 0 remaining in pool. A sixth press starts a new round from the full list.",
    },
    faqs: [
      {
        q: "How is the name chosen?",
        a: "The tool merges duplicates and then draws one position from the remaining names using your browser's cryptographically secure random number generator, so every distinct name has the same chance. It is a fair randomiser for everyday draws, not a certified gambling device.",
      },
      {
        q: "What does Eliminate winner each round do?",
        a: "Each picked name is taken out of the pool, so no name can come up again until the pool is empty. After the last name has been picked the banner shows 0 remaining in pool, and the next press starts a fresh round with the full list. Reset pool does the same thing immediately.",
      },
      {
        q: "Why did nothing happen when I pressed the button?",
        a: "The picker needs at least two distinct names. If every line holds the same name, the duplicate is merged and only one entry remains, so the pick is skipped — add a second, different name. The button also stays disabled while the box is empty or holds a single line.",
      },
      {
        q: "Does it remember previous picks?",
        a: "No. Only the current result and the remaining pool are shown, and both are cleared when you edit the list or reload the page. Nothing is written to this browser's storage and nothing is sent to the server.",
      },
      {
        q: "Can I pick several winners at once?",
        a: "Not here — this tool returns one name per press. Use the Giveaway Winner Picker if you need several unique winners in a single draw.",
      },
      {
        q: "Is my list private?",
        a: "Yes. The names are processed in your browser and never sent to the server. The site does record anonymous aggregate usage counts, such as how many selections were made, and may load analytics or advertising cookies after you consent.",
      },
    ],
    accuracy:
      "Picks use cryptographically secure randomness, and with elimination switched on no name repeats until the pool has been emptied. The tool keeps no history and no saved list, so a result cannot be recovered after you edit the box or reload the page. Names are processed locally and never sent to the server; the site records anonymous aggregate usage counts and may load analytics or advertising cookies after consent.",
  },

  "team-picker": {
    intro:
      "The Team Picker splits a list of people into random groups of even size. Add everyone who is taking part, choose how many teams you want and press Make teams; the list is shuffled and dealt out so that no team is more than one person larger than another. It works for sports rotations, breakout rooms, project groups and any other split that has to look impartial.",
    instructions: [
      "Paste every participant into the Participants box, one per line. Commas also separate names, blank lines are ignored, and duplicate names are removed before the split.",
      "Set Number of teams — the box is set up for 2 to 20 — and make sure you have at least as many distinct participants as teams.",
      "Press Make teams. Each person is dealt into exactly one team and team sizes differ by at most one.",
      "Read the numbered team cards, then use Copy teams to take the split elsewhere. The line under the cards confirms how many participants were assigned.",
      "Press Make teams again for a fresh random split. Nothing is saved, so copy the arrangement you want to keep.",
    ],
    example: {
      input: "12 participants in the list and Number of teams set to 3, then press Make teams.",
      result:
        "Three teams of 4. Every participant appears in exactly one team, no name is duplicated, and the split is different each time you press the button.",
    },
    faqs: [
      {
        q: "Are the teams random?",
        a: "Yes. The list is shuffled with a cryptographically secure shuffle before it is dealt out, so the groupings change on every press and cannot be predicted in advance. It is a fair randomiser for everyday use, not a certified gambling device.",
      },
      {
        q: "What if the numbers do not divide evenly?",
        a: "The leftover people are spread one each across the first teams, so sizes differ by at most one: 10 people into 3 teams gives 4, 3 and 3, and 12 people into 5 teams gives 3, 3, 2, 2 and 2.",
      },
      {
        q: "Can a person end up in two teams?",
        a: "No. Duplicates are removed from the list first and each remaining participant is dealt exactly once, so the total across all teams always matches the number of distinct names you entered.",
      },
      {
        q: "Why do I see an error instead of teams?",
        a: "The split needs at least as many participants as teams. Asking for 5 teams with 4 names shows 'You need at least as many participants as teams.', and an empty list produces the same message — lower the team count or add people.",
      },
      {
        q: "How many teams can I create?",
        a: "The Number of teams box is set up for 2 to 20 teams, and the split itself requires at least one distinct participant for every team you ask for. There is no separate limit on the number of participants.",
      },
      {
        q: "Are the team lists private?",
        a: "Yes. The names are processed in your browser and never sent to the server, and the tool does not save them. The site does record anonymous aggregate counts, such as how many teams were made and how many people took part, and may load analytics or advertising cookies after you consent.",
      },
    ],
    accuracy:
      "Teams are produced by a cryptographically secure shuffle, so sizes differ by at most one, no participant appears twice, and duplicates in your list are removed before the split. It is a fair randomiser for everyday grouping, not a certified gambling device, and it does not balance teams by skill, age or any other attribute. Names are processed locally and never sent to the server; the site records anonymous aggregate usage counts and may load analytics or advertising cookies after consent.",
  },

  "giveaway-winner-picker": {
    intro:
      "The Giveaway Winner Picker draws one or more unique winners from an entry list in a single pass. Paste the entrants, choose how many winners you need and press Draw winners; every distinct entrant has the same chance, and no entrant can appear twice in the same draw. It suits social giveaways, raffles, prize draws and any competition where the result has to be quick and visible.",
    instructions: [
      "Paste the entrants into the Entrants box, one per line. Commas also work, blank lines are ignored, and duplicate entries are merged before the draw.",
      "Set Number of winners — the box is set up for 1 to 50 — and keep it at or below the number of distinct entrants.",
      "Press Draw winners. The winners appear as chips and are all different from one another.",
      "If the draw cannot run, read the message under the button: it says whether the winner count is too high or the list is too short.",
      "Use Copy winners to take the names away, then press Draw winners again whenever you want a fresh draw.",
    ],
    example: {
      input: "50 entrants in the list and Number of winners set to 3, then press Draw winners.",
      result:
        "Exactly 3 winners, all different, each drawn from the 50 entrants with the same chance. A second press runs a new, independent draw, so an entrant can win again.",
    },
    faqs: [
      {
        q: "Can the same entrant win twice in one draw?",
        a: "No. The draw shuffles the distinct entrants and returns the first names it needs, so every winner in a single draw is unique. Across separate draws nothing stops an entrant from winning again, because each press is independent.",
      },
      {
        q: "What if I ask for more winners than I have entrants?",
        a: "The draw stops and shows 'Winner count cannot exceed the number of participants.' The same message appears if the entrant box is empty. Reduce the number of winners or add entries.",
      },
      {
        q: "Does a duplicate entry count twice?",
        a: "No. Identical entries are merged before the draw, so pasting the same handle three times gives it one chance, not three. Matching is exact after spaces are trimmed, so '@Alice' and '@alice' are treated as different entrants.",
      },
      {
        q: "How are the winners chosen?",
        a: "With a cryptographically secure shuffle in your browser, so every distinct entrant has the same chance of being drawn. It is a fair randomiser for everyday competitions, not a certified or audited gambling device, and it produces no audit trail, entry timestamps or entry validation.",
      },
      {
        q: "How many winners can I draw?",
        a: "The Number of winners box is set up for 1 to 50, and the real limit is the number of distinct entrants in your list. Asking for as many winners as you have entrants returns the whole list in a shuffled order.",
      },
      {
        q: "Is my entrant list private?",
        a: "Yes. Entrants are processed in your browser and never sent to the server, and the tool does not save them. The site does record anonymous aggregate counts, such as how many winners were drawn, and may load analytics or advertising cookies after you consent.",
      },
    ],
    accuracy:
      "Winners are drawn with cryptographically secure randomness, duplicates are merged before the draw, and each winner in a single draw is unique. It is a fair randomiser for casual competitions, not a certified gambling device: it cannot verify entries, weight the odds or produce an audited record, and a new draw is independent of the last one. Entrant names are processed locally and never sent to the server; the site records anonymous aggregate usage counts and may load analytics or advertising cookies after consent.",
  },

  "random-number-generator": {
    intro:
      "The Random Number Generator produces whole numbers between a minimum and a maximum that you choose. Ask for a single value or a batch, decide whether repeats are allowed, and press Generate numbers; with duplicates switched off every number in the batch is different, which makes it a quick way to draw lottery-style lines, dice rolls, seat numbers or sample IDs.",
    instructions: [
      "Enter a Minimum and a Maximum. Both ends are included, so 1 to 49 covers 49 possible values.",
      "Set How many? — the box is set up for 1 to 1000 numbers.",
      "Leave Allow duplicates unticked for a batch of different numbers, or tick it to draw each number on its own so that repeats can occur.",
      "Press Generate numbers. If the request cannot be met, the tool explains why instead of showing results.",
      "Use Copy numbers to take the batch away. Numbers are shown in the order they were drawn, not sorted.",
    ],
    example: {
      input: "Minimum 1, Maximum 49, How many? 6, Allow duplicates unticked, then press Generate numbers.",
      result:
        "Six different whole numbers between 1 and 49 inclusive, in the order drawn rather than sorted. Asking for 7 unique numbers from 1 to 5 is refused with 'Cannot pick 7 unique numbers from a range of 5.', and with duplicates ticked the same request returns 7 numbers that may repeat.",
    },
    faqs: [
      {
        q: "Are the numbers truly random?",
        a: "They come from your browser's cryptographically secure random number generator, the same source browsers use for security-sensitive work, so the draws are unpredictable and evenly spread. The tool is a fair randomiser for everyday use, not a certified gambling device, and results cannot be seeded or replayed.",
      },
      {
        q: "What is the difference between the two modes?",
        a: "With Allow duplicates unticked the batch contains distinct values only, so a number never repeats within one batch. With the box ticked each number is drawn independently and repeats are normal. In unique mode the batch cannot be longer than the range — 1 to 5 offers only 5 values, so a sixth unique number is refused.",
      },
      {
        q: "Are the minimum and maximum included?",
        a: "Yes, both ends are included. Minimum 1 with Maximum 1 gives a single possible value, and setting the maximum below the minimum is refused with 'Maximum must be greater than or equal to minimum.'",
      },
      {
        q: "Can I generate negative numbers or decimals?",
        a: "Negative whole numbers work: Minimum -5 and Maximum 5 covers eleven values. The tool is built for whole numbers and does not round what you type, so a decimal entry such as 1.5 comes back as a decimal — enter whole numbers for integer results.",
      },
      {
        q: "Why is a very large range slow?",
        a: "In unique mode the tool prepares an index for every value in the range before drawing, so ranges of tens of millions take seconds; a range of 50 million took roughly 15 seconds in testing. Drawing with duplicates allowed does not need that index and returns immediately.",
      },
      {
        q: "Are my numbers sent anywhere?",
        a: "No. The numbers are generated in your browser and never sent to the server. The site does record anonymous aggregate counts, such as how many numbers were generated, and may load analytics or advertising cookies after you consent.",
      },
    ],
    accuracy:
      "Numbers come from a cryptographically secure random source, both ends of the range are included, and in unique mode every value in a batch is different. It is a fair randomiser for everyday use, not a certified gambling device: results cannot be reproduced, very large ranges are slow in unique mode, and decimal entries are not rounded. Nothing you enter is sent to the server; the site records anonymous aggregate usage counts and may load analytics or advertising cookies after consent.",
  },

  "decision-maker": {
    intro:
      "The Decision Maker settles the small choices that stall a group: where to eat, which film to watch, who presents first. Type the options as a list, press Decide for me, and the tool picks one at random with every option on an equal footing. It is deliberately minimal — no wheel, no history, no settings — so the answer arrives in a single click.",
    instructions: [
      "Type your options into the Your choices box, one per line. It starts with Pizza, Sushi and Tacos; replace them with your own.",
      "Keep at least two different options. Duplicates are merged, so repeating a choice does not give it a bigger share.",
      "Press Decide for me. The chosen option appears in the Decision made banner.",
      "Press the button again for a fresh, independent pick. Editing the list clears the previous answer.",
    ],
    example: {
      input: "Leave Pizza, Sushi and Tacos in the box, then press Decide for me.",
      result:
        "One of the three options is shown, each with the same one-in-three chance. Repeated presses are independent, so the same option can come up twice in a row.",
    },
    faqs: [
      {
        q: "Is each option equally likely?",
        a: "Yes. Duplicate entries are merged and the tool then draws one position from the remaining options with a cryptographically secure random number generator, so three distinct options give a one-in-three chance each.",
      },
      {
        q: "Can I weight an option?",
        a: "No. Every distinct option has the same chance, and repeating an option does not help because duplicates are removed before the pick. If you need weighted odds, list more distinct options or use a different method.",
      },
      {
        q: "What happens with fewer than two options?",
        a: "The Decide for me button stays disabled while the box is empty or holds a single line. If every line holds the same option, the duplicate is merged and the pick is skipped, so add a second, different option.",
      },
      {
        q: "Does it remember my decisions?",
        a: "No. Only the latest answer is shown, and it is cleared when you edit the list or reload the page. Nothing is saved in this browser and nothing is sent to the server.",
      },
      {
        q: "Should I use this for serious decisions?",
        a: "It is a fair randomiser for everyday choices and a quick way to break a deadlock, but it is not a certified gambling device and it cannot weigh consequences. For anything with real consequences — finance, health, legal or safety matters — decide on the merits instead.",
      },
      {
        q: "Is there a limit on the number of options?",
        a: "There is no fixed maximum: the pick is made from every distinct line you entered. The tool does not display an option count, so check your list before you press the button.",
      },
    ],
    accuracy:
      "Each distinct option has the same chance, drawn with cryptographically secure randomness, and duplicates are merged before the pick. It is a fair randomiser for everyday choices, not a certified gambling device, and it keeps no record of previous answers. Your options are processed locally and never sent to the server; the site records anonymous aggregate usage counts and may load analytics or advertising cookies after consent.",
  },

  "classroom-name-picker": {
    intro:
      "The Classroom Name Picker chooses students without repeating anyone until the whole class has had a turn. Paste the roster, press Pick a student, and the tool works through a shuffled pool while showing who has been called and how many are left in the round. When the pool empties it starts a new round automatically, so a lesson can run for as long as you need.",
    instructions: [
      "Paste the class list into the Student names box, one per line. Commas also work, blank lines are ignored, and duplicate names are merged.",
      "Press Pick a student. The chosen name appears in the Selected student banner, and the line underneath lists everyone picked so far with the number remaining in the round.",
      "Keep pressing until the counter reaches 0. Every student has then been called once, and the next press starts a new round with a fresh shuffle.",
      "Press Reset selection history to reshuffle the roster and start again from scratch. Editing the list rebuilds the pool in the same way.",
    ],
    example: {
      input: "Amy, Ben, Cara, Dan and Eve in the list, then press Pick a student five times.",
      result:
        "All five students are picked once each, in a random order, and the remaining count falls from 4 to 0. A sixth press starts a new round, so a student can be picked again.",
    },
    faqs: [
      {
        q: "Will a student be picked twice in a row?",
        a: "Not within a round. The roster is shuffled and each name is removed from the pool as it is picked, so every student is called once before anyone repeats. Once the pool is empty the tool reshuffles the full roster and a new round begins, which is why a name can come up again in the next round.",
      },
      {
        q: "What happens when everyone has been picked?",
        a: "The counter reaches 0 and the next press starts a new round automatically, with the picked-so-far list restarting from the new name. You do not need to reset anything for the lesson to continue.",
      },
      {
        q: "Does the order follow the register?",
        a: "No. The pool is shuffled with a cryptographically secure shuffle at the start of every round, so the order is random and changes from round to round. It is a fair randomiser for classroom use, not a certified gambling device.",
      },
      {
        q: "What if a student is listed twice?",
        a: "The duplicate is merged, so that student has one place in the pool and is picked once per round. Matching is exact after spaces are trimmed, so 'Amy' and 'amy' are treated as two different students — keep the spelling consistent.",
      },
      {
        q: "Can I use it with a single student or an empty list?",
        a: "With one student the button works and that student is picked every time, because the pool refills after each pick. With an empty list the button is disabled and nothing is picked.",
      },
      {
        q: "What does Reset selection history do?",
        a: "It rebuilds the pool from the current roster with a new shuffle and clears the picked list, so the next pick starts a full round. Editing the roster has the same effect, which keeps the pool in step with what is on screen.",
      },
      {
        q: "Are student names private?",
        a: "Yes. The roster is processed in your browser and never sent to the server, and the tool does not save it. The site does record anonymous aggregate counts, such as how many students were picked, and may load analytics or advertising cookies after you consent.",
      },
    ],
    accuracy:
      "The pool is shuffled with cryptographically secure randomness, every student is picked once per round before the pool refills, and duplicates in the roster are merged. It is a fair randomiser for classroom use, not a certified gambling device, and the picked list is kept only on screen, so it is lost when the page is reloaded. Student names are processed locally and never sent to the server; the site records anonymous aggregate usage counts and may load analytics or advertising cookies after consent.",
  },
};
