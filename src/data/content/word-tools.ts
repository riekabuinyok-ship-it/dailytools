import type { ToolContent } from "../tool-content";

/** Unique content for the seven Word Tools pages. */
export const WORD_TOOLS_CONTENT: Record<string, ToolContent> = {
  "word-unscrambler": {
    intro:
      "Type a jumble of letters and this tool lists every word in the bundled dictionary that can be built from them, using each letter no more times than you supplied. It is made for players of tile and letter games, puzzle solvers who want to see the whole answer set, and teachers or writers checking what a set of letters can really make. Optional blank tiles model wildcards, and the length filters keep the list manageable when a long input produces hundreds of matches.",
    instructions: [
      "Type your scrambled letters into 'Your letters'. The field takes up to 15 characters, and anything that is not a letter is ignored.",
      "If your game gives you wildcards, set 'Blank tiles' to the number you hold, from 0 to 3. Each blank can stand in for one letter you are missing.",
      "Use 'Minimum length' and 'Maximum length' to narrow the list. They start at 2 and 15, so raise the minimum to hide short fragments.",
      "Pick an order under 'Sort by': Longest first, Alphabetical or Scrabble score.",
      "Press 'Find words' to see the matches, copy them with 'Copy all' or a single word's copy button, and use 'Clear' to start again.",
    ],
    example: {
      input: "Your letters: A E L P P (spaces are ignored). Blank tiles 0, Minimum length 2, Maximum length 15, Sort by Longest first.",
      result:
        "30 results, longest first: appel, apple and pepla (five letters), then leap, pale, palp, pape, peal, pela, plap and plea (four letters), followed by three-letter matches such as ale, alp, ape, app, lap, pea and pep and two-letter matches such as ae, al, ea, el, la, pa and pe.",
    },
    faqs: [
      {
        q: "Does the unscrambler have to use every letter I type?",
        a: "No. A word appears only if it can be built from your letters, using each letter no more times than it occurs in 'Your letters', so shorter words are fine: AEPLP returns five-letter words as well as four-, three- and two-letter ones. Letters you do not use are simply left over. If you need a word that requires an extra letter, add a blank tile.",
      },
      {
        q: "What do blank tiles change?",
        a: "Each blank you enter substitutes for one letter you do not hold, so a blank can supply a letter that is missing from your letters. With A E L P P and no blanks you get 30 words; adding one blank widens the list to 493 matches, because that blank can stand in for any letter. Blanks also allow longer results, although 'Maximum length' still caps the output.",
      },
      {
        q: "Why is a word I expected missing?",
        a: "Only words in the bundled list of 274,813 English words can be returned, and the tool never invents a spelling. That list is a general English dictionary rather than an official game word list, so it contains unusual entries such as appel and pepla and may omit a word your game accepts. Check the word list your game uses before relying on a result in competition.",
      },
      {
        q: "What is the difference between the three Sort by options?",
        a: "Longest first puts the longest words at the top and orders words of the same length alphabetically. Alphabetical ignores length entirely. Scrabble score ranks words by their standard English letter values, counting only letters your input supplies, so with AEPLP the five-letter words appel, apple and pepla lead on 9 points each.",
      },
      {
        q: "Are there limits on what I can enter?",
        a: "The letters field accepts up to 15 characters, blanks are limited to 3, and both length fields run from 2 to 15. 'Maximum length' is applied as a cap, so a word longer than the value you set is never shown even when your letters and blanks could build it.",
      },
      {
        q: "Is what I type kept private?",
        a: "Your letters are matched against the dictionary inside your browser and are never sent to our servers. The site does record anonymous aggregate counters, for example that a search ran and how many results it returned, and analytics or advertising cookies may load after you give consent.",
      },
    ],
    accuracy:
      "Matches come from a bundled general English list of 274,813 words rather than an official tournament word list, so a result may be unplayable in your game and a playable word may be missing. Inputs are capped at 15 letters and 3 blanks, and only words of 2 to 20 letters exist in the list. The tool checks letter counts only; it cannot judge whether a word fits a clue, a board or a house rule.",
  },

  "word-finder": {
    intro:
      "This tool searches the whole dictionary for words that match a shape you describe: a pattern with wildcards, plus optional starts-with, ends-with, contains and exact-length rules. Writers looking for a word on the tip of their tongue, puzzle solvers, and students practising spelling patterns use it to turn a vague recollection into a short list of real words. Every rule you add is combined with the others, so each extra field narrows the results.",
    instructions: [
      "Type the shape of the word in 'Pattern (e.g. A__E)', using ? or _ for letters you do not know. The characters . and * also work as wildcards, and anything that is not a letter or wildcard is removed before searching.",
      "Add letter rules in 'Starts with', 'Ends with' and 'Contains' as needed. 'Contains' matches a run of letters anywhere in the word, not single scattered letters.",
      "Fill in 'Exact length (optional)' when you know how many letters the word has. Leave it empty and the length of the pattern is used instead.",
      "Press 'Search' to list every matching dictionary word, shortest first, then copy what you need with 'Copy all' or a single word's copy button.",
    ],
    example: {
      input: "Pattern: A__E. Starts with, Ends with, Contains and Exact length left empty.",
      result:
        "29 results, all four letters long and listed alphabetically, from abbe, able, abye, ache, acme, acne and acre at the top to awee, axle and ayre at the end.",
    },
    faqs: [
      {
        q: "Which characters can I use as wildcards?",
        a: "The characters ?, _, . and * each mean one unknown letter. Anything else that is not a letter is stripped out first, so A-B is searched as the two-letter pattern AB. A wildcard stands for exactly one letter, so ?IGHT matches eight, fight and sight, but no longer word.",
      },
      {
        q: "Do I have to fill in every field?",
        a: "No, but at least one is sensible. Pressing 'Search' with all five fields empty matches every entry in the dictionary, which is 274,813 results and slow to display. A pattern on its own is enough, because the word length defaults to the length of that pattern.",
      },
      {
        q: "How does Exact length interact with the pattern?",
        a: "The pattern is always matched from the first letter of the word. When Exact length equals the pattern length, the pattern describes the whole word. If you set a longer Exact length, the pattern only has to match the beginning: A__E with Exact length 6 returns 140 six-letter words whose first four letters are A, two unknown letters and E.",
      },
      {
        q: "Are Starts with, Ends with and Contains case-sensitive?",
        a: "No. All three are compared in lower case, so ST and st give the same results. They are matched literally, though, so a space or punctuation mark in one of those fields will fail to match any word in the list.",
      },
      {
        q: "How long can a word be?",
        a: "The dictionary holds words of 2 to 20 letters, so a pattern or Exact length above 20 returns nothing. The Exact length field itself accepts values from 1 to 20.",
      },
      {
        q: "Does the word finder send my pattern anywhere?",
        a: "No. The pattern and filters are applied to the dictionary in your browser, and the words you search for are not transmitted. We do record anonymous aggregate usage counts, such as how many searches ran and how many results they produced, and analytics or advertising cookies may load after consent.",
      },
    ],
    accuracy:
      "The search runs against a general English dictionary of 274,813 words, so results include rare and archaic entries and may miss a word your game or style guide prefers. Patterns match from the first letter only, each wildcard covers a single letter, and there is no relevance ranking: results are simply sorted by length and then alphabetically. A search with no rules at all returns the entire list, so always give at least one rule.",
  },

  "anagram-solver": {
    intro:
      "Give this tool a word or phrase and it finds other dictionary words that use exactly the same letters in exactly the same quantities, which is what makes them true anagrams rather than every shorter word the letters could make. Puzzle solvers, crossword setters and writers use it to spot hidden rearrangements, and a tick box adds two-word answers for short inputs. The word you typed is left out, so everything shown is a genuine rearrangement.",
    instructions: [
      "Type a word or phrase in 'Word or phrase'. Spaces, punctuation and capitalisation are ignored, so LISTEN, listen and 'Lis ten!' all behave the same.",
      "Press 'Find anagrams' to list every single-word anagram in the dictionary, in alphabetical order.",
      "Tick 'Also show two-word anagrams (short inputs)' and press the button again if you also want two-word answers. This runs only for inputs of 4 to 14 letters and the list is capped to keep the search fast.",
      "Copy a single result or the whole list with 'Copy all'.",
    ],
    example: {
      input: "Word or phrase: LISTEN, with the two-word box unticked.",
      result: "6 results, listed alphabetically: elints, enlist, inlets, intels, silent, tinsel. LISTEN itself is not shown.",
    },
    faqs: [
      {
        q: "Does the anagram solver return shorter words too?",
        a: "No. It only returns dictionary words that use all of your letters and no others, so LISTEN produces six six-letter anagrams and nothing shorter. If you want every word the letters can make, including short ones, the Word Unscrambler is the right tool.",
      },
      {
        q: "Why is the word I typed missing from the results?",
        a: "The input itself is deliberately excluded so that every result is a real rearrangement. If you enter SILENT, for example, LISTEN appears in the list but SILENT does not.",
      },
      {
        q: "What does the two-word option add?",
        a: "It looks for pairs of dictionary words that together use exactly your letters, such as dirty room for DORMITORY, an input with no single-word anagram in this dictionary. Both words must be at least two letters long, a pair never uses the same word twice, and the results are capped at 200 and sorted alphabetically.",
      },
      {
        q: "Why are there no two-word results for my phrase?",
        a: "The two-word search runs only for inputs of 4 to 14 letters, so anything shorter or longer adds nothing to the list. It is also capped, so a long input with many possible pairs can stop at 200 results.",
      },
      {
        q: "How are phrases with spaces and punctuation handled?",
        a: "Everything that is not a letter is stripped before matching, so 'dor mi tory' is treated as the same nine letters as DORMITORY. A phrase anagram therefore has to be a single dictionary word of exactly that length using exactly those letters.",
      },
      {
        q: "Can I use the results in an official word game?",
        a: "The dictionary is a general English list of 274,813 words, not an official tournament list, so it includes entries such as elints and intels that some games reject and may omit words they allow. Check your own game's word list before playing a result competitively.",
      },
      {
        q: "Does my phrase leave my device?",
        a: "No. The letters are rearranged and matched inside your browser against the dictionary that was downloaded with the page. We record anonymous aggregate counts such as how many searches ran and how many results they produced, and analytics or advertising cookies may load after you consent.",
      },
    ],
    accuracy:
      "Only exact rearrangements of the full input are returned, so the tool will not show shorter words or partial matches. The word list is a general English dictionary rather than an official game list, which is why unusual entries appear and some legal words may be missing. Two-word answers are limited to inputs of 4 to 14 letters and capped at 200 pairs, so the list can be incomplete for long inputs.",
  },

  "word-counter": {
    intro:
      "Paste or type text and this counter reports words, characters with and without spaces, sentences, paragraphs and estimated reading and speaking times, updating as you write. Students working to an assignment limit, writers and editors checking pacing, and social media managers watching a character budget use it as a live tally rather than a one-off check. Nothing has to be submitted: the figures change with every keystroke.",
    instructions: [
      "Click into 'Your text' and start typing, or paste a draft in. The seven counters update as you type, so there is no button to press.",
      "Read the tiles: Words, Characters, Chars (no spaces), Sentences, Paragraphs, Reading time and Speaking time.",
      "Leave a blank line between blocks if you want them counted as separate paragraphs, because single line breaks do not start a new paragraph.",
      "Use 'Copy text' to take the passage with you, or 'Clear' to empty the box and start again.",
    ],
    example: {
      input: "Your text: DailyTools counts words as you type. Paste a paragraph and the totals update at once.",
      result: "Words 15, Characters 85, Chars (no spaces) 71, Sentences 2, Paragraphs 1, Reading time 0.1 min, Speaking time 0.1 min.",
    },
    faqs: [
      {
        q: "How is a word counted?",
        a: "Words are whatever sits between spaces: the text is trimmed and split on runs of whitespace, so well-known counts as one word and three spaces between two words still gives two. Punctuation and capitalisation make no difference to the count.",
      },
      {
        q: "How are sentences counted?",
        a: "A sentence is a run of text that ends in one or more full stops, question marks or exclamation marks. That makes the count sensitive to abbreviations and decimals: 'Dr. Smith went to the U.K. yesterday.' counts as four sentences and 'The price is 3.5 pounds.' as two. A trailing phrase with no final punctuation is not counted at all, unless the whole passage has no punctuation, in which case it counts as one sentence.",
      },
      {
        q: "How are reading and speaking times calculated?",
        a: "Reading time divides the word count by 200 words per minute and speaking time by 130 words per minute, and both are shown to one decimal place. Anything below 0.05 minutes is displayed as '<1 min', so a nine-word note reads as '<1 min' while ten words show 0.1 min.",
      },
      {
        q: "What counts as a paragraph?",
        a: "Paragraphs are separated by a blank line, meaning a line break, optional whitespace and another line break. Three lines separated by single returns count as one paragraph; the same three lines separated by blank lines count as three.",
      },
      {
        q: "Does Characters include spaces and line breaks?",
        a: "Yes. Characters counts every character in the box, including spaces and line breaks, while Chars (no spaces) removes all whitespace first. Characters are counted the way the browser counts them, so an emoji adds two characters rather than one.",
      },
      {
        q: "Is my text uploaded anywhere?",
        a: "No. Counting happens entirely in your browser while you type, and the text itself is never sent to our servers. We do record an anonymous aggregate count of words analysed once your typing settles, and analytics or advertising cookies may load after you consent.",
      },
    ],
    accuracy:
      "Sentence and paragraph counts follow simple punctuation and blank-line rules, so abbreviations, decimals, ellipses and unpunctuated endings can inflate or reduce the sentence total. Reading and speaking times are averages at 200 and 130 words per minute, shown to one decimal place, and are not a measurement of your own pace. Character counts use the browser's own string length, so emoji and other multi-unit characters count as more than one.",
  },

  "random-word-generator": {
    intro:
      "Choose how many words you want, optionally fix the length, and pick a part of speech; the generator then draws words at random from a small built-in list or from the full dictionary. Teachers building vocabulary or spelling exercises, writers hunting for prompts, and game masters filling in tables use it when they need words they would not have thought of themselves. Each press produces a fresh batch, and no word is repeated within one batch.",
    instructions: [
      "Enter how many words you want in 'How many?', which accepts 1 to 100.",
      "Set 'Length (blank = any)' to a number between 2 and 15 if every word must have that many letters, or leave it empty for any length.",
      "Choose a 'Part of speech': Nouns, Verbs and Adjectives use the small built-in lists and work straight away, while Any (dictionary) draws from the full word list once it has finished loading.",
      "Press 'Generate' for a new random batch, then copy single words or the whole set with 'Copy all'.",
    ],
    example: {
      input: "How many? 5. Length 5. Part of speech Nouns.",
      result:
        "Five different five-letter nouns drawn at random from the 196 five-letter nouns in the built-in list. Words such as atlas, cedar, cliff, comet or coral can appear, but your five will differ every time you press Generate.",
    },
    faqs: [
      {
        q: "Where do the words come from?",
        a: "Nouns, Verbs and Adjectives come from short curated lists built into the page, for example 636 lower-case nouns, while Any (dictionary) draws from the bundled dictionary of 274,813 words. The dictionary option therefore produces far more unusual words, because it is a general word list rather than a hand-picked vocabulary set.",
      },
      {
        q: "Will I ever get the same word twice in one batch?",
        a: "No. The generator shuffles the pool and takes the words it needs from the start, so a batch cannot repeat a word. If you ask for more words than the pool holds, you simply get the whole pool: the verb list contains 37 five-letter verbs, so a request for 100 returns those 37.",
      },
      {
        q: "What happens if no word matches the length I chose?",
        a: "The length filter is dropped and the generator falls back to the full dictionary, or to the noun list if the dictionary has not loaded, so you can get words of a different length from the one you asked for. That is why a request for 15-letter nouns may return shorter words: the built-in noun list has none that long.",
      },
      {
        q: "Why is Generate greyed out?",
        a: "It is only disabled while Any (dictionary) is selected and the dictionary is still downloading. Nouns, Verbs and Adjectives do not need the dictionary, so change the part of speech if you would rather not wait.",
      },
      {
        q: "Are the results genuinely random?",
        a: "Yes. Each batch is produced with your browser's cryptographic random number generator, which shuffles the pool before words are taken from it, so there is no repeating cycle or hidden pattern. Because the pool is shuffled rather than re-rolled word by word, duplicates within a batch are impossible.",
      },
      {
        q: "Does the generator remember or upload my words?",
        a: "No. Words are chosen locally in your browser, and the only information sent anywhere is an anonymous aggregate counter such as how many results a generation produced. Analytics and advertising cookies may also load after you consent.",
      },
    ],
    accuracy:
      "The Nouns, Verbs and Adjectives options use small built-in lists, so they cover common vocabulary rather than the whole language, and the noun and adjective pools are filtered to lower-case entries only. If no word in the chosen list has the requested length, the length filter is ignored and words come from the full dictionary instead, which can look like a wrong result. Any (dictionary) draws from a general English list, so it can return obscure or archaic words.",
  },

  "crossword-solver": {
    intro:
      "Type the letters you already have and a question mark for each blank, and this solver lists every dictionary word of that exact length which fits the pattern. It suits crossword and word-puzzle solvers who want to see which candidates agree with the crossing letters before committing to an answer. The list appears as you type, so you can change a single letter and watch the possibilities narrow.",
    instructions: [
      "Type the answer's letters into 'Pattern — letters you know, ? for blanks', putting a ? where a letter is unknown. The characters _, . and * work as blanks too.",
      "Use at least two characters. A one-character pattern produces no results, and the placeholder C_T shows the expected format.",
      "Keep the pattern exactly as long as the answer, because the solver only searches dictionary words of that length and will never return a longer or shorter word.",
      "Read the matches as they update, copy one word or the whole list with 'Copy all', and replace a ? with a letter to test a crossing.",
    ],
    example: {
      input: "Pattern: C_T",
      result: "4 results, all three letters long and listed alphabetically: cat, cit, cot, cut.",
    },
    faqs: [
      {
        q: "Does the solver understand the clue?",
        a: "No. It works only from the letters and blanks you type, so the clue is still needed to choose between candidates. Use the list to see which words fit the grid, then pick the one whose meaning answers the clue.",
      },
      {
        q: "Which characters can stand for a blank?",
        a: "The characters ?, _, . and * each mean one unknown letter. Any other character, including a space, is treated as a literal letter that no dictionary word contains, so a pattern with a space in it returns nothing. Use ? instead.",
      },
      {
        q: "Why do all the answers have the same length?",
        a: "The length of the pattern decides which group of dictionary words is searched, and only words of exactly that length are considered. The bundled list holds words of 2 to 20 letters, and the pattern field accepts up to 20 characters.",
      },
      {
        q: "Is there a button to press?",
        a: "No. The list updates as you type, and nothing is searched until the pattern has at least two usable characters. Typing a single letter therefore leaves the results area empty rather than showing every word that starts with it.",
      },
      {
        q: "Why is the answer to my clue not in the list?",
        a: "Only words in the bundled dictionary of 274,813 entries can appear, and that list is a general English dictionary rather than a crossword or tournament word list. Unusual entries such as cit do appear, while a word your puzzle expects may not be in the list at all.",
      },
      {
        q: "Are the letters I type sent anywhere?",
        a: "No. The pattern is matched against the dictionary in your browser and is not transmitted. The site records an anonymous aggregate count of searches and result totals, and analytics or advertising cookies may load after consent.",
      },
    ],
    accuracy:
      "The solver matches letters and blanks only; it has no clue dictionary, so it cannot rank candidates by meaning. Results come from a general English word list rather than a crossword or tournament list, so they include rare entries and may miss a word your puzzle uses. Only words of exactly the pattern's length are searched, and any character that is neither a letter nor a wildcard prevents a match.",
  },

  "scrabble-word-finder": {
    intro:
      "Enter the letters on your rack and this tool lists every dictionary word you could play from them, each with its standard English Scrabble score, highest first. Tile-game players use it to compare the long or unusual words a rack can make, and the blank-tile option shows what a wildcard adds. Scores cover the letters only, so you can judge the raw value of a play before you look at the board.",
    instructions: [
      "Type your tiles into 'Your rack letters'. The field takes up to 15 characters, case does not matter, and anything that is not a letter is ignored.",
      "Set 'Blank tiles' to the number of wildcards you hold, from 0 to 3.",
      "Press 'Find best plays' to see every word of two letters or more that your rack can make, each shown with its score.",
      "Read from the top for the highest-scoring plays, and use 'Copy all' to copy each word with its score in brackets.",
    ],
    example: {
      input: "Your rack letters: AEINRTZ. Blank tiles 0.",
      result:
        "141 words found, highest score first: zanier (15), zeatin (15), azine (14), nazir (14), nertz (14), zaire (14) and zante (14), then 13-point words such as izar, naze, raze, ritz and tzar.",
    },
    faqs: [
      {
        q: "How is the score worked out?",
        a: "Each letter adds its standard English Scrabble value, such as 1 for A, E, I, O, U, L, N, S, T and R and 10 for Q and Z, and the totals are sorted from highest to lowest with equal scores in alphabetical order. Only the letters of the word are counted: board bonuses such as double or triple letter and word squares, cross-words and the bonus for using a whole rack are not included.",
      },
      {
        q: "How do blank tiles affect the score?",
        a: "A blank can stand for any letter, but the letter it becomes scores 0. With QUIX and one blank, for example, quiz becomes playable and scores 12 instead of 22, because the Z comes from the blank.",
      },
      {
        q: "Why are some results surprising or missing?",
        a: "The search uses a general English dictionary of 274,813 words, not the official tournament word list, so it returns entries such as zanier and zeatin and may omit words your game allows. The note under the tool reminds you to check legality for competitive play.",
      },
      {
        q: "How many words will I get?",
        a: "It depends on the rack: AEINRTZ with no blanks returns 141 words, while the same rack with two blanks returns 11,725. Words must be at least two letters long and can be no longer than your rack letters plus your blanks.",
      },
      {
        q: "Does it show where to place the word?",
        a: "No. The tool lists playable words and their letter scores, so it cannot tell you whether a word fits the board or which square would multiply its value. Use it to shortlist plays, then check the board yourself.",
      },
      {
        q: "Is my rack private?",
        a: "The letters stay in your browser and are matched against the downloaded dictionary. We record anonymous aggregate counts such as how many searches ran and how many results were found, and analytics or advertising cookies may load after consent.",
      },
    ],
    accuracy:
      "Scores are letter values only, so board multipliers, cross-words and any bonus for playing a full rack are not included. The word list is a general English dictionary of 274,813 words rather than the official tournament list, so results must be checked against your game's rules before competitive play. Up to 3 blanks can be used, and a letter played from a blank always scores 0.",
  },
};
