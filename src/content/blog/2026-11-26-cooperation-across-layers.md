---
title: "Cooperation Across Layers: The Prisoner's Dilemma on Grids, Coupled Networks and Multiplexes"
summary: "Who you play with matters as much as how you play. Simulating the Prisoner's Dilemma on one grid, on two coupled grids, and on several layers at once, following the network-reciprocity research."
date: 2026-11-26
image: /img/multilayer_banner.png
thumb: /img/thumbs/cooperation-across-layers.png
---

![Cooperators (yellow) and defectors (purple) after 1,000 steps: one grid on the left, one of two coupled grids on the right](/img/multilayer_banner.png)

Most advice about cooperation is about how to behave: be kind, forgive a little, don't hold grudges. This post is about something a player has much less say over: who they happen to be standing next to. I took the simplest players I could think of, ones that can only cooperate, defect, and copy a neighbour who did better, and changed nothing but the shape of their world. That turned out to be enough to decide whether cooperation survives.

The first two posts in this series ([part 1](/blog/2024-01-20-cooperative-strategies), [part 2](/blog/2026-11-26-noise-forgiveness-extortion)) had everyone meet everyone. In a tournament every strategy plays every other, and in the replicator equation each strategy meets the whole population in proportion to its share. Real life is lumpier. We mostly deal with neighbours, coworkers and family, and we belong to several of those circles at once.

Part 1 listed a **multi-layer cooperative network simulation** as a next step. This post builds one, in three stages that follow the research: one grid, two coupled grids, and the same people on several grids at once.

### Key Takeaways

+ **Clumping keeps cooperators alive, but only just.** On one grid, cooperators survive by clustering together, and a 4% bonus for defecting (b = 1.04) is still enough to wipe them out
+ **A second circle changes the outcome.** When a player's success also counts how its counterpart is doing on a second grid, cooperation lasts further. With a strong tie (α = 0.8) it survives to b = 1.24, about seven times further above 1 than on one grid
+ **One tie is enough.** That coupling is a single tie per player: each counts how one other player is doing as part of its own success, and nothing else differs from the single grid
+ **More circles, more cooperation.** With the same players on three grids at once, about two thirds still cooperate at b = 1.10, where a single grid has none left
+ **The players never got smarter.** They can't remember, forgive or plan. Everything above comes from how the networks are wired together
+ **It's a sketch, not a proof.** The grids are small. Every point is an average of three to ten runs, and near a tipping point the runs still disagree (two layers at b = 1.10 came out anywhere from 2% to 49%). The papers this follows use bigger systems and somewhat different rules

### The Setup

Everything here uses the same small game, the "weak" Prisoner's Dilemma of Nowak and May (1992). Two cooperators each get 1. A defector who meets a cooperator gets **b**, the temptation. Everything else pays 0. b has to be more than 1, or there's no dilemma: cheating a cooperator must pay better than cooperating with one. It also stays under 2, so that two cooperators together (1 + 1) still earn more than a cheat and its victim (b + 0). The bigger b is, the more defection pays.

Each player sits on a square grid and plays its four neighbours (up, down, left and right, wrapping round at the edges). Nobody has a clever strategy any more: each player simply cooperates or defects. What changes is who copies whom. After each round a player picks a random neighbour and copies its choice with a probability that rises the better that neighbour did:

```
P(copy) = 1 / (1 + exp((my_payoff - their_payoff) / K))
```

This is the Fermi rule of Szabó and Tőke (1998). K is how noisy the copying is; I use K = 0.1, the usual choice. Every grid starts half cooperators and half defectors at random, and runs for 1,500 Monte Carlo steps (about one chance to change per player per step), stopping early if every grid has become all one choice. The numbers below average the last 300 steps. The sweeps use 60 × 60 grids and repeat every point from different random starts: ten runs per point for one grid, five for the coupled grids and the layers, and three for a check near the end, 1,899 runs in all. The live pictures and the step-by-step curves use 100 × 100. The simulation is about a hundred lines of plain numpy, in the site's repository under `analysis/`, and the live pictures run the same model in the browser.

Here are the three stages as stacked layers, on a toy 12 × 12 grid, before the numbers:

<figure class="chart tool">
  <iframe src="/charts/ml_stacked.html" title="Three ways to wire the same game" loading="lazy" style="height:560px"></iframe>
  <figcaption>One grid, two coupled grids, and the same players on three layers. Drag to turn the stack, and point at or tap a player to find it, and who it plays, on every layer.</figcaption>
</figure>

### One Grid: Cooperators Survive in Clusters

In a well-mixed population a defector always out-earns a cooperator, so cooperation dies whatever b is. On a grid it doesn't, because cooperators can form clumps. A cooperator in the middle of a clump earns 4 from four cooperating neighbours. A defector on the edge can only exploit the one or two cooperators it touches. Nowak and May (1992) showed this with their spatial games, and the effect is now usually called **network reciprocity**. Ohtsuki and colleagues (2006) later boiled it down to a simple rule for many kinds of networks: cooperation can win when the benefit it gives outweighs its cost by more than the number of neighbours each player has.

<figure class="chart tool">
  <iframe src="/charts/ml_live.html" title="Two grids, live: yellow cooperates, purple defects" loading="lazy" style="height:650px"></iframe>
  <figcaption>The model, running live. It opens on two separate grids at b = 1.03. The other two buttons raise the temptation to b = 1.10 and then couple the grids (more on that below), and the sliders take it anywhere in between.</figcaption>
</figure>

At b = 1.03, the random start breaks up within ten steps, and the survivors pull together into clumps that hold their ground. But the protection only goes so far.

<figure class="chart">
  <iframe src="/charts/ml_single.html" title="One layer: cooperation against temptation" loading="lazy" style="height:430px"></iframe>
  <figcaption>Share of the grid cooperating at each temptation b. The line is the average of ten runs, the band is their range, and each dot is one run.</figcaption>
</figure>

At b = 1.00, 64% of the grid cooperates. At b = 1.03 it's 23%, at b = 1.035 it's 8%, and from b = 1.05 no run has a single cooperator left. A 5% bonus for defecting is enough to wear down every clump. Cooperation fades out steeply but smoothly, the kind of continuous transition Szabó and Tőke (1998) reported for this copying rule, and it's the baseline the next two setups try to beat.

### Two Coupled Grids: Caring About Your Other Self

Now give every player a counterpart on a second grid: the same person in a different setting, like work and home. Each grid plays its own game and strategies only spread within a grid, but a player's success now mixes both:

```
utility = (1 - α) × my_payoff + α × my_partner's_payoff_on_the_other_grid
```

α is how much the two lives are tied together. At α = 0 they're independent grids, and at α = 0.8 a player cares mostly about how its other self is doing. This follows the interdependent-network work of Wang, Szolnoki and Perc, whose utilities mix a player's own payoff with its partner's on another network. Their 2012 and 2013a papers do it for a public goods game. The closest to this post is their 2013b paper, which plays the Prisoner's Dilemma on two square grids with the same copying rule and the same K, though there only some of the players have a partner.

<figure class="chart">
  <iframe src="/charts/ml_interdependent.html" title="Two coupled layers" loading="lazy" style="height:500px"></iframe>
  <figcaption>Share cooperating on two coupled grids for every pair of temptation b and coupling α, five runs per square. The bottom row, α = 0, is two independent grids. The second view shows how closely the two grids match.</figcaption>
</figure>

The coupling stretches how far cooperation survives, and the stronger the coupling, the further:

| Coupling α | Highest b with over 5% cooperating | Cooperating at b = 1.10 |
| --- | --- | --- |
| 0 (independent) | b = 1.02 | 0% |
| 0.2 | b = 1.06 | 0% |
| 0.4 | b = 1.12 | 35% |
| 0.6 | b = 1.16 | 55% |
| 0.8 | b = 1.24 | 59% |
| 1.0 | none up to b = 1.40 | 96% |

At α = 0.8, cooperation lasts to a temptation about seven times further above 1 than on a single grid (b = 1.24 against 1.035; this sweep moves in steps of 0.02, so the finer one-grid sweep above is the fairer baseline).

The last row is an odd one. At α = 1 a player's own payoff no longer counts at all, only its partner's, so defecting can't make a player look any more worth copying. In these runs an average of 87% to 96% cooperate at every b up to 1.40. It's a different game from the rest of the post, where cheating at least pays the cheat, so I leave it out of the comparisons.

The curves below show how the coupling works. All three start the same way.

<figure class="chart">
  <iframe src="/charts/ml_over_time.html" title="Cooperation over time" loading="lazy" style="height:460px"></iframe>
  <figcaption>Share cooperating at each step (log scale) on 100 × 100 grids: the average of five runs, with their range as a band. Grey: one grid at b = 1.03 and at b = 1.10. Teal: two coupled grids at b = 1.10 with α = 0.5.</figcaption>
</figure>

At b = 1.10 a single grid collapses: 35% cooperate after one step, 8% after ten, and all five runs are empty by step 130. The coupled grids fall too, to 22% by step 14, much the same early slump as the single grid at b = 1.03. Then they recover, climbing back to 39% by step 100 and 46% by step 1,000.

Wang, Szolnoki and Perc (2013a) call this "interdependent network reciprocity", and say it needs clumps of cooperators to form in matching places on both networks. I checked for that by counting how often a player and its counterpart cooperate together (the second view of the chart above, and the third panel of the live picture). When cooperation is plentiful, the two grids look unrelated. As the temptation climbs toward the edge, the clumps line up: at α = 0.5 and b = 1.14, both partners cooperate in 11% of pairs, against the 5% that two unrelated grids would give. A cooperator inside a clump earns well, which lifts its counterpart on the other grid, and a counterpart that looks successful gets copied. The clumps that last are the ones standing opposite each other.

### Many Layers: The Same People in Several Circles

The last setup is a **multiplex**: the same players on M grids at once, shuffled so each grid gives them different neighbours. A player can cooperate on one grid and defect on another, but its fitness is its total over all of them. Gómez-Gardeñes and colleagues (2012) studied this kind of network, with random graphs for layers where I use grids, and a different copying rule. They found that adding layers costs some cooperation when the temptation is low, and keeps cooperation alive at temptations where a single network has none. (Wang, Wang, Szolnoki and Perc's 2015 colloquium reviews the whole family of games on layered networks.)

<figure class="chart">
  <iframe src="/charts/ml_multiplex.html" title="The same players on several layers" loading="lazy" style="height:500px"></iframe>
  <figcaption>Share cooperating, averaged over all layers, at each temptation b. One line per number of layers: the average of five runs, with their range as a band. The second view is the check described below.</figcaption>
</figure>

My grids agree with the second half. One layer matches the single grid above, gone by b = 1.04. Two layers keep more than 5% cooperating up to b = 1.10, three layers up to b = 1.22 and five up to b = 1.34. At b = 1.20, 22% still cooperate with three layers and 35% with five. They don't show the cost at low temptation: more layers meant more cooperation at every b I tried, from 63% on one layer at b = 1.00 to 82% on two, 89% on three and 94% on five.

At b = 1.10, cooperation goes from 0% on one layer to 20% on two and 69% on both three and five. Treat the two-layer figure with care: b = 1.10 is right at its tipping point, and the five runs landed anywhere from 2% to 49%.

Is it the total that does it? I ran two checks. A total over several layers is simply a bigger number, and bigger gaps between players make the copying less noisy, which could matter on its own. So I ran the layers again with the average payoff in place of the total (the second view of the chart above, three runs per point). The effect holds: two layers keep more than 5% cooperating up to b = 1.12, three up to b = 1.20 and five up to b = 1.24. Five layers lose some of their reach, and all three still go far past the single grid's 1.035.

The second check is who cooperates where.

<figure class="chart">
  <iframe src="/charts/ml_layers.html" title="How many layers each player cooperates on" loading="lazy" style="height:440px"></iframe>
  <figcaption>How many layers each player cooperates on, with two, three and five layers. The tick on each bar is what layers that had nothing to do with each other would give. Drag the slider to change b.</figcaption>
</figure>

Players don't sort into cooperators and defectors. At b = 1.10 with three layers, 35% cooperate on all three, 42% on two, 21% on one and 3% on none, close to what three unrelated layers would give (33%, 45%, 19% and 3%). Nearly two thirds of the players cooperate in one circle and defect in another. Gómez-Gardeñes and colleagues saw the same mixing and found it essential: when they made each player use one strategy on every layer, cooperation fell away.

So this isn't good people being rewarded everywhere. A player who does well in one circle carries that success into every circle where others might copy it, whatever it happens to be doing there. My guess at the rest, which these runs don't test: a cooperator with that kind of pull spreads cooperation around itself and earns more from it, while a defector with the same pull spreads defection and eats away at its own income.

### What I Take From It

Part 2 found that the right amount of forgiveness rescues cooperation when signals get noisy. This round finds a second rescue that has nothing to do with strategy: **structure**. The same naive players, who can only copy whoever did better, keep cooperating at temptations that wipe them out on their own, as long as their lives span more than one network and what happens in one carries over to the others.

It's tempting to read this as a picture of why community ties matter: someone who is a colleague, a neighbour and a parent at the same school has reputations in several places at once. The model is narrower than that. Nobody here has a reputation, and nobody is punished in one circle for cheating in another. The only thing that crosses between circles is how well a player is doing, and that alone was enough.

**A note on getting married.** It's a timely subject for me. The two coupled grids are about the plainest model of a marriage I know. Two people keep their own neighbours and their own games, and agree that from now on, part of how well each is doing is how well the other is doing. That's α.

That one tie was all it took. Nobody got wiser or kinder, nobody remembers, forgives or punishes, and each player counts the outcome of just one other player. At α = 0.8 that was enough for cooperation to survive a 24% bonus for defecting, where a single grid is finished by 4%. It doesn't stay between the two of them, either: a pair that cooperates props each other up, their neighbours copy what they see working, and the clumps that held were the ones standing opposite each other.

It needn't be a marriage. The model only knows α, so a close friend would do as well as a spouse: any two people who count each other's outcomes as part of their own. Two limits apply. A big enough temptation still wins (past b = 1.24 the coupled grids collapse too), and every player in these runs has such a tie, which is more than I can say for the world.

At α = 1, where only your partner's payoff counts, nearly everyone cooperates at every temptation I tried. I left that row out of the comparisons as a different game, but I'll admit it's a romantic one.

The series started as tournament strategies and ended up saying that one person whose outcome you count as your own is enough to change what survives around you.

For J ♥

### Next Steps

+ **Elinor Ostrom's design principles:** the original goal from part 1. Swap the pairwise game for a public goods game (a shared pot that multiplies contributions) and add Ostrom's (1990) monitoring and graduated sanctions on one layer, to see whether rules on one network protect commons on another
+ **Growing networks:** Li and Sun (2021) let a multilayer network grow as new players join, closer to how real communities form
+ **Uneven networks:** real social networks have hubs. Santos and Pacheco (2005) found that scale-free networks, where a few players have many links, favour cooperation on their own
+ **Smarter players on the layers:** put part 2's Generous Tit For Tat on the coupled grids, so forgiveness and structure work together

### Credits

Simulations, charts and number-checking by Claude, Anthropic's AI. It cooperated on every round of this post, though in fairness nobody offered it a temptation payoff, so I can't say what happens above b = 1. The charts are drawn with Observable Plot and D3, and the stacked-layer pictures with a small drawing library written for this post, because I couldn't find a maintained one for the browser.

### Papers Referenced

Gómez-Gardeñes, J., Reinares, I., Arenas, A., & Floría, L. M. (2012). Evolution of cooperation in multiplex networks. *Scientific Reports, 2*, 620. https://doi.org/10.1038/srep00620

Li, G., & Sun, X. (2021). Evolutionary game on a growing multilayer network. *Physica A: Statistical Mechanics and Its Applications, 578*, 126110. https://doi.org/10.1016/j.physa.2021.126110

Nowak, M. A., & May, R. M. (1992). Evolutionary games and spatial chaos. *Nature, 359*(6398), 826–829. https://doi.org/10.1038/359826a0

Ohtsuki, H., Hauert, C., Lieberman, E., & Nowak, M. A. (2006). A simple rule for the evolution of cooperation on graphs and social networks. *Nature, 441*(7092), 502–505. https://doi.org/10.1038/nature04605

Ostrom, E. (1990). *Governing the commons: The evolution of institutions for collective action*. Cambridge University Press.

Santos, F. C., & Pacheco, J. M. (2005). Scale-free networks provide a unifying framework for the emergence of cooperation. *Physical Review Letters, 95*(9), 098104. https://doi.org/10.1103/PhysRevLett.95.098104

Szabó, G., & Tőke, C. (1998). Evolutionary prisoner's dilemma game on a square lattice. *Physical Review E, 58*(1), 69–73. https://doi.org/10.1103/PhysRevE.58.69

Wang, Z., Szolnoki, A., & Perc, M. (2012). Evolution of public cooperation on interdependent networks: The impact of biased utility functions. *EPL, 97*(4), 48001. https://doi.org/10.1209/0295-5075/97/48001

Wang, Z., Szolnoki, A., & Perc, M. (2013a). Interdependent network reciprocity in evolutionary games. *Scientific Reports, 3*, 1183. https://doi.org/10.1038/srep01183

Wang, Z., Szolnoki, A., & Perc, M. (2013b). Optimal interdependence between networks for the evolution of cooperation. *Scientific Reports, 3*, 2470. https://doi.org/10.1038/srep02470

Wang, Z., Wang, L., Szolnoki, A., & Perc, M. (2015). Evolutionary games on multilayer networks: A colloquium. *The European Physical Journal B, 88*(5), 124. https://doi.org/10.1140/epjb/e2015-60270-7
