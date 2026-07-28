import React, { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';
import { ReadingProgress } from '../../components/ReadingProgress';
import { SEO } from '../../components/SEO';

export const RetrievalArena: React.FC = () => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [readingTime, setReadingTime] = useState<number>(0);

  // Toggle hide-scrollbar on document body when article is mounted
  useEffect(() => {
    document.body.classList.add('hide-scrollbar');
    return () => {
      document.body.classList.remove('hide-scrollbar');
    };
  }, []);

  useLayoutEffect(() => {
    if (contentRef.current) {
      const clone = contentRef.current.cloneNode(true) as HTMLElement;

      // Exclude code blocks, tables, and figure captions from word count
      const excludes = clone.querySelectorAll('pre, table, figcaption');
      excludes.forEach(el => el.remove());

      const text = clone.textContent || '';
      const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;

      // Technical reading speed of 235 wpm, rounded up
      setReadingTime(Math.ceil(words / 235));
    }
  }, []);

  return (
    <motion.main
      className="article-page"
      initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.2, ease: easeLuxury } }}
      exit={{ opacity: 0, y: -20, filter: 'blur(4px)', transition: { duration: 0.8, ease: easeLuxury } }}
    >
      <SEO 
        title="What I Learned Building an Evaluation Framework for RAG | Angad Sankhla" 
        description="An experimental framework for comparing retrieval pipelines under identical conditions. Exploring BM25, vector search, hybrid retrieval, and LLM-as-a-judge."
        url="https://ayeangad.xyz/writing/retrieval-arena"
        type="article"
        keywords={['Retrieval Arena', 'RAG Evaluation', 'Hybrid Retrieval', 'Vector Search', 'Contextual Retrieval', 'Embeddings', 'pgvector', 'BM25', 'LLM Evaluation', 'AI Infrastructure']}
        article={{
          publishedTime: '2026-07-28T00:00:00Z',
          modifiedTime: '2026-07-28T00:00:00Z',
          author: 'Angad Sankhla'
        }}
        breadcrumbs={[
          { name: 'Home', url: 'https://ayeangad.xyz/' },
          { name: 'Writing', url: 'https://ayeangad.xyz/writing' },
          { name: 'Retrieval Arena', url: 'https://ayeangad.xyz/writing/retrieval-arena' }
        ]}
      />
      <ReadingProgress />
      <div className="grid-container">
        <article className="article-container" style={{ gridColumn: '2 / span 8' }}>
          <header className="article-header">
            <p className="article-meta text-mono-small">July 2026 • {readingTime > 0 ? `${readingTime} min read` : '...'}</p>
            <h1 className="article-title text-display">What I Learned Building an Evaluation Framework for RAG</h1>
          </header>

          <div className="article-content" ref={contentRef}>
            <p>
              I didn't set out to build an eval framework. I set out to build a RAG app, the way most people do, pick a chunking strategy, throw an embedding model at it, wire up a vector database, done. But a few days into reading about chunking I ran into a sentence that changed the shape of the whole project: fixed-size chunking is the simplest possible baseline, and its entire point isn't that it's good, it's that you need a dumb control group to compare the smarter strategies against. That single idea, <em>you can't know if something is better without something to compare it to</em>, is basically the whole reason Retrieval Arena exists.
            </p>

            <p>
              So instead of building a RAG app, I built a measurement instrument for RAG apps. Chunkers, retrievers, rerankers, generators, judges, every stage swappable, every configuration scored against the same 44-question golden dataset, so that when I say "hybrid retrieval is better," I can actually back that up with a number instead of a vibe.
            </p>

            <p>
              This is the story of how that framework came together, where I was wrong, and what actually surprised me in the results.
            </p>

            <motion.figure
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 1, ease: easeLuxury }}
            >
              <img src="/writing/architecture.png" alt="Retrieval Arena architecture diagram" loading="lazy" decoding="async" />
              <figcaption>Retrieval Arena architecture diagram</figcaption>
            </motion.figure>

            <h2>Starting with the dumbest possible chunker</h2>

            <p>
              I built fixed-size chunking first, on purpose, even though it's objectively the worst strategy of the three I eventually shipped. It cuts every N characters with no regard for structure. The value wasn't in the chunker, it was in having <em>something</em> working end to end before I let myself add complexity, and having a control group to point the smarter strategies at later.
            </p>

            <p>
              The one part of it that actually took real thought was overlap. Cut chunks back-to-back with no overlap and any idea that straddles a boundary gets severed, half in one chunk, half in the next, and if your retriever only grabs one of them, you get a fragment that doesn't make sense on its own. Before I wrote a single line of the loop, I worked the math out by hand on paper: chunk size 500, overlap 50, so chunk two starts at 450, not 500. That five minutes of arithmetic caught a bug I never would've found by staring at code, I was reassigning <code>currentStart</code> at the wrong scope, so calling the chunker twice in a row on two different documents silently carried state over from the first call into the second. The paper trail is what caught it, not the debugger.
            </p>

            <p>
              I also spent longer than I expected just deciding what a chunk's <em>identity</em> should be. My first instinct was some kind of random ID, but that falls apart the moment you need to ask "is this the same chunk I saw before", re-running ingestion, or matching a golden-dataset query against a specific chunk without relying on comparing raw text, which breaks constantly once you have duplicate boilerplate across a corpus. I ended up hashing <code>documentId + charStart + charEnd + strategy</code>, deterministic, no need for cryptographic properties, just "same input, same output."
            </p>

            <h2>The recursive chunker taught me that "never exceed X" is the wrong instinct</h2>

            <p>
              Recursive chunking is called recursive because of its fallback structure, try to keep a whole header section together, fall back to paragraphs if it's too big, and treat code blocks as always-atomic no matter what. The real design fight wasn't the fallback hierarchy, though. It was the size-budget rule.
            </p>

            <p>
              My first instinct was a hard ceiling: never exceed 400 words. I traced through a scenario that made me throw that out immediately. Say the chunk-so-far sits at 150 words, and the next paragraph is 280 words. Adding it pushes you to 430, over budget. So under a strict rule, you finalize a 150-word chunk, which is arguably worse than a 430-word chunk, because a too-small chunk is more likely to be an incomplete idea than an oversized one is to be a problem.
            </p>

            <p>
              What I landed on: if the chunk-so-far is under 300 words, add the next unit regardless of overflow, completeness beats strict size. Only once you're already at 300+ words does exceeding 400 trigger a close. That gate mattered more than I expected. My first implementation of the condition didn't check <code>currentWords &gt;= 300</code> before considering a close, and on a test document with two paragraphs of 240 and 271 words, the accumulator never got a chance to fire until it had already blown past both 300 and 400 in one step, landing at 521 words. The logic wasn't actually wrong, it just never got triggered, because my test document used unrealistically long paragraphs. Real paragraphs run 60-120 words. Once I rewrote the test data to look like an actual document, the chunker started producing proper 300-400 word chunks with code blocks staying intact.
            </p>

            <p>
              There's a small detail buried in the paragraph-splitting logic that came back to bite me twice. Splitting on <code>\n\n</code> throws away position information, JavaScript's <code>.split()</code> doesn't remember where anything came from, so I had to track a running character position manually as I walked through the split pieces, adding back the two characters for the removed <code>\n\n</code> each time. I filed that lesson away. I did not, apparently, file it away well enough.
            </p>

            <h2>Semantic chunking, and the lesson I had to learn twice</h2>

            <p>
              The idea behind semantic chunking is to cut where the <em>topic</em> changes, not where structure happens to put a marker. Split into sentences, embed each one, compare consecutive sentences with cosine similarity, and cut wherever similarity drops in a way that's unusual <em>for this specific document.</em>
            </p>

            <p>
              That last clause, "unusual for this document", was the actual design problem. My first instinct was a fixed threshold: cut anywhere similarity drops below, say, 0.5. That doesn't generalize at all. Dense technical docs have same-topic sentences sitting around 0.75-0.85 because jargon reuse keeps similarity artificially high even across genuine sub-topics, while looser prose might have same-topic sentences up at 0.9+. A single absolute number has no idea what "normal" looks like for a given document.
            </p>

            <p>
              So I switched to z-scores: compute the mean and standard deviation of every similarity score in the document, then flag a breakpoint wherever a specific score is a real outlier relative to <em>that document's own distribution</em>, not some universal constant. I hand-calculated one example before trusting the code, <code>[0.82, 0.79, 0.85, 0.81, 0.45, 0.80]</code> gives a mean around 0.753, a standard deviation around 0.137, and a z-score for the 0.45 outlier of about -2.2. My gut guess before doing the math was "like -6." I was wildly off, and it was a good reminder that z-scores compress a lot faster than intuition expects.
            </p>

            <p>
              I implemented dot product, magnitude, and cosine similarity from scratch rather than importing something, mostly because each one was short enough, a loop apiece, that hand-rolling them was worth it for actually understanding what was happening. I sanity-checked cosine similarity against known values before trusting it on real data: identical vectors give 1.0, orthogonal vectors give 0.0.
            </p>

            <p>
              Now, the mistake I mentioned above, the one I thought I'd already learned. I built the sentence splitter using plain <code>.split(/[.!?]/)</code>, exactly like I'd built the paragraph splitter, and got all the way to building sentence <em>groups</em> before realizing there was no way to compute a group's real <code>charStart</code>/<code>charEnd</code> in the original document, because <code>.split()</code> had already thrown that information away. I had to go back and rebuild sentence splitting from scratch using a position-tracking loop, <code>.search()</code> on a sliced substring, converting the relative match position back to an absolute one by adding back the offset. It's the exact same fix I'd already done once for paragraphs. I just hadn't generalized the lesson the first time. The second time around was much faster, because I recognized the shape of the problem the moment I saw it.
            </p>

            <p>
              There was a sillier bug in the same chunker that's worth admitting to. I built the final chunk-assembly loop by copy-adapting the recursive chunker's version, and left the loop's inner variable named <code>sentenceBlocks</code>, the exact same name as the <em>outer</em>, whole-document array declared earlier in the same function. Every line inside the loop was silently reading from the outer variable instead of the current group, which meant every "chunk" the function produced was actually the entire document, repeated N times. Renaming the loop variable to <code>group</code> made the bug immediately, embarrassingly obvious.
            </p>

            <p>
              The threshold logic itself needed one more revision. I'd started with a fixed z-score cutoff (z &lt; -1), but on real documents that assumption broke down, most of my test docs were locally coherent throughout, so almost nothing ever crossed -1 and the chunker just handed back the entire document as one chunk. I switched to a percentile-based cutoff instead, which self-calibrates: it always finds <em>some</em> boundary relative to that specific document's own similarity spread, instead of assuming the drops follow a normal distribution. I also added a token-based size guard on top, because percentile alone says nothing about absolute chunk size, a document with very uniform similarity could still produce one massive chunk under a pure percentile approach.
            </p>

            <p>
              There's an honest limitation I noted rather than fixed: with <code>min_sentences_for_percentile</code> set to 50, short documents never accumulate enough sentences to activate the percentile logic, and my code has no fallback branch for that case, so short docs hit the same "one giant chunk" problem, just for a different reason than the original threshold bug. It's on the list.
            </p>

            <h2>What comparing the chunkers on a real corpus actually showed</h2>

            <p>
              I ran all three against Stripe's API docs, and the clearest, most reproducible failure mode showed up immediately in the fixed-size output. One chunk opened mid-sentence with <code>ce=chatgpt.com) throughout its lifetime...</code>, the tail end of a markdown link URL that got severed at the hard 500-character boundary, with the front half trapped in the previous chunk. Another chunk cut mid-word, <code>tent - [POST /v1/payment_intents/:id]</code>, the tail of "PaymentIntent" sliced clean off. Recursive and semantic chunkers never did this, because they split on paragraph or sentence boundaries respectively, neither one severs a link or a word mid-token.
            </p>

            <p>
              Recursive and semantic disagreed with each other in a more interesting way. Recursive's chunk boundaries landed on section headers and list items, clean, structural. Semantic's landed at genuine topic shifts, like the exact point where a doc moved from API endpoint reference into webhook event description. Different, but both meaningful, recursive respects document <em>structure</em>, semantic respects <em>content shift</em>. On a tightly structured API reference like Stripe's docs, recursive's boundaries looked slightly cleaner to my eye, while semantic's split was coarser but topically coherent.
            </p>

            <p>
              I also caught myself almost drawing the wrong conclusion from that same comparison. Semantic chunking produced far fewer, larger chunks than the other two on that particular document, but that wasn't because its similarity detection was doing something smarter. The document was too short to clear the 50-sentence floor for percentile-based breakpoints, so the single break it found was coming entirely from the forced token-budget fallback, not real semantic similarity detection. It's a good reminder to check <em>why</em> a number looks good before writing it down as a finding.
            </p>

            <h2>Retrieval: BM25's IDF made a lot more sense once I thought about it as evidence</h2>

            <p>
              Once chunking was done I moved into retrieval, and this is where a genuinely useful mental model clicked for me. The word "webhook" is rare across a given corpus. The word "the" is everywhere. A rare term matching is much stronger evidence of relevance than a common term matching, if only 5 out of 500 documents contain "webhook" and this one is among them, that's a real signal. If 495 out of 500 contain "the," a match tells you almost nothing.
            </p>

            <p>
              That's captured by inverse document frequency, the fewer documents a term appears in, the higher its weight. The subtlety I initially missed: the number IDF actually needs is <em>how many distinct chunks contain the term at least once</em>, not the total occurrence count. I worked through a scenario where those two numbers were identical (40 total occurrences in both cases) but the document-frequency counts were wildly different (2 chunks vs. 40 chunks), and using the wrong one would've told me the two terms were equally rare when they weren't even close.
            </p>

            <p>
              BM25's own formula assembles around a handful of these pieces, document frequency per term, term frequency per term per chunk, chunk length, and average chunk length across the corpus for length normalization. I found it worth writing the formula out by hand before touching code, the same way I'd hand-worked the chunk overlap math earlier. That's become something of a pattern for me on this project: work it out on paper first, then trust the code once it matches.
            </p>

            <h2>Hybrid retrieval and Reciprocal Rank Fusion</h2>

            <p>
              BM25 catches exact terminology. Vector search catches semantic matches. The obvious next question is how you combine two ranked lists that come from fundamentally different scoring functions, you can't just average a cosine similarity and a BM25 score, they're not on the same scale.
            </p>

            <p>
              Reciprocal Rank Fusion sidesteps the scale problem entirely by throwing away the scores and using only rank:
            </p>

            <pre><code>RRF_score(chunk) = Σ 1 / (k + rank_i)</code></pre>

            <p>
              The property that makes this work is that top ranks carry disproportionately more weight than deep ranks. I checked this by hand: <code>1/61 − 1/62 ≈ 0.000264</code>, versus <code>1/110 − 1/111 ≈ 0.000082</code>, the first gap is roughly three times bigger, even though both pairs are "one rank apart." RRF spreads top ranks further apart in score than it does deep ranks, which is exactly the "early results matter more, late results blur together" property you want out of a fusion function. <code>k=60</code> is the constant everyone uses, and it's genuinely just an empirically reasonable middle ground from the original TREC experiments, not a magic number with some deeper justification. I like being able to say that plainly instead of pretending there's a proof behind it.
            </p>

            <p>
              The alternative, weighted score normalization, min-max scaling both score lists into <code>[0,1]</code> and combining with <code>α·vector + (1-α)·bm25</code>, is more expressive but more fragile. Min-max normalization is relative to <em>that specific query's</em> result set, so an "easy" query with one near-perfect match stretches the gap artificially, while a "hard" query where everything clusters together stretches noise into looking like signal. RRF doesn't have that problem, because rank 1 is rank 1 regardless of how bunched the underlying scores happened to be. I went with RRF as the default for exactly that reason, it's tuning-free and scale-invariant, which matters a lot when you're trying to compare configurations fairly rather than accidentally rewarding whichever one you happened to tune harder.
            </p>

            <p>
              One implementation detail nearly bit me. When a chunk shows up in the vector results but not the BM25 results, the temptation is to just set its missing rank to 0. That's a lie, a real rank number implies presence, and 0 computes to something plausible-looking without ever crashing, which is exactly the kind of bug you don't catch until your numbers look subtly, quietly wrong. The absence needed to be representable as <em>absence</em>, an <code>undefined</code>, or simply not setting the key at all and checking for it explicitly, not a fake number that happens to compute cleanly.
            </p>

            <h2>Building the golden dataset, and why chunk IDs are bad ground truth</h2>

            <p>
              This is the part of the project that ended up mattering more than anything else I built, and it's the part most RAG tutorials skip entirely.
            </p>

            <p>
              The instinct when building an eval set is to store, per question, which chunk IDs are relevant. That's wrong, and it took me a while to see why. Imagine Stripe published one giant, unchunked document. Someone asks "which Stripe object represents a bill a customer needs to pay?" You'd point at a <em>region</em> of that document, characters 0 through 170, say. You wouldn't say "chunk 5," because there are no chunks yet. That region is a <strong>span</strong>, and it's a property of the document, not of any particular chunking strategy.
            </p>

            <p>
              Now introduce a chunker. Fixed-size chunking might put that span entirely inside chunk A. Swap in recursive chunking tomorrow, and the span is now inside a completely different chunk with a completely different ID, even though the document didn't change and the answer didn't move. Only the chunker changed. If your golden dataset stores chunk IDs, it's silently coupled to whichever chunker happened to be running the day you built it, and the moment you change chunk size, overlap, or splitting logic, your entire eval set quietly stops meaning what it used to mean.
            </p>

            <p>
              So spans are the ground truth, and a runtime overlap function does the translation from "this region of the document" to "these chunk IDs, for this particular chunking run." Any chunk that overlaps the answer span counts as relevant, not just the chunk containing the whole thing, because the retriever's job is to surface evidence, and the generator downstream combines multiple chunks anyway. That distinction matters: I'm evaluating retrieval, not asking "could the LLM already answer from this one chunk alone."
            </p>

            <p>
              Building the spans themselves had its own small friction. I originally planned to hand-calculate character offsets for each golden question, which is exactly as tedious and error-prone as it sounds. I switched to storing small, unique <strong>evidence phrases</strong> instead and generating the spans automatically by searching for them in the source document. Markdown formatting broke this more than I expected, <code>*topping up*</code> in the golden example didn't match <code>topping up</code> in the raw doc, and a markdown link didn't match its own plain-text version. Rather than build a markdown-aware regex engine, I just simplified my evidence phrases to match the raw markdown as it was actually stored, and made the matching regex more tolerant of whitespace. When an evidence phrase matched multiple locations in the same document, I just made the phrase more specific until it matched exactly one.
            </p>

            <h2>Precision, recall, and why nDCG is the metric I trust most</h2>

            <p>
              I implemented precision@k, recall@k, MRR, and nDCG myself rather than pulling in a library, partly because I wanted to actually understand the mechanics and partly because "I imported RAGAS" is a much weaker sentence to be able to say than "I implemented these."
            </p>

            <p>
              Precision and recall ask opposite questions. Precision asks: of the chunks I retrieved, how many were actually relevant? Recall asks: of all the relevant chunks that exist, how many did I actually find? A retriever can score perfectly on one and terribly on the other, and neither number tells you why.
            </p>

            <p>
              MRR only cares about the <em>first</em> relevant result, scan the retrieved list left to right, find the first match, take the reciprocal of its 1-based rank. It's a clean proxy for "did the retriever put something useful near the top," which matters a lot when only the first few chunks make it into the prompt.
            </p>

            <p>
              nDCG is the one that took me longest to build real intuition for, and the moment it clicked was thinking about why raw DCG isn't comparable across queries. If Query A has one relevant chunk and Query B has five, a perfect ranking on Query B will naturally score higher than a perfect ranking on Query A, not because the retriever did anything better, just because there was more available reward. Dividing by IDCG, the score of the theoretically ideal ranking for that specific query, normalizes that away. A DCG of 3.8 means nothing on its own; DCG of 3.8 against an IDCG of 4.0 means you hit 95% of the best possible ranking for that query, while the same 3.8 against an IDCG of 12.0 means something much worse. It's the same philosophy as RRF, really, reward early relevant results more, but do it in a way that's fair to compare across differently-shaped queries.
            </p>

            <h2>The bugs that made every metric return zero</h2>

            <p>
              I want to be honest about how badly this broke before it worked. The first time I ran the evaluator end to end, every single metric came back zero, precision, recall, MRR, all of it. The root cause was almost insultingly mundane: database rows came back as <code>document_id</code> and <code>char_start</code>, snake_case straight out of Postgres, while my domain code expected <code>documentId</code> and <code>charStart</code>. The overlap function was quietly comparing <code>undefined === "doc-2-stripe-3.md"</code>, which of course never matches, and TypeScript had no way to catch it because the mismatch only existed at runtime. The fix was mapping SQL rows into the domain model explicitly rather than trusting the type system to paper over a naming mismatch it never actually checked.
            </p>

            <p>
              There was a second, similar bug on the retriever side, <code>retrievedChunkIds</code> coming back with literal <code>undefined</code> entries in the array, from a chunk-ID mapping bug in retriever construction. Same category of mistake: an implicit assumption about shape that nothing was actually verifying.
            </p>

            <p>
              Neither bug was interesting on its own. What I took from both of them is that domain models and database rows need to be explicitly, deliberately mapped, TypeScript's type system will happily let you assert a shape that the runtime data doesn't actually have.
            </p>

            <h2>Separating retrieval from generation, and what that separation is actually for</h2>

            <p>
              Once retrieval evaluation worked, the obvious next step looked like "now score the generated answers." I want to slow down here because this is the architectural decision I think matters most in the whole project, and I almost got it wrong.
            </p>

            <p>
              A single end-to-end accuracy score can't tell you <em>why</em> an answer was wrong. Did the retriever fail to find the right chunk? Did it find the chunk but the context builder's token budget dropped it before the generator ever saw it? Did the generator see the right evidence and still hallucinate? Did the judge itself just disagree with a correct answer? Those are four completely different failures, and collapsing them into one number means you can't tell which one you're looking at.
            </p>

            <p>
              So I built four independently-inspectable stages: what the retriever found (<code>RetrievalEvaluation</code>, scored against golden spans), what the context builder actually handed to the model (<code>ContextChunk[]</code>, after dedup and budget truncation), what the model generated (<code>GenerationResult</code>), and what the judge thought of it (<code>JudgeResult</code>). All four get bundled into one <code>PipelineEvaluation</code> per query, and none of them collapses into the others.
            </p>

            <p>
              The interesting failure mode this setup actually caught, which I wouldn't have been able to name otherwise: retrieval can succeed and the pipeline can still fail. If the retriever puts the right chunk at rank 4, but my context budget only keeps the top 3 chunks, the generator never sees it, and that's a context-budget failure, not a retrieval failure. The retrieval metrics for that query still look great. Being able to point at that specific gap, "we retrieved the right chunk, we just threw it away before generation", is a genuinely different, more useful finding than "correctness went down."
            </p>

            <p>
              There's a smaller design decision buried in here that a conversation with Claude actually talked me out of my first instinct on. I'd started tracking "rank" implicitly as array position, the first chunk in the array is rank 1, and so on. That works fine right up until the context builder reorders chunks for document coherence (grouping chunk clusters by document, ordering by character position within a document, rather than by raw retrieval rank). The moment that reordering happens, array position stops meaning "how relevant the retriever thought this was" and starts meaning "what order looks readable to a human." I had to go back and stamp <code>retrievalRank</code> explicitly onto each <code>RetrievalResult</code> before any reordering touched it, specifically so a later "why did this pipeline fail" inspector could show both orderings side by side, presentation order and original retrieval rank, instead of quietly losing one of them.
            </p>

            <h2>LLM-as-judge, and why I fought my own first instinct on the score type</h2>

            <p>
              The judge was the last major piece, and it's the one where I most needed a second opinion to catch a mistake before I built it.
            </p>

            <p>
              My first draft had the judge emit a continuous correctness score, 0.0, 0.5, 1.0, or anything in between. The problem, which I only fully saw after someone pushed back on it, is that a language model producing a float like 0.73 isn't measuring anything with 0.01 of real precision behind it. Two near-identical answers could get 0.73 and 0.68 on different runs for no principled reason, and that noise bakes itself directly into any comparison between configurations, exactly the kind of false precision that makes a benchmark untrustworthy.
            </p>

            <p>
              I switched to discrete categories instead, <code>incorrect</code>, <code>partially-correct</code>, <code>correct</code> for correctness, and a parallel three-way scale for faithfulness, and only converted those to numbers at the aggregation layer, after the fact, purely for computing averages across the dataset. That forces the model to make one categorical decision instead of performing false precision it doesn't actually have.
            </p>

            <p>
              Faithfulness matters as its own axis, separate from correctness, because they can diverge in a way that's easy to miss if you only track one number. An answer can be correct while citing nothing the retrieved context actually supports, the model just happened to already know the answer from its own training. That looks like a win in an aggregate correctness score, but it's a silent failure waiting to happen on any query slightly outside the model's training distribution, because next time it might not already know the answer.
            </p>

            <p>
              I also had to get specific about <em>how</em> structured output was actually enforced, rather than trusting that a well-worded prompt would keep the model inside my three buckets. There are meaningfully different levels here: asking nicely in the prompt guarantees nothing; JSON mode guarantees syntactically valid JSON but not that the values inside match my enum; schema-constrained output actually restricts the model to the literal values I defined. I used the strict schema mode where the SDK supported it, and then validated the parsed result against a Zod schema anyway on top of that, specifically because I didn't want to trust an API contract blindly, SDK versions change, models change, and a benchmarking framework's entire value proposition rests on its judgments being well-formed.
            </p>

            <p>
              I made two other calls here consciously rather than by default, and wrote both down as limitations instead of pretending they weren't decisions at all. The judge prompt is zero-shot rather than few-shot, because I wanted to verify the plumbing, JSON parsing, latency, correctness of the harness itself, before adding several hundred tokens of worked examples on top. And the prompt always presents the expected answer before the generated answer, which is a known source of position bias in LLM judges; I didn't have time to run both orderings and average them, so instead of quietly picking an order and hoping nobody noticed, I named it explicitly.
            </p>

            <h2>What actually happened when I ran the numbers</h2>

            <p>
              Here's where the project justified its own existence. I ran all nine combinations, three chunkers × three retrievers, against the golden dataset, and the results were messier, and more interesting, than I expected going in.
            </p>

            <p>
              The first comparison, hybrid versus BM25 alone, genuinely surprised me. I'd absorbed the general assumption that hybrid retrieval just wins, full stop. It didn't, not cleanly. BM25 retrieved slightly <em>more</em> relevant chunks overall, higher recall, while hybrid ranked the chunks it found <em>better</em> once it found them, with meaningfully higher MRR and nDCG. Those are two different kinds of good, and neither one dominates the other. BM25 also finished retrieval in about 22 milliseconds against hybrid's roughly 775, a difference that, once I actually profiled it, turned out to be almost entirely the embedding API call rather than anything about vector search itself. Local retrieval, BM25, pgvector, RRF combined, was consistently completing in under 40 milliseconds; the network round-trip to generate the query embedding was eating the other 700-1000+ milliseconds nearly every time.
            </p>

            <p>
              Pure vector search, on its own, was the weakest of the three retrievers on this corpus across essentially every metric, worse precision, worse recall, worse correctness, worse faithfulness than either BM25 or hybrid, while still paying the embedding latency tax. That tracks with something I'd read and only half-believed until I saw it in my own numbers: keyword-heavy technical documentation tends to favor lexical retrieval, because so many of the queries that matter are proper nouns, exact API names, or specific parameter strings that a purely semantic match can blur past.
            </p>

            <motion.figure
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 1, ease: easeLuxury }}
            >
              <img src="/writing/leaderboard.png" alt="Benchmark leaderboard output" loading="lazy" decoding="async" />
              <figcaption>
                The actual <code>bun run src/cli/index.ts compare</code> leaderboard table output, comparing all nine chunker/retriever combinations across correctness, faithfulness, recall, precision, MRR, nDCG, and latency.
              </figcaption>
            </motion.figure>

            <p>
              The chunking comparison inside a fixed retriever told an even more concrete cost story. Recursive chunking against BM25 beat fixed-size chunking against BM25 on every retrieval and generation metric I tracked, precision, recall, MRR, nDCG, correctness, faithfulness, all of it. But recursive's average prompt came in at roughly 2,339 tokens against fixed-size's 1,332, nearly 43% more tokens per query, for a quality gain that, while real, wasn't enormous on any single metric. That's a genuine cost-quality tradeoff, not a "one strategy wins" story, and it's a far more useful sentence for a write-up than "recursive is better."
            </p>

            <p>
              One thing I noticed and had to resist the urge to smooth over: pure vector retrieval sometimes retrieved marginally <em>better</em> documents by precision and recall than BM25 alone, and still produced <em>worse</em> correctness and faithfulness once those documents reached the generator. Better retrieval, worse downstream answers. That's exactly the kind of counterintuitive result that made separating the two evaluation stages worth the extra architecture, if I'd only tracked one end-to-end score, that finding would have been invisible, folded into a single number that looked merely "about the same."
            </p>

            <h2>What I'd tell someone starting this project</h2>

            <p>
              If I were starting over, I'd keep the instinct to build the dumbest possible baseline first, and I'd keep the discipline of hand-calculating the math before trusting the code, it caught real bugs every single time I did it, from chunk overlap arithmetic to z-scores to RRF's rank gaps.
            </p>

            <p>
              I'd also hold onto the biggest structural lesson of the whole project: ground truth belongs to the document, not to whatever happens to be chunking it that week. The moment I understood that spans, not chunk IDs, are what a golden dataset should store, half of the fragility I was worried about earlier in the project just evaporated. I can swap chunkers freely now, and the eval set underneath doesn't care.
            </p>

            <p>
              And I'd keep separating retrieval quality from generation quality, even though it's more architecture up front than a single end-to-end score would be. The vector-retrieval finding, better documents in, worse answers out, only exists because those two things were never allowed to collapse into one number. That's the whole reason this became an evaluation framework instead of just another RAG app: the interesting findings were never going to show up in a single accuracy percentage. They showed up in the gaps between stages, and you can only see those gaps if you built the seams to look through in the first place.
            </p>

            <hr />

            <p className="article-footer-note">
              <em>Retrieval Arena is open source, the <a href="#">architecture doc</a> and <a href="#">benchmark artifacts</a> referenced above are in the repo, along with the full golden dataset and the CLI used to reproduce every table in this post.</em>
            </p>
          </div>
        </article>
      </div>
    </motion.main>
  );
};
