# YouTube autocomplete demand map (measured, 2026-12-02)

**Source:** YouTube search autocomplete (suggestqueries.google.com, ds=yt, hl=en), queried by this repo's `scripts/demand.mjs`.
- **Scope:** 42 HauteSaint seed phrases × 27 probes (the bare seed + each letter a–z) × 3 countries (US, GB, CA). That makes 3,402 lookups: 209 came back empty (~6 %), and 4,807 distinct suggested searches were collected. Run date: 2 Dec 2026.
- **Status:** MEASURED, but it is a RANKING, not a volume. YouTube only suggests queries with real search activity, and orders them by popularity in that country. "score" = Σ 1/position across every lookup that surfaced the query, so a higher score means it was suggested more often and higher up. It gives no searches-per-month figure.
- **Caveat:** each seed echoes in its own suggestions, so seeds are compared by DEPTH instead. Coverage = how many of the 81 probes (27 per country) returned anything. Distinct = how many different searches sit under the seed.

## Seed depth (coverage of 81 probes, distinct long-tail searches, top US suggestions)
```
coverage(of 81) distinct  seed  | top US suggestions
 81  417  old money                        | old money; old money allure; old money playlist; old money lana del rey; old money style
 81  270  private bank                     | private banking; private banker; private banking 101; private banking trust; private banking career
 81  248  hermes birkin                    | hermes birkin; hermes birkin 25; hermes birkin 30; hermes birkin bag; hermes birkin 35
 81  241  luxury brands                    | luxury brands; luxury brands made in china; luxury brands history; luxury brands tier list; luxury brands pronunciation
 81  216  lvmh                             | lvmh; lvmh stock; lvmh documentary; lvmh prize; lvmh acquired
 81  184  luxury business                  | luxury business; luxury business cards; luxury business secrets with lvmh chairwoman; luxury business ideas; luxury business class flight
 81  167  how to look rich                 | how to look rich; how to look rich in roblox; how to look rich in school; how to look rich on a budget; how to look rich in adopt me
 81  101  power psychology                 | power psychology; power psychology video; power psychology movie; power psychology book; power psychology tips
 81   46  old money vs new money           | old money vs new money; old money vs new money fashion; old money vs new money house; old money vs new money great gatsby; old money vs new money cars
 81   37  how luxury brands                | how luxury brands get you to buy into their hype; how luxury brands control prices; how luxury brands are made; how luxury brands; how luxury brands make money
 81   31  billionaire habits               | billionaire habits; billionaire habits of success; billionaire habits audiobook; billionaire habits by stephen akintayo; billionaire habits by vivek bindra
 81   23  how to get a birkin              | how to get a birkin bag; how to get a birkin; how to get a birkin bag in avatar world; how to get a birkin bag from hermes; how to make a birkin bag
 81   13  body language of power           | body language of powerful leaders; body language of power; body language of powerful men; body language of powerful women; body language power pose
 80  212  private banking                  | private banking; private banking 101; private banking trust; private banking career; private banking interview questions and answers
 80  124  how billionaires                 | how billionaires avoid taxes; how billionaires think; how billionaires live; how billionaires actually work; how billionaires made their money
 80   90  generational wealth              | generational wealth; generational wealth explained; generational wealth building; generational wealth documentary; generational wealth meme
 80   80  luxury marketing                 | luxury marketing; luxury marketing strategy; luxury marketing campaigns; luxury marketing agency; luxury marketing course
 79  317  how to negotiate                 | how to negotiate a car deal; how to negotiate; how to negotiate a used car deal; how to negotiate salary; how to negotiate salary after job offer
 79   47  status symbols                   | status symbols; status symbols in video games; status symbols in sports; new status symbols; whatsapp status symbols
 79   25  why is hermes                    | why is hermes so expensive; why is hermes bags so expensive; why hermes is expensive; why hermes is growing; why hermes is dying
 78  203  how rich people                  | how rich people think; how rich people live; how rich people laugh; how rich people avoid paying tax; how rich people use debt to build wealth
 78  201  family office                    | family office; family office explained; family office structure; family office club; family office investment
 78  187  quiet luxury                     | quiet luxury; quiet luxury style; quiet luxury bag; quiet luxury brands; quiet luxury watches
 78  180  how the rich                     | how the rich stay rich; how the rich use debt to get richer; how the rich avoid taxes; how the rich live; how the rich get richer
 78  155  high value man                   | high value man; high value man kevin samuels; high value man mindset; high value man traits; high value man podcast
 77  215  trust fund                       | trust fund baby; trust fund; trust funds explained; trust fund baby why don't we; trust fund baby txt
 77   30  rolex waitlist                   | rolex waitlist; rolex waitlist 2026; rolex waitlist explained; rolex waitlist times; rolex waitlist 2027
 76   18  why are luxury brands            | why are luxury brands so expensive; why luxury brands destroy unsold products; why luxury brands; why luxury brands are expensive; why luxury brands are scared of zara
 76   11  psychology of luxury             | psychology of luxury; psychology of luxury brands; psychology of luxury pricing; psychology of luxury buying; psychology of luxury 5 star hotel tricks for your home
 75  180  silent power                     | silent power firework; silent power; silent power story; silent power dj lee; silent power audiobook
 75   87  wealth secrets                   | wealth secrets book; wealth secret; wealth secrets with rabbi; wealth secrets podcast; wealth secrets nifty
 74   82  etiquette rules                  | etiquette rules; etiquette rules for ladies; etiquette rules for gentlemen; etiquette rules for guests; etiquette rules that every woman should know
 74   31  old money rules                  | old money rules; old money rules for men; old money etiquette rules; old money style rules
 72  144  how to be classy                 | how to be classy; how to be classy man; how to be classy woman; how to be classy and confident; how to be classy women
 70  117  why rich people                  | why rich people don't pay taxes; why rich people stay rich; why rich people never use their own money; why rich people buy art; why rich people don't wear luxury
 70   81  psychology of power              | psychology of power; psychology of power and control; psychology of power book; psychology of power audiobook; psychology of powerful man
 70   43  gentleman rules                  | gentleman rules; gentleman rules of etiquette; gentleman rules for ladies; gentleman rules in hindi; gentleman behavior rules
 70   35  old money habits                 | old money habits; old money women habits; old money grooming habits; 9 old money habits; old money financial habits
 69    5  how the wealthy avoid taxes      | how the wealthy avoid taxes; how the rich avoid inheritance tax; how do the wealthy avoid paying taxes
 66   38  buy borrow die                   | buy borrow die; buy borrow die strategy examples; buy borrow die explained; buy borrow die strategy real estate; buy borrow die stocks
 60   35  the rich don't                   | the rich don't work for money chapter 1; the rich don't ask for permission'' episode 2 with english subtitles; the rich don't have a secret about personal finance; the rich don't work for money chapter 1 in hindi; the rich & the poor
 42   50  signs of class                   | sign of class teacher; sign of classroom; signs of a classy woman; signs of upper class; signs of high class
```
Noise to discount:
- "how to look rich" is mostly games (Roblox, Adopt Me).
- "old money" includes music and Lana Del Rey.
- "silent power" includes fireworks.
- "signs of class" mostly means classrooms.
- "the rich don't" means Kiyosaki or an album.
- "how to negotiate" means car or salary deals.

## Top question-style searches (noise filtered; score, countries, query)
```
 43.18 US GB CA  why are luxury brands so expensive
 39.54 US GB CA  rolex waitlist uk
 36.20 US GB CA  how luxury brands work
 36.09 US GB CA  what is hermes
 36.08 US GB CA  why luxury brands are expensive
 31.73 US GB CA  how strong is hermes
 29.35 US GB CA  old money vs. new money
 28.18 US GB CA  how luxury brands are made
 22.20 US GB CA  why is hermes so expensive
 21.50 US GB CA  how do the wealthy avoid paying taxes
 21.18 US GB CA  is hermes worth it
 21.17 US GB CA  how billionaires got rich
 19.84 US GB CA  buy borrow die strategy
 17.47 US GB CA  billionaire daily habits
 16.25 US GB CA  how to get a birkin bag
 14.56 US GB CA  wealth secret
 13.62 US GB CA  how to get offered a birkin
 12.06 US GB CA  how to be classy and elegant
 11.85 US GB CA  gentleman rules of etiquette
 11.85 US GB CA  buy borrow die uk
 10.38 US GB CA  how luxury brands make money
 10.36 US GB CA  how luxury brands market
  9.86 US GB CA  how the rich behave
  9.76 US GB CA  billionaire habits of success
  9.24 US GB CA  how luxury brands fool you
  9.08 US GB     how is hermes made
  9.03 US GB CA  etiquette rules that every woman should know
  9.01 US GB CA  how luxury brands secretly brainwash you to buy
  8.33 US GB CA  quiet luxury explained
  8.15 US GB CA  what makes luxury brands expensive
  8.10 US GB CA  why luxury brands destroy unsold products
  8.10 US GB CA  why luxury brands are scared of zara
  8.00 US GB CA  how the rich avoid taxes
  7.93 US GB CA  12 old money habits that build wealth
  7.75 US GB CA  vamp the rich don't rock full album
  7.73 US GB CA  wealth secret live
  7.70 US GB CA  billionaire habits by stephen akintayo
  7.50 US GB CA  old money rules for men
  7.50 US GB CA  why is hermes bags so expensive
  7.33 US GB CA  how to be classy man
  7.32 US GB CA  how the rich don't pay tax
  7.31 US GB CA  buy borrow die explained
  7.25 US GB CA  how billionaires think
  7.25 US GB CA  gentleman rules for ladies
  7.16 US GB CA  how billionaires make money
  6.75 US GB CA  old money vs new money vs no money
  6.68 US GB CA  etiquette rules for ladies
  6.60 US GB CA  what the rich don't tell you
  6.58 US GB CA  how the rich avoid paying taxes uk
  6.48 US GB CA  how billionaires get rich
  6.46 US GB CA  the rich don't have a secret about personal finance
  6.33 US GB CA  why luxury brands never go on sale
  6.12 US GB CA  are luxury brands worth it
  6.11 US GB CA  wealth secrets book
  6.11 US GB CA  how to be classy on social media
  6.00 US GB CA  how rich people think
  6.00 US GB CA  10 billionaire habits you can copy
  6.00 US GB CA  how billionaires avoid taxes
  6.00 US GB CA  buy borrow die tax loophole
  6.00 US GB CA  why luxury brands burn their own products
  6.00 US GB CA  the rich don't work for money chapter 1
  5.87 US GB CA  how to get birkin in hermes store
  5.87 US GB CA  billionaire habits audiobook
  5.71 US GB CA  how luxury brands control prices
  5.62 US GB CA  gentleman behavior rules
  5.60 US GB CA  robert kiyosaki the rich don't work for money
  5.60 US GB CA  how to make a birkin bag out of paper
  5.57 US GB CA  how rich people behave
  5.54 US GB CA  why rich people are rich
  5.50 US GB CA  everyday etiquette rules you need to know
  5.46 US GB CA  how to look rich and classy
  5.43 US GB CA  how to get on rolex waiting list
  5.42 US GB CA  how to look rich men
  5.33 US GB CA  how to get a birkin bag from hermes
  5.33 US GB CA  how to negotiate a car deal
  5.29 US GB CA  old money vs new money behavior
  5.25 US GB CA  why the rich don't pay taxes
  5.25 US GB CA  how to look rich in school
  5.24 US GB CA  how billionaires earn money
  5.18 US GB CA  how to look rich on a budget
  5.15 US GB CA  how the rich avoid inheritance tax
  5.12 US GB CA  how the rich get richer
  5.10 US GB CA  why rich people stay rich
  5.09 US CA     how to get hermes birkin bag
  5.08 US GB CA  wealth secrets with rabbi
  5.08 US GB CA  etiquette rules for gentlemen
  5.03 US GB CA  how billionaires hide their money
  5.02 US GB CA  how rich people live
  5.00 US GB CA  why shoppers are turning away from luxury brands
  5.00 US GB CA  how luxury brands get you to buy into their hype
```

## Takeaways (measured ranking)
1. **Luxury pricing mechanics is the top question cluster in all three countries:**
   - "why are luxury brands so expensive" (43.2) is the single highest question.
   - Related: "how luxury brands work" (36.2), "why luxury brands are expensive" (36.1), "how luxury brands are made", "how luxury brands make money / market / control prices / fool you / secretly brainwash you to buy", "why luxury brands destroy unsold products / burn their own products / never go on sale / are scared of zara".
2. **Hermès is the brand people ask about most:**
   - "what is hermes" (36.1), "how strong is hermes" (31.7), "why is hermes so expensive" (22.2), "is hermes worth it" (21.2).
   - Birkin access: "how to get a birkin bag" (16.3), "how to get offered a birkin" (13.6), "how to get birkin in hermes store".
   - "why hermes is dying" appears among the top US suggestions for "why is hermes", alongside "why hermes is growing".
3. **The wealth-mechanics questions are about tax and debt:**
   - "how do the wealthy avoid paying taxes" (21.5), "how the rich avoid taxes", "why rich people don't pay taxes", "how the rich use debt to get richer", "why rich people never use their own money", "how billionaires hide their money", "how the rich avoid inheritance tax".
   - "buy borrow die strategy" (19.8), "buy borrow die uk" (11.9), "buy borrow die explained", "buy borrow die tax loophole".
   - All of them show in US, GB and CA.
4. **Old money is asked as behaviour and rules, not outfits:**
   - "old money vs. new money" (29.4), "old money vs new money behavior", "old money vs new money vs no money", "how the rich behave", "how rich people behave", "old money rules for men", "12 old money habits that build wealth".
   - "old money" itself has the deepest long tail (417 searches) but is noisy (music, aesthetic).
5. **Rolex:** "rolex waitlist uk" (39.5) ranks high, alongside "rolex waitlist 2026 / 2027 / explained / times" and "how to get on rolex waiting list". The interest is current and strong in the UK.
6. **Deep long tails but adjacent intent:**
   - Private banking (270 distinct, but career-oriented), family office (201: "explained", "structure"), trust fund (215: "trust fund baby"), generational wealth ("explained", "documentary").
   - "quiet luxury explained" is still searched.
7. **Weaker or narrow:**
   - Thin long tails: "body language of power" (13 distinct), "psychology of luxury" (11), "how the wealthy avoid taxes" phrasing (5).
   - Mostly noise: "signs of class", "silent power".
