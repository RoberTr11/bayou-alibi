# FACTS: settled while building Act 2

Search this for the person or place you are writing about; no need to read it through. It holds only what `docs/GAME_DESIGN.md` and `docs/ENDGAME.md` do not say. The exact words are in `data/`, and **the data wins**.

**(Robert)** marks a decision of his. The rest was invented while building a card. Add yours under the person or place, one line each.

## Still secret until Act 3
Nothing in Act 2 may say these:
- Whose walk is on Ma's tape, or that Tolliver taught it to Pruitt. `wrong_walk` only says it is not Tolliver's.
- The page, the photograph, and that the red bead is a garnet. The jeweller's loupe and Odalie's partnership wait too.
- Zelda and Josie: the route book, Tulsa, "Jo Hayes", the phone call.

## People
- **Percy, the Green Ghost.** (Robert) He remembers the invitation. On a Friday he took a paper to a man, to give him the chance to put it right. "Sunday week, nine o'clock, the old pier. Come alone. We'll fix it quietly." He can hear the voice; he cannot see the face, and he does not name the man.
- Told he was dead in Act 1 (`percy_told`), Percy is already formal about it. Not told, he works it out in Act 2 ("You might have said") and still does not know his name. Either way he says no more fun facts until Saturday, and the one about Vermont "keeps" for the finale. See "Dusk".
- **Wendell Aucoin.** (Robert) He left the plate at the cabin door on Sunday, then brought it back. It sits untouched on the filing cabinet in his office. Tolliver's offer to Trey and Wendell's testimony are both true as written.
- **Wendell, after.** He put the party on the agenda as item one and a half, in pencil, because he wanted somebody to say it. He voted yes, last.
- **Lyle Pruitt.** At seven on Monday morning he bought two tins of rope salve, exact change, left-handed. His own hands had no marks.
- **Sheriff Mouton on Wednesday.** He takes every July 17 off, and this year he went in. After the back room (`back_room_done`) he leaves the jail for row nine, and he is back at his desk once `jury_signed` is set. If nobody opens the back room door before signing, he never goes. The truck is his own, a blue pickup. He brings two bottles of root beer and opens neither.
- **Sheriff Mouton, after the back room.** Interrupted, he was left standing with his hand up, and put it down; later the back room key hangs on a nail where anybody can see it. Not interrupted, he bandaged Gideon himself, and Gideon bent down so he could reach and said thank you; later Gideon gave him back his coffee. He never says what he did.
- **Sheriff Mouton on Josie.** She did his taxes at fifteen and found him forty dollars. The night she went he was out on the Plant road with a wreck. He knocked on every door, and says only that nobody saw her go. She used to say the row nine speaker was trying to remember the song. He does not mention the form.
- **Gideon.** At the Fabres' from six on Sunday until before light on Monday, so his wagon was empty all night. He wears seventeens.
- **Zelda.** At the Drive-In in Act 1 only; behind the carnival lot from Act 2. At 5:35 on Monday she heard boots on Gideon's step, took them for his, and did not look. She says only that she played this town once, with another show.
- **Mama Odalie.** A widow. She has known what Delphine can do since Delphine's first day, two years ago. A pharmacy college turned her down in 1952. She paid off her building in 1971, so Tolliver holds nothing over her. She never tells who buys what; she only agrees when shown `rope_burn`. Trey keeps bait in her cooler.
- **Ma Gaudet.** She reset the safe on Monday: Boo's birthday, Junior's birthday, "and a dollar, for the coffee". The dollar is Percy's. She has not noticed that Delphine took the SUNDAY tape and left a blank.
- **Junior Gaudet.** Keeps a captain's hat in the pilothouse and looks after the wheel. He takes the helm in Act 3.
- **Boo Gaudet.** Walks rounds by day and sits down to lunch at the gangway, on the bank side. Only Maisie sees that, on the deck plan.

## Places and things
- **The reviewing stand.** The sound man left his tape deck under the steps with Tuesday's tape in it. It has Tolliver's walk, and "Morning, General." From Act 2, Maisie can copy it if she missed him on the day.
- **The pilothouse** stands on legs over the river side, above the skiff, with its window propped open.
- **The Police Jury office** is on Plant Row. The Riverfront Renewal map marks the Low Ground VACANT and is stamped APPROVED, JULY 18, before Thursday's vote.
- **The print on Gideon's step** is about an eleven, in wet stone dust that set hard. An echo there has one big man, alone, saying "Nothing against you" to the empty bunk. No clue names him.
- **The ghost-ear charm** lets nobody new hear ghosts. It helps Delphine pick one voice when many talk at once. At Ma's safe it only saves a guess.
- **The name Latanier.** (Robert) What the French called the Fabres' people, for the palmetto on their roofs. Spoken once, in `data/talks/celestine_porch.json`. There is an older word, and nobody has asked for it. Robert decided against a sensitivity read (December 29, 2026).

## Thursday night, the Police Jury
- **The way in.** (Robert) Somebody hears Wendell out about Sunday, then asks him to speak. Signing sets `jury_signed` and makes it Thursday night. All of Act 2 stays open, before and after.
- **The loss.** Whatever the party has, a woman in the second row asks how, "not unkindly". `jury_said` keeps their answer: `ran`, `xray`, `ask` or `dunno`. The Low Ground is condemned, seven to nothing. `jury_lost` marks it.
- **Tolliver** said the party was grieving and that he would not hear a word against them. Pruitt stood behind the last row, and nobody mentioned him.
- **The second ballot** is `act2_walker`: `tolliver`, `boo`, `wendell` or `pruitt`. (Robert) Friday's paper prints the answer, right or wrong, then `headline_friday` ends by opening Act 3.

## Friday
- **How it opens.** `headline_friday` sets act 3 and plays `act3_open`. A save that finished Episode 2 before Act 3 existed has `episode_over`; walking into the Square or the Drive-In clears it and does the same. The last beat of `epilogue` sets `episode_over` again, in act 3. Anything that reads it to mean the end must also ask for act 3, so an old Episode 2 save still opens.
- **Who has read the paper.** Sarge (four answers), Tad, Ma and Wendell (two each). Any one of them sets `friday_heard`, the first goal of the day.
- **The night before.** Doc and Dale stood at the back. Dale would still say where Gideon was, and would wear a tie. The Jury went to Ma's afterwards and she charged them for the bread. Wendell snapped his pencils.
- **Sheriff Mouton** reads Gideon the whole paper now, with the weather. He says only "They tell me you spoke well."
- **The Low Ground** sweeps its front steps. The notices go on the doors by dark.
- **The sign on the Gem** still has its R. Trey owes a screw ten dollars.
- **Claire Landry** is at the Drive-In all Friday and stays through Saturday, at the motel (the sign says VACENCY). She read the obituary. She never asked her brother which two. Percy corrected her wedding invitations after they had gone out. After the tape starts she never says his name, because he can hear her.
- **The quiz tape** (`quiz_shown`). It starts after the introductions, and the hole in the screen covers his name card. The station's board said ST. JUDES BEND, and he wrote to them about the apostrophe. Everybody there gets the note `corrected_things`.
- **The projector** belongs to the Knights of Columbus and is for Saints games. Wendell has the only key. He wheeled it out for Claire himself, spent an hour lining up the colors, and has told nobody. Trey works it out.
- **Percy at the Drive-In.** He comes when the tape starts and leaves the cemetery until Delphine says good night (`percy_home`). Told: he knows Claire, and asks Delphine to say nothing to her yet, because he wants to get it right. She used to ring on Sundays at six. He looked it up again afterwards, and he was right both times. Not told: he thinks he was the funniest one there, asks what his name is, and does not get it. He does not know Claire. He goes around her on tiptoe.
- **The rehearsal.** Tolliver and Pruitt are at the reviewing stand all Friday, with a golf cart, until he runs (`tolliver_ran`). He does the three steps over and over, resting on each. Everybody else is out on the levee road, lined up behind the band. Tad is still in the Square, practicing being looked at with his eyes shut.
- **Make Him Run.** Remy's hive is a small fourth one from behind Tad's three, and it goes by the steps as "decoration" (`hive_set`). Delphine's lure is lemongrass, sugar and candle wax, wiped on the microphone against "germs" (`lure_set`). Maisie shoots from behind the newspaper box. He ran without his cane, with his hat in his hand, then came back and limped the whole way to fetch it. He does not know there is a picture. Only the party saw, and the bees went home.
- **The photograph** is `running_photo`, in Maisie's notebook only, until she pins it. The Polaroid is empty now.
- **The inscription** is in bronze letters on the side of the monument toward the bank, so nobody at the reviewing stand can see it: ERECTED 1891. ST. JUDE'S BEND NEVER FORGETS IT'S OWN. Pruitt was on the right side, and his highest chisel mark is four inches too low.
- **The page** (`page_found`, and the note `minute_page`). Percy took out the second apostrophe, put the page behind it in wax paper, and set it back with candle wax, wiped smooth. Remy has the apostrophe in his shirt pocket, so the monument says ITS OWN now. Nobody has said who hid it. Whoever was standing there has the note; the rest get it from the board.
- **The act of sale** is dated April 6, 1867: the Low Ground, paid in full. The page does not say who sold it or for how much. The General's diary is ten months later.
- **The eight buyers**, in order, the same in the page and the register: Hester Washington, Isaac Moss, Celeste Batiste, Antoine Narcisse, Lucinda Carter, Ambrose Joseph, Viney Reed, Solomon Hill. Hester Washington signed for herself; the other seven made an X, and the notary wrote their names. She is Trey's great-great-grandmother, outside the wall at St. Jude. Invented; the sensitivity read is still to do.
- **Free Hope** is down a footpath by the old oak in the Square. The town never put up a sign; the one there is painted by hand. Before Friday a lady in a folding chair turns people back.
- **The notices** are on every door, on silver tape, thirty days, addressed to "Occupants, Vacant Tract". Trey's auntie has the yellow house. She taught at the school, still has the key, and won't take her notice down.
- **The church** is the third on the spot: 1867, 1904, 1923, all on the same cornerstone. Wind took the first. The second burned in 1922, and the sheriff of the day wrote "wiring". It had lamps. The soot side of the stone is set facing out.
- **The bell** hung at Magnolia Rest and rang at four in the morning to start the field. Free Hope bought it in 1868 for forty dollars, and rings it at ten. It is rung for Sundays, buryings and high water, and it rang all night in 1927.
- **Free Hope School**, 1926 to 1969. The word COLORED has been planed off the sign by hand. A judge opened the school across town, the parish shut this one, and nine teachers got letters. One was Rev. Hattie's mother.
- **On the porch:** Viola Carter (eighty-one), Curtis Joseph, the two Reed sisters, Lonnie Hill. Five of the eleven; the other six were at work. CARTER, REED, HILL and JOSEPH are on the mailboxes.
- **Rev. Hattie Moss** sells Friday plates, $3.50, for the light bill. The Plant takes twenty-six every week, and on this Friday it called to say four. In May she told Percy the register was put away. He told her there was a comma on her sign that didn't need to be there, and she painted it out.
- **The register** (`register_open`, and the note `free_hope_register`). It was in the church until Thursday night, and then in the trunk of her car, under the spare, in a choir robe. The first page: "April 7, 1867. Met this day on our own ground." That is a Sunday, the day after the act of sale. The same eight, in the same order, and the X's match.
- **Reading it out.** She says no. Two things would have to be true first: she has knocked on every door on the road and they told her yes, and he is standing outdoors, in front of people, with no chair.
- **Isaac Moss.** (Robert) Her finger stops at his name and then goes on. Whether he is her family stays unsaid, for good. No later card answers it.
- **The loupe.** Odalie keeps it in a drawer on a brown ribbon. In a bad month people leave her a ring instead of money. She writes down what it looks like up close, so they know the same one is going home. No ring is in the drawer this week. It is a loan, and she does not mind if it never comes back.
- **The red bead, up close** (`stone_seen`, and the note `cut_garnet`). No hole, cut in flat faces all the way around, like a garnet in a ring, and a line of old silver along one edge. Only whoever looked has the note until it is pinned. The bag never left the sheriff's tray, and he does not know anybody looked.
- **The bank window** (`window_seen`, and Maisie's note `bank_eyes`). The ribbon cutting, March, with a Founders' Day bow on the frame. The alligator is looking at the camera: two eyes, the same red. On Friday Delphine still says the sun only likes the one. Nobody has said the stone came out of the cane; that waits for the trial.
- **Mayor Lucille Fontenot** is sixty, and stands under the old oak all Friday with a clipboard. She has tried to spoil Founders' Day in small ways (the ice for the wrong day, the chairs to the wrong church, the worst band in the parish), and people keep kindly putting it right. She goes into the courthouse to telephone once the hive and the lure are both in place, so she is not in the Square when Tolliver runs, and she comes back after.
- **Her Sunday.** At nine she was up a ladder in the courthouse archive with a flashlight in her teeth. The night man held it, and thinks she was after bunting. She signed the box out: 9:20 p.m., one box, L. Fontenot. Trey has the night man, Maisie has the sheet.
- **Mamselle Odile Fontenot** is her great-great-grandmother. She had a daughter, and never married. In 1858 some men wanted her land, and said she was a witch. Nobody has said who the men were. The school taught that she had moved to Mobile.
- **The plaque** went up in 1941, for the hundredth. The Mayor's mother ordered it. It was up nine days before somebody sanded it, and nobody was ever asked. Her mother made the town leave it there, blank.
- **The box marked BUNTING** (`mayor_told`, and the note `mayor_box`). A brown book, 1841, the town's first records, and page one is who was already here: "Mlle. Odile Fontenot. One house, one oak. Not for sale." The Square is her yard. Under it, a green ledger nobody expected: PLANT DISCHARGE, POLICE JURY COPY, a line for every night, in gallons, every page stamped RECEIVED. The Mayor keeps the box. She will read page one at dusk on Saturday, and she wants the ledger to go to "somebody with a laboratory".
- **The unsigned form** (`form_found`, and Maisie's note `unsigned_form`). A school of nursing in Lafayette, fall of 1978. Josie wrote "Uncle Del" in pencil where it says parent or guardian. It is under the tax forms in his bottom left drawer. She brought her own pen, and took it home again. That was nine days before she left. He meant to let her be mad a while and then sign it. He takes it out every July. After the call he signs it, and it lies in the open drawer.
- **The route book** (`book_given`, and the note `route_book`). Zelda's black date book for 1978. From the week Josie joined, the sums are in Josie's hand, with the ones carried at the bottom. That is how her uncle knows it is true. Zelda gives it up for `josie_reasons` or the form. She keeps the book itself, and he can have it "when this is over".
- **Alexandria.** Four days after Josie left, he caught up with the show and asked had they seen a girl who'd been taken. Zelda said, "No, sir." It was true, and she has been over it ever since.
- **Jo Hayes** has a boy; nobody has said his name or his age. Zelda has her number by heart. She would dial it if he asked her himself, and he had never asked anybody whether Josie was living.
- **The call** (`josie_called`). From a payphone on the light pole behind the tent, hooked up on Friday. He says "Yes, ma'am." Then he gives her Tim's number on Plant Row, from memory. Tim has been by to see him since. Gideon is still in the cell.
- **The order of exercises** (`order_read`). On the courthouse wall in the Square. The parade forms at nine, Tolliver speaks at eleven-thirty, and "11:40. Public comment" is in pencil, Wendell's. Signing it sets `saturday`, and Friday is over for everybody.
- All of Free Hope is invented, on the pattern of real places. The sensitivity read is still to do.
- **Lyle Pruitt** fishes for sac-a-lait with little crickets, and draws the river bottom very well. He had never told anybody about his stump. He had his back turned, and saw nothing.
- **Delphine's ticket** is dated Thursday, but Tolliver no longer says so out loud, because a party can take it later than that.

## Saturday, the trial
July 20, 1991, the courthouse steps, 11:40. Every party gets from here to the river.
- **He makes four statements**: the boat, the pier, why, and the cane. Each has a piece that breaks it, and somebody from town who gets halfway without it. Either way it goes on.
- **Who carries what.** Delphine plays the tapes, Maisie passes the picture down the front row, Trey reads the page, Remy fits the stone. If nobody is playing them, anybody can say so for them.
- **The bees.** The town had been told he stood up for bees. The woman from Thursday works it out in her chair: "Well, baby. That's how."
- **The register.** Rev. Hattie knocked on every door on the road until ten on Friday night, and they told her yes. She reads it only if the party has seen it. Isaac Moss is one of eight names, and nobody remarks on it.
- **The letters.** Each townie who took his money and never told has it read out, and answers for themselves. Those who told their friends stand up before he can. So on Saturday the town does hear it, from him or from them. Nobody holds it against them: twenty-two other hands go up.
- **The red stone** came out of the cane. If Remy fitted it, the cane has both its eyes again. If not, it still has one, and the sheriff has the stone in his hand. Gideon found it between the boards of the pier.
- **Lyle Pruitt** says "I did it." He is asked what Percy was carrying, and says his hat. Gideon says it was cards, all in the water with him. Nobody lets Pruitt have it. That Tolliver taught him the walk, and "Took a week", are still unsaid until the sandbar.
- **He walks** (`trial_done`). He leans the cane on the rail, says "Delmar. Don't," and goes down the steps on his own two legs. Pruitt follows him. The cane is still on the rail. The steamer has steam up at the landing.
- **The result** is `won_silver` (the picture and the page) and `won_gold` (those, the register, the call to Josie, and nobody still keeping quiet). Asking him for time does not count as keeping quiet. Players are never told.

## The river
Saturday, about noon. `aboard` from the moment they cast off, `river_run` once they are down it.
- **Captain Bo Fontaine** owns the *Dolores Ann* and is Remy's captain. He says very little, wears rubber boots, and came to the parade with a chair he never unfolded. He had never let Remy hold the keys. He throws them to Remy whoever asks.
- **The *Dolores Ann*** is a red tug, thirty years old. Remy gave her two coats in April, with a brush. Captain Fontaine has been meaning to strip her since 1974.
- **The fog** came up at noon in July, which nobody has ever seen. Delphine says it isn't all fog. It leaves all at once.
- **Percy** says "fun fact" once, for the Vermont question. It is the first in days, and there are no more until dusk. He walks the whole way ahead of them and ends up standing in front of the steamer, with dry shoes.
- **His answers:** Vermont 14 (January 1777 to March 1791); stripes 13 (4 U.S.C. 1, and the law since 1818); 1841 to 1867, 26; the sheriff and Josie 13 (1978 to 1991); the supper table 0. If `josie_called`, he asks how many numbers you dial to call another state instead: 11, counting the 1. All true in July 1991. The crawfish question (8) was left out, because five questions fill the five stretches.
- **Help they earned:** `percy_told`; `cb_1033` (eleven of the regulars drove out to mile marker forty for the fake call, and found out later it was for Gideon); any `offer_<townie>` on the board (Ma, at the landing: the back wheel has been throwing boards since Easter); `tolliver_met` and the note `limp_tape`, in anybody's notebook (Tuesday's tape over the loudhailer: "Everything else is weather"). The last two were settled by Robert. He never calls the boat a toy.
- **Junior Gaudet** has the steamer's wheel, for cash, and is sorry about it. If he hears the tape he eases off.
- **At the end** the *Lucky Delta Lady* has stopped with her wheel still turning. Nobody has said why, or named the bar, until they step off. Captain Fontaine and the sheriff are on the bank, by the cruiser. The party is on the deck of the tug.

## Freedmen's Bar
Saturday, early afternoon. `on_bar` from the moment they step off the tug, `week_said` once Pruitt has told it, `arrested` once it is done.
- **The bar** is on every chart from 1870 to 1950. The new ones only say SHOAL. The chart in the *Dolores Ann* is from 1931. Captain Fontaine's grandfather called it Freedmen's. Trey's auntie always said it was theirs, and he had never stood on it.
- **Lyle Pruitt** is ordered to say he did it (told, not quoted). At the trial it was his own idea. This time he sits down without being told (`pruitt_sat`) and lights a cigarette. "Mr. Tolliver taught me to read when I was thirty-one." "He taught me to walk like him, too. Said it was a joke, for the roast." "Took a week." (Robert) The line comes last, with five seconds after it.
- **Percy** says only Delphine's line: "'Sunday week,' he told me. I thought he wanted the time to find the papers." So he knows now who it was.
- **Junior** shut off the steamer's wheel. She is still on the bar, for good or until high water.
- **Tolliver** says one thing, "I kept this town alive, Delmar," and the sheriff says one thing back. He wades without a limp. His hat came off and is still floating. The cane is still on the courthouse rail.
- **The town** (Robert) walked down the levee road from the courthouse, a mile and a half, in all three endings. With `won_gold` the sheriff wades in to meet him; with `won_silver` he waits on the bank. With neither, the town gets there first, and the man who had his arm out at the courthouse opens the back door of the cruiser and holds it. Nobody shouts.
- **Afterwards goes by Josie, not by the result.** `josie_called`: the sheriff gives Gideon back his bag, without the red stone, and the front seat, and cannot say it. `josie_book`: Zelda gives him the black book, to keep, and he reads it in the front of the cruiser. Neither: she still has it. He has not asked her for the number.
- **Nobody has driven anywhere yet.** Tolliver is in the back of the cruiser. The road is full of people.

## Dusk
Saturday, sunset. In order: `homeward` (the tug), `dusk_begun`, `cart_key`, `parade_done`, `page_called`, `names_read`, `box_given`, `percy_gone`, `episode_over`.
- **`founders_dusk`** is a place of its own, not the Square, because the Square is still full of Friday.
- **The walk back.** The town walks behind the cruiser. Tolliver gets the cell Gideon had. Pruitt asks for a pencil. Captain Fontaine has Remy bring the tug home, and sits with his eyes shut.
- **The golf cart** (Robert) is evidence, and has to go across the Square to the jail. The sheriff gives Gideon the key: "Slowly." It never gets there. Pike's Pageant buys it in September, with the only bid.
- **Sarge** keeps his ribbons in a drawer the rest of the year. He walks next to the cart, not in front.
- **The Mayor** reads page one. With `mayor_told` she says she stole it, and holds up the green book for Monday. Without, she is caught with her foot on the box, Maisie helps her read, and nobody notices the green book until October.
- **The oak's plaque** says MAMSELLE ODILE in marker that night, and in bronze by spring. The oak stops saying her name.
- **The names.** With `register_open` they are read a second time and everybody stands. Without it the book stays in the car, and Rev. Hattie invites them to church: ten o'clock, down the footpath, bring a chair. Viola Carter is eighty-one.
- **Percy and Claire** (Robert). If nobody had told him who she is, Delphine tells him there. She tells Claire only what is true: that he never was busy on Sundays, he let it go four rings; or, untold and without his name, "He doesn't remember all of it. He's glad you came." Claire used to count the rings.
- **The card.** Percy wrote on the back in 1983, the night he got home. Players see the back only with `won_gold`. "Fun fact" twice: "You're all right," with `won_silver` or `won_gold`, and Vermont with `won_gold`.
- **Percy without either flag** (Robert) sets it as homework, and says "You may go." He never gets his name back.
- **The time capsule** is river pipe with Remy's lid, and says OPEN IN 2041. The card goes in last.
- **Afterwards.** The steamer is auctioned; with `won_gold` she is a hot-dog stand in Lake Charles by 1994. Jo Hayes hears from her brother at Christmas 1991 (`josie_called`); he asks Zelda for the number around Labor Day (`josie_book`); or a postcard comes in August. Claire goes home to Lafayette with 399 cards.
- **The end** is at the Drive-In, the same night. The R falls off the Gem. The board still takes string; the way to the Square is shut.

## What the Offers cost
Seen by anybody who looks, once `jury_signed` is set. Nothing shows for a townie who asked for time or never answered. Confessing later turns the gift into the cost.
- **Remy**, his mother's house on Plant Row. Taken: a new roof, and half a bundle of shingles by the step with a slip that says PAID. Refused: the tarp is gone, UNSIGHTLY MATERIALS REMOVED, and four bricks in a row on the porch.
- **Maisie**, the newspaper box in the Square, outside the bait shop. Taken: "Miss Dupree will be missed", page four. Refused: the back page, where the Savings and Loan goes, is blank. It pays for the other eleven pages.
- **Trey**, his cooler in the botanica. Taken: T. WASHINGTON, PROP., the paint still tacky. Refused: a new padlock on the bait shop, CLOSED FOR REPAIRS, and his stock in Odalie's cooler.
- **Delphine**, the botanica counter. Taken: a one-way ticket to New Orleans for Thursday, not punched. She did not go. Refused: two paper sacks nobody has come for.
- **(Robert)** The town never says who accepted. Every line has an innocent reading, and the townie's own line dodges, because everybody nearby hears it.
