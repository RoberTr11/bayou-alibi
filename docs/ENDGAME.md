# ENDGAME: Key Scenes, the Finale and the Loose-Ends Ledger

Read after `GAME_DESIGN.md`.

## 0. Decisions locked
- Tolliver did it, alone, and planned it. Pruitt walked the deck. The four witnesses are honest (`GAME_DESIGN.md` section 4).
- Josie left for several reasons at once, none of them the whole story (section 4).
- Percy has a sister, Claire (section 5.4).
- **The river chase is mandatory.** Every ending goes through it (section 5.2).
- Jail is "mildly harder": silhouette, sound, one on-screen grab, visible injuries (section 3).
- The Indian Village family's nation is the invented **Latanier** (section 9).

## 1. Monday morning: how Gideon got framed
Everything Pruitt did that morning is a clue someone can find.
- **Sun, about 10pm** Tolliver, driven home by Pruitt, tells him nothing. **Mon 4am** he tells him everything he needs: the page, the wallet, the call.
- **Sun 9:05pm** Percy goes into the river. The current carries him to the shallows at the old landing.
- **Sun night** Gideon is at the Indian Village with Dale and Celestine Fabre (cards, TV, leftover gumbo). This is his alibi.
- **Mon 4:30-5:30am** Pruitt chisels at the monument pedestal looking for the minute-book page. Sarge sees him from the trestle.
- **Mon 5:35am** Pruitt slips Percy's wallet into Gideon's wagon (Tolliver had pocketed it Sunday night while searching the satchel). The carnival is asleep.
- **Mon 5:30-5:50am** Gideon walks the pier hunting shiny things, the way he does at every stop. He finds the garnet eye and Percy's crypt key in the planks, pockets them, then sees the body. He is terrified of the law and goes to wake Zelda.
- **Mon 5:50am** Pruitt phones the sheriff's office from the Texaco payphone: "A carny's down at the landing standing over a dead man."
- **Mon ~6:05am** Deputy Hebert (Tolliver's informant) arrives first. He finds Gideon walking back toward the pier with Zelda's blanket, and arrests him. The wallet turns up at the 7am wagon search.
Findable clues: the Texaco night kid saw a Plant truck at the payphone (Trey's rumor), the call time in the dispatch log (Maisie), the wallet is dry although the wagon was rained on (Remy), Gideon's boots are a custom size 17 against the size-11 print at the pier, and the garnet eye in his hoard.

## 2. Tolliver in Act 1
Written and playable: `data/talks/tolliver.json`. What it has to do, if you edit it:
- He is generous and it feels like being owned. He knows every parent's name and rent.
- He refuses help, then takes the arm once people are looking.
- He gives an alibi nobody asked for, and lets the honest man (Doc) deliver it: "We **heard** that poor man's cane." The solution is in that sentence.
- Every townie leaves with something different: rope burn, a tape, a phone call, a salute.
- If the party has pinned anything over the CB, he lets them know he heard.
- "I don't want to own it. I want to keep it. A town is the deeds. Everything else is weather."

## 3. Jail, mildly harder: "The Back Room"
**Intensity cap:** a 1991 R-rated cop thriller. Allowed: raised voices, a grabbed collar, a shove into the bars, one open-palm slap heard off-screen, a split lip and bruised cheek shown on Gideon, a hot windowless room. Not allowed: blood spray, sustained beating on screen, slurs. The sheriff says "carny," "son," and "big man." Never played for laughs while it is happening.

- **J1: The cell (Act 1, Tue morning).** Gideon sits on the floor because the bunk is too short for him. A split lip and an untouched tray. His hoard is in a Ziploc evidence bag on the desk: bottle caps, a rolled penny, a Mardi Gras doubloon, a red bead that does not match anything else in the bag.
- **J2: The Back Room (Act 2, Wed morning).** The party is in the hallway or uses Trey's vent shortcut. The camera stays on them. Through frosted glass: silhouettes of a lamp, the sheriff, Gideon's bulk. "Where were you at nine on Sunday?" Silence. "Say it again, son." A chair scrapes, then two thuds (`shake`). Deputy Hebert at the door lights a cigarette and looks away. The sheriff comes out with his sleeves rolled and his hands unsteady, runs the sink, and says to Hebert: "I never laid a hand on a man who didn't have it coming."
- **Player agency:** any two of three actions break it up, one of them a hold: Trey keys the CB with a fake 10-33 at the Texaco, Maisie phones the desk line pretending to be a state trooper, Remy trips the courthouse breaker. Success sets `back_room_interrupted`. Failure plays the scene longer, Gideon wears a bandage the next day, and the story carries on. There is never a fail state.
- **J3: Aftermath.** Gideon, gently, to whoever talks to him: "He's not a bad man. He's scared. I know scared." The sheriff's later guilt lines change with `back_room_interrupted`.
- **J4: The justification.** The sheriff has the speech ready every time: the carnival, the dead man, the wallet in the wagon, his niece's missing-person flyer in the desk drawer (section 4).

**Status:** designed for Episode 2 (Wednesday morning). Card E2.3. J1 is already in the Act 1 jail: the split lip, the untouched tray.

## 4. Josie Mouton
**July 17, 1978.** Josephine "Josie" Mouton, 17, leaves with the Hargrove Brothers Carnival. Her uncle Delmar, a deputy then, has believed for thirteen years that a carny took her.

**Nobody took her, and there is no single reason she went.** Everybody in town has one piece, and each of them thinks it is the whole thing.

| Layer | What it was | Who holds it, and is sure of it | Who finds it, where |
|---|---|---|---|
| **Seventeen** | She was bored to the bone. Same six streets, same four boys, same song. "If I stay I'll turn into the furniture" | Trey's mother: "She was restless. We all were" | **Delphine**, echo at row nine, Act 1 |
| **Money** | Her mother died in '75. By sixteen she was working thirty-one hours a week at the Plant cafeteria and raising a little brother, and her class ring went to the pawn shop before she ever wore it | The Plant's time cards: "She was tired" | **Remy**, Plant Row records, Act 2 |
| **The house** | Her father Armand drank, and shouted, and broke things. Everyone on the street turned their radios up | Neighbours, who have never said so to Delmar: "It was Armand" | **Trey**, rumor, Act 2. Implied, never shown |
| **The no** | She got into the nursing school in Lafayette. She needed a guardian to sign. She asked her uncle. He told her family came first and to be grateful for what she had | Delmar. He has the unsigned form in his desk. He has never told anyone | **Maisie**, his own drawer, Act 3 |
| **A yes** | A young palm-reader named Zelda Pike asked what she could do, listened to the answer, and paid her on Friday in her own name | Zelda: "She was the best ticket seller we ever had" | Everyone, Zelda's route book, Act 3 |

**Why she never called.** First she was angry. Then she was ashamed about her brother. Then she had a job, and a name people used kindly, and every year the phone got heavier.

She is a nurse in Tulsa now, **Jo Hayes**, with a son.

**What Zelda did.** Josie asked her never to tell. Zelda kept the promise and let Delmar suffer. She tells herself the Dixie is a cheap lot. She parks the truck where row nine starts.

### The Route Book (Friday night)
A testimony, reversed: the sheriff in his own office, and nobody wants to win. His statements:
1. "A carny took her." (The route book: *J. Mouton, tickets, 7/17/78, left Tulsa 9/30.*)
2. "She had no reason to go." (Any layer the party found. Each one lands, and he has an answer for each: everyone was tired, everyone's daddy drank.)
3. "She'd have come to me." (**The unsigned form.** She did.)
Then Zelda dials Tulsa from the carnival payphone and holds the receiver out.

**Josie:** "Uncle Del. Everybody always wants the one reason. It wasn't one. I was seventeen, and I was tired, and I asked you, and a truck was leaving." A long breath on the line. "I'm all right. I've been all right a good while. Look after your town."

He turns Gideon's cell key over in his hand for some time.

- **Gold:** the form is found and the call is made. He arrests Tolliver himself and drives Gideon home, and says nothing, which is as close as he can come. Epilogue: "Christmas 1991. A phone rings in Tulsa. It is not heavy at all."
- **Silver:** the route book, not the form. Zelda gives him the book after the trial. He reads it in the parked cruiser.
- **Bronze:** the thread was not followed. A postcard comes in August, with a phone number and nothing else.

**Tone.** No villain in this one, not even Armand, who has been dead since 1985. Nobody gets to say "I knew it."

## 5. The finale: Saturday July 20

### 5.1 The trial (courthouse steps, 11:40)
Tolliver's defence is a testimony, and the whole town is listening. Four statements, and each needs something a different player is carrying:
1. "I never left that boat." Ma's tape against Tuesday's tape. Play both. The town has known the sound of that cane for twelve years, and *the town* hears the difference first.
2. "I couldn't cross that pier if it were on fire." The photograph.
3. "Why would I hurt that man?" The page and the register. Rev. Hattie reads the names.
4. "Then show me one thing I left behind." The red bead. Put it in the alligator's eye.

**The letters.** Any player who took an offer and kept quiet hears it read out between 2 and 3, and answers for themselves. Any who confessed or refused stand up instead. Four offers in one night.

Pruitt steps forward: "I did it." He is lying, and the party must not let him.

Tolliver sighs. He leans the cane on the rail. "Delmar. Don't." And he **walks away, fast, on his own two legs, down the courthouse steps**, while everyone he ever let hold a door watches him go.

### 5.2 "Last Call on the Bend" (the river chase, mandatory)
Every ending passes through here. What the party did earlier decides how hard it is, not whether it happens.

The *Lucky Delta Lady* has steam up. Junior Gaudet has the wheel, for cash. The parish has no boat. Remy's captain, Bo Fontaine, throws him the keys to the *Dolores Ann*: "Bring her back with the paint on."

**Nobody can do this alone, because nobody can see enough.** Fog, five stretches of river, a view for each player:
| Station | Sees | Must say |
|---|---|---|
| **Remy, wheel and throttle** | The gauges and four big buttons: port, starboard, slow, full. No river | Nothing. He needs to be told |
| **Delphine, the bow** | Percy, walking on the water ahead. He calls the channel as trivia: "Fun fact: Vermont. How many years?" Even is port, odd is starboard | The answer |
| **Maisie, the searchlight** | Snags, for three seconds each, on the side she is pointing at | "Stump, left!" |
| **Trey, the radio** | Barge traffic, by handle. The people he was kind to at the bait shop answer him | "Hold. Hold. Now" |
Hits cost **paint**, from ten down. At zero the tug is bare metal and still floating. There is no failing it: a bad run is a funnier story and a different last line from Captain Fontaine. With fewer players the river waits for each call.

**Help you earned:** befriend the CB regulars and barges give way. Confess the Offers and Ma shouts what is wrong with her own boat. Play the "keep" speech over the loudhailer (he calls her steamer "a toy") and Junior eases off. If Percy was told the truth back in Act 1, he does not hesitate.

### 5.3 Freedmen's Bar
Every chart from 1870 to 1950 calls the sandbar **Freedmen's Bar**. Percy steers them all to it. The steamer goes up on the bar and stays there, on the land the forgery was supposed to have erased.

Tolliver orders Pruitt to say he did it. Pruitt sits down on the deck and lights a cigarette. "Mr. Tolliver taught me to read when I was thirty-one. I figured I'd never be done paying for that." Then, to the sheriff: "He taught me to walk like him, too. **Took a week.** Said it was a joke, for the roast."

A week. That is what makes it murder, and everyone on the sandbar understands it at the same time.

Tolliver wades for the bank. The sheriff is standing on it. "I kept this town alive, Delmar." Mouton: "That's what I told myself." Cuffs, with unsteady hands.

### 5.4 Founders' Day dusk
The town gathers at the monument. Mayor Fontenot reads the first page of the stolen archive records aloud. Rev. Hattie reads names from the Free Hope register. The Hanging Oak's sanded plaque is restored with Mamselle Odile's name. Gideon rides at the head of the parade in Tolliver's confiscated golf cart, which Pike's Pageant bought at the sheriff's auction. Sarge wears his ribbons.

**Percy goes.** The ghost's name returns. He holds up the index card from the cold open and asks each townie the question on it: "In what year was St. Jude's Bend founded?"
- Remy: "1841. It's on the sign."
- Maisie: "1841. The paper's been wrong before."
- Trey: "1867, if you ask anyone on the Low Ground."
- Delphine: "Longer ago than anybody wrote down."
Percy: "Fun fact: you're all right. That's what makes it a town." He turns the card over. On the back, in his own hand, from 1983: "Which one? There were two." He hands it to Delphine. His sister Claire is standing right beside him and cannot see him. Delphine tells her what he says, word for word, including the one about Vermont, and Claire laughs, and that is the last thing he hears. Claire takes the shoebox home to Lafayette. The front card goes into the new time capsule, sealed at sunset.

**As built (E3.13).** That is the gold version. With `won_silver` his name comes back and he asks the question, and then he has papers to grade; nobody turns the card over. With neither, he does not remember his name, and he does not ask it in front of a crowd: "It isn't a quiz. It's homework. Take your time." (Robert) It is Claire who turns the card over and puts it in the capsule, because it is a real card out of her box and Percy cannot hand anybody anything. The golf cart is evidence, on its way across the Square to the jail (Robert); the auction, and Pike's Pageant, come in the epilogue.

### 5.5 Safety nets
Everything works for one to four players: stations nobody holds wait for a swap, a disconnected player is skipped, every wait times out, and the skip vote works on every cutscene.

## 6. Epilogue cards
Shared opening cards, then the tier cards. Keep each card to two lines.
- "July 1991. The Louisiana Riverboat Gaming Act takes effect. The state's first licensed boats won't open until 1993."
- "B.J. Tolliver is held without bail. The Plant's discharge ledger goes to the state environmental regulators."
- "Doc Boudreaux surrenders his license and testifies. The death certificate is amended."
- "Deputy Hebert resigns. Wendell Aucoin resigns from the Police Jury."
- "Ma Gaudet turns state's evidence. The *Lucky Delta Lady* is seized and sold at auction." (Gold only: "By 1994 she is a hot-dog stand in Lake Charles. She still smells.")
- "Magnolia Rest's library goes to the Free Hope archive. Tad Beaumont-Clarke keeps his mother's piano."

**Bronze:** the sheriff makes the arrest because the crowd leaves him no choice; the postcard in the mailbox. The chase happens and the arrest is made on the sandbar. The condemnation vote is tabled, not voided. Percy goes, but the ghost's card question is never answered.
**Silver** (page and photograph both found)**:** the condemnation is voided and the tax-sale notices are pulled. The route book scene in the cruiser. The ghost's name returns but his goodbye is short.
**Gold** (also the register, the Offers settled and the form found)**:** a judge enjoins the tax sales and orders the 1867 act of sale entered in the record. The Clerk of Court records the minute-book page. Rev. Hattie's congregation is deeded the church lot. The sheriff's phone call to Tulsa. Percy's full goodbye.

## 7. Townie closure
- **Remy:** Cap'n Fontaine offers him a pilot apprenticeship.
- **Maisie:** her story runs on the *Picayune*'s front page and the wire picks it up. The ad pages that Tolliver threatened are the first to come back.
- **Trey:** the Plant lease goes with its landlord. He buys the bait-shop lot at the tax sale for the back taxes.
- **Delphine:** she stops hiding it. Mama Odalie makes her a partner.

## 8. Loose-ends ledger
| Thread | Closed by | Where | On screen (E3.13; `epilogue` cards count from 0) |
|---|---|---|---|
| Who killed Percy | The trial and the river | 5.1-5.3 | `pruitt_tells`, and the exchange on the bar (`bank_wades`, `bank_waits`, `bank_door`) |
| Gideon's innocence | Garnet eye, Fabres' alibi, wallet, boot size | 1, 5.1 | the `trial` talk (`fits`, `boards`, `carrying`). He drives in `slow_parade` |
| Gideon's roughing | Interruptible window, the sheriff's arc | 3 | `back_room`; `front_seat` with `josie_called`; `sealed`: who takes him home |
| Josie | Five partial reasons, the unsigned form, the phone call | 4 | `tulsa` or `black_book`; `epilogue` cards 14 and 15, by `josie_called`, `josie_book` or neither |
| Tim Mouton, the little brother | Grown, works at the Plant, on Trey's bowling team. In Gold he gets the second phone call | 4 | `epilogue` card 15. The second call goes by `josie_called`, not by gold (E3.13's card) |
| The Offers | Confessed, refused, or read out loud | 5.1 | the `letters` talk; a card line of its own for each townie who took one |
| The four witnesses | Honest and wrong; the tape clears them | 5.1 | `trial_tapes` |
| Percy's quiz show | The VHS, and the back of the card | 5.4 | `quiz_show`, `the_question`; the back of the card in `other_side` (gold only). Otherwise it is in the capsule with nobody having looked |
| Sheriff's arc | He learns he was one of the reasons; arrests Tolliver; drives Gideon home | 4, 5.3 | `route_book`, the arrest on the bar, `slow_parade`, `sealed`, `epilogue` 14 |
| Free Hope land | Minute-book page, register, court order (tiered) | 6 | `epilogue` 12 and 13, three versions |
| Police Jury condemnation | Voided (Silver/Gold), tabled (Bronze) | 6 | `epilogue` 12: tabled, voided, or (gold) stopped by a judge |
| Tolliver's plant discharge | Ledger to state regulators | 6 | `page_one`, or the bottom of the box in `wrong_box`; `epilogue` 7, by `mayor_told` |
| Tolliver's "limp" | Dents, photograph, he walks away at the trial | 2, 5.1 | `make_him_run`, `he_walks`, and his "hip" in `epilogue` 1 |
| Pruitt | "Took a week." Turns state's evidence | 5.3 | `pruitt_tells`; he writes it down in `walk_back`; `epilogue` 2 |
| Ma Gaudet and the boat | Turns state's evidence; boat seized | 5.2, 6 | `epilogue` 3 |
| Junior and Boo Gaudet | Boo testifies; Junior eases off at the helm | 5.2 | the river; `epilogue` 4 |
| Doc Boudreaux | Surrenders license | 6 | `epilogue` 5 |
| Deputy Hebert | Resigns | 6 | `epilogue` 6 |
| Wendell Aucoin | Resigns | 6 | `epilogue` 6 |
| Mayor Fontenot | Reads the stolen records; plaque restored | 5.4 | `page_one` or `wrong_box`; `epilogue` 8 |
| Hanging Oak plaque | Restored with Odile's name | 5.4 | the end of `page_one` or `wrong_box`; the oak in `founders_dusk`; in bronze in `epilogue` 8 |
| Tad and Magnolia Rest | Library donated; piano kept | 6 | `epilogue` 10 |
| General Beaumont's ghost | Humiliated by the minute book; reads the register nightly | 5.4 | `epilogue` 11. Delphine sees him; the others see that the page has been turned |
| Percy's ghost | Name returns; goodbye; card in the capsule | 5.4 | `shoebox` to `sealed`. With neither flag his name does not come back |
| Claire Landry | Takes the shoebox home; laughs at Vermont | 5.4 | `shoebox` to `sealed`; `epilogue` 17. **Struck out unless gold:** the laugh at Vermont |
| Zelda | Tells the sheriff the truth | 4 | `route_book`; at sunset she wants the cart; `epilogue` 16. **Struck out if nobody asks her:** then she sends a postcard, `epilogue` 14 |
| Sarge | Grand marshal of the parade; ribbons on | 5.4 | `slow_parade`. He walks next to it, not in front, and says so |
| Dale and Celestine Fabre | Alibi; DEQ inspects the pipeline; the sign repainted | 9 | `epilogue` 9 |
| Rev. Hattie | The register is read aloud | 5.4 | `the_names`. **Struck out without `register_open`:** the town has not been shown the book, so in `church_at_ten` she asks them to come and hear it |
| Mama Odalie | Delphine becomes a partner | 7 | `epilogue` 21 |
| Dixie Drive-In kids | Their HQ; the finale returns them there | 5.4 | `epilogue` 22, and then they are standing in it |
| Founders' Day | Held, with new meaning | 5.4 | `walk_back`, `slow_parade`, `founders_dusk` |
| Time capsule | Sealed with Percy's card | 5.4 | `sealed` |

## 9. The invented nation: Latanier
The family's people are the **Latanier** (lah-tahn-YAY). It is what the French called them, for the palmetto on their roofs, and they kept it. They have an older name of their own. Celestine says that it exists and nobody in town ever asked for it; the game never says the word, so never invent one. The town says "Indians." Backstage the Latanier are a family running the only tourist business the highway left them.

- **The name.** Chosen by Robert in December 2026, in place of an earlier placeholder. The nation is invented; the word is real Louisiana French for the palmetto. A web search found no tribe, band or nation called Latanier. Real peoples did build with palmetto, the Houma above all, so do not borrow anything else of theirs. Louisiana's four federally recognized tribes are the Chitimacha, Coushatta, Jena Choctaw and Tunica-Biloxi. Absence in a search is not proof, so get a sensitivity read from someone in a Louisiana Native community before release.
- **The attraction.** Chief Blue Heron's Authentic Indian Village was built in 1958 by a motor-court owner who hired local families to dress up. The Fabres bought it in 1979 for a dollar and a mortgage. Celestine's late husband played "Chief Blue Heron" for thirty-three years because it paid.
- **The family.** Celestine Fabre, an elder, runs the gift shop and keeps the TV on. Her grandson Dale, a Gulf War reservist home since March, fishes the pier at night.
- **The grievance.** The Plant's chemical pipeline crosses their woods and their burial ground under an easement the Police Jury granted without asking.
- **Epilogue.** The state environmental regulators inspect the pipeline. Celestine repaints the sign with LATANIER beneath "Blue Heron." The gift shop stays open because it pays. The plywood teepee becomes a storage shed for the survey equipment.

## 10. Still open
1. The **Latanier** family needs a sensitivity read before release (section 9).
2. Nothing else. All three questions from the last round are settled.
