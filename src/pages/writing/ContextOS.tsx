import React, { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';
import { ReadingProgress } from '../../components/ReadingProgress';
import { SEO } from '../../components/SEO';

export const ContextOS: React.FC = () => {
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
        title="What Actually Deserves to Be in the Context Window | Angad Sankhla" 
        description="I started ContextOS because I wanted to actually understand context engineering and memory instead of just knowing the buzzwords. Here's what I learned building a hybrid retrieval and planning pipeline."
        url="https://ayeangad.xyz/writing/context-os"
        type="article"
        keywords={['ContextOS', 'Context Window', 'Agentic Systems', 'MemGPT', 'RAG', 'Retrieval Pipeline', 'Embeddings', 'BM25', 'Reciprocal Rank Fusion']}
        article={{
          publishedTime: '2026-08-10T00:00:00Z',
          modifiedTime: '2026-08-10T00:00:00Z',
          author: 'Angad Sankhla'
        }}
        breadcrumbs={[
          { name: 'Home', url: 'https://ayeangad.xyz/' },
          { name: 'Writing', url: 'https://ayeangad.xyz/writing' },
          { name: 'ContextOS', url: 'https://ayeangad.xyz/writing/context-os' }
        ]}
      />
      <ReadingProgress />
      <div className="grid-container">
        <article className="article-container" style={{ gridColumn: '2 / span 8' }}>
          <header className="article-header">
            <p className="article-meta text-mono-small">August 2026 • {readingTime > 0 ? `${readingTime} min read` : '...'}</p>
            <h1 className="article-title text-display">What Actually Deserves to Be in the Context Window</h1>
          </header>

          <div className="article-content" ref={contentRef}>
            <p>
              I didn't start ContextOS because I had a clever idea. I started it because I wanted to actually understand context engineering and memory instead of just knowing the buzzwords, and the only way I know how to actually understand something is to try to build it and get repeatedly humbled by it. I wanted a project difficult enough that I'd have to go read the papers, not just skim someone's summary of them. MemGPT, the Generative Agents paper, HippoRAG, the GraphRAG paper. I wanted something that would force my learning curve upward instead of letting me coast on things I already half knew.
            </p>

            <p>
              So I picked the problem that kept showing up in every agent style project I'd touched: the conversation gets long, the context window fills up, and the model starts forgetting things it should obviously still know. Everyone's naive fix is the same fix. Drop the oldest messages. I understood immediately why that was wrong, but understanding why something is wrong and actually building the right version of it turned out to be very different amounts of work.
            </p>

            <p>
              If someone told me "my dog's name is Bruno" three hours ago and I ask about Bruno now, why should the answer depend on how long ago that sentence was said rather than how important it was? Age and importance are not the same thing, and almost every naive context management approach treats them as if they were. That question is where the actual engineering started.
            </p>

            <motion.figure
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 1, ease: easeLuxury }}
            >
              <img src="/contextos.png" alt="Intro diagram" loading="lazy" decoding="async" />
            </motion.figure>

            <h2>The first mental model: this is not an AI problem</h2>

            <p>
              The thing that reframed everything for me, fairly early on, was realizing that context management is not really a language model problem. It is a resource management problem that computer science already solved once, decades ago, under a different name.
            </p>

            <p>
              Operating systems have exactly this situation. RAM is small and fast. Disk is huge and slow. Programs only run out of RAM, so when RAM fills up, the OS has to decide what to evict, what to keep, and how to bring evicted data back when it becomes relevant again. That's paging. That's virtual memory. That's LRU.
            </p>

            <p>
              Once I saw the parallel, I couldn't unsee it. The context window is RAM. The database is disk. My orchestrator is the thing deciding what gets paged in and out. I actually went and reread the OSTEP chapters on paging and LRU with this framing in my head, and it was the first time operating systems material felt directly useful to something I was building rather than something I was learning for its own sake.
            </p>

            <p>
              This reframe mattered because it gave me a vocabulary and a set of prior solutions to borrow from instead of inventing everything from scratch. It also meant I could evaluate my own designs against a much older, much more battle tested body of knowledge instead of just vibes.
            </p>



            <h2>Why plain recency was never going to be enough</h2>

            <p>
              The first real implementation was, honestly, embarrassing in hindsight. Least Recently Used. If a memory hasn't been touched in a while, it goes. It's simple, it's fast, and it has no idea what anything actually means. It only reads a timestamp.
            </p>

            <p>
              I kept coming back to a specific thought experiment. If I ask someone what their favorite movie is, they don't retrieve it based on when they last mentioned it. They retrieve it based on meaning. Your brain doesn't search by time. It searches by relevance. LRU can't do that because it never reads the sentence, only the clock.
            </p>

            <p>
              So the next real question became: how do you get a computer to search by meaning instead of time?
            </p>

            <h2>Embeddings, and the moment retrieval stopped being about words</h2>

            <p>
              This is where embeddings entered the picture, and where I spent a genuinely long stretch of time going back and forth with Claude trying to actually understand what an embedding is, not just how to call the API.
            </p>

            <p>
              The explanation that finally made it click for me was the idea of language existing on a map. Sentences about dogs and pets cluster together. Sentences about programming languages cluster somewhere else entirely. An embedding is just the coordinates of a sentence on that map, expressed as a few hundred numbers instead of two.
            </p>

            <p>
              What surprised me, and what I had to sit with for a bit, was that two sentences with completely different words can land right next to each other on that map if they mean the same thing. "My dog's name is Bruno" and "I own a golden retriever" share almost no vocabulary and still end up close together, because embeddings measure meaning, not keyword overlap. That's the entire reason semantic search can answer "what's my dog's name" against a memory that never uses the word dog.
            </p>

            <p>
              I want to be precise about something here, because I got it wrong for a while and had to correct myself. Embeddings do not measure importance. They measure similarity to whatever query you hand them. A memory can be extremely similar to the current question and still be trivial, or extremely important and still score low if the current question doesn't happen to touch it. Importance is dynamic and query dependent, not a fixed property of a memory. I originally conflated the two, and that conflation quietly broke my early scoring logic until I noticed it.
            </p>

            <h2>Retrieval was never the hard part. Deciding what to do with it was.</h2>

            <p>
              Once semantic retrieval was working, I assumed most of the hard engineering was behind me. It wasn't. The interesting problem only started once I had a list of candidates and a limited number of tokens to spend on them.
            </p>

            <p>
              Say the retriever returns the top twenty most similar memories. Do you promote all twenty into the prompt? Obviously not. Twenty memories at three hundred tokens each blows the budget you were trying to protect in the first place. Promotion, done naively, recreates the exact problem it's supposed to solve.
            </p>

            <p>
              This is the point where I started separating two concerns that I had originally, sloppily, treated as one. Retrieval answers "which memories are similar to this query." Planning answers "given a hard token budget, which of these similar memories are actually worth the tokens." I think of the planner now as a portfolio manager operating under a budget constraint, not a search engine. It isn't discovering relevance, the embedding model already did that. It's making an allocation decision.
            </p>

            <p>
              That distinction ended up shaping the whole architecture. The retriever became a pure search component with no concept of tokens. The planner became a pure budgeting component with no concept of how similarity scores are computed. Neither one needs to know how the other works, which meant I could change the retrieval backend later without touching the budgeting math, and vice versa.
            </p>



            <h2>The token budget experiment that broke my assumption</h2>

            <p>
              For a while I assumed that if the planner was making mediocre decisions, the fix was simply giving it a bigger budget. More tokens, more room for the right memories to fit, better answers. That seemed obvious enough that I didn't think it needed testing.
            </p>

            <p>
              I tested it anyway, comparing a 200 token budget against a 5000 token budget on the same evaluation set. The result was not what I expected. Performance didn't scale up with the budget. Dumping a much larger, more loosely sorted pool of memories into the prompt just created bloat. The model started ignoring facts that were technically present but buried in the middle of a noisy context, which lines up with what's usually called the lost in the middle effect on long context inputs.
            </p>

            <p>
              That was an uncomfortable but useful result, because it told me the actual bottleneck wasn't budget size. It was precision. If the best few memories aren't reliably at the top of the ranking, giving the planner more room to work with just gives it more low quality material to sift through. What I needed wasn't a bigger bucket. It was a much better way of deciding what belongs near the top of that bucket before the planner ever sees it.
            </p>

            <h2>Hitting a wall with dense embeddings alone</h2>

            <p>
              Around the same time, I started stress testing the retrieval pipeline against a synthetic dataset of one hundred thousand memories, generated to look like realistic engineering conversation logs. This is where dense embedding retrieval, on its own, started to genuinely struggle.
            </p>

            <p>
              The corpus was intentionally repetitive in a specific way. Hundreds of near duplicate memories about checking logs, hundreds about Kubernetes deployments, all clustered close together in embedding space. When the real answer was one specific configuration detail buried among all those near duplicates, the embedding model sometimes just couldn't discriminate. I ran a diagnostic on one evaluation question where the correct memory ranked somewhere past two hundred in the dense results. Recall on that query was flatly zero, not because the planner made a bad choice, but because the correct memory never made it into the candidate pool at all.
            </p>

            <p>
              That distinction mattered a lot to me once I understood it clearly. A two stage retrieval pipeline has a recall ceiling set entirely by the first stage. The planner, no matter how well designed, cannot recover information that candidate generation never surfaced. I hadn't really internalized that until I saw a specific query fail for exactly that reason.
            </p>

            <h2>Bringing back exact matching, and a genuine surprise about how much it helped</h2>

            <p>
              The fix ended up being less exotic than I expected. Alongside the dense vector search, I added BM25, plain old lexical search based on exact keyword matching, and combined the two result lists using Reciprocal Rank Fusion, a simple formula that blends rankings from multiple sources without needing to normalize their raw scores against each other.
            </p>

            <p>
              I went in expecting BM25 to be a minor supplement. It ended up mattering more than that. Candidate recall on the same hundred thousand memory corpus went from something in the sixty to seventy percent range with dense search alone up into the mid nineties once the two were fused. Exact keyword search turned out to be genuinely good at catching the kind of precise technical terms and numbers that embedding similarity sometimes glosses over, and dense search caught the paraphrases that keyword search would have missed entirely. Neither one on its own covered what the other one did.
            </p>

            <p>
              This was also roughly the point where I stopped thinking of retrieval as a single step and started thinking of it as its own small pipeline with its own failure modes worth measuring independently from everything downstream of it.
            </p>

            <h2>Reranking, and the realization that ranking is a different problem from finding</h2>

            <p>
              Fusing two ranked lists gets you a much better candidate pool, but the ranking inside that pool is still fairly crude. RRF only knows ordinal position, not actual semantic relationship between the query and the memory text. With a tight token budget, ordinal position wasn't good enough, because being roughly relevant and being exactly the right memory are not interchangeable when you can only afford to keep a handful of items.
            </p>

            <p>
              That's what led me to add a cross encoder reranker, specifically BAAI's bge reranker base, as a distinct stage after fusion. Where an embedding model scores a query and a document independently and then compares the two vectors, a cross encoder looks at the query and the document together, as a pair, and outputs a direct relevance judgment. It's slower per comparison, but far more precise, which is exactly the tradeoff you want once you've already narrowed the field down with cheaper methods.
            </p>

            <p>
              The improvement on planner recall was large enough that I had to double check the numbers weren't a fluke. Planner recall roughly tripled once reranking was in place compared to the dense only baseline, and specific memories that had been buried around rank two thousand in the raw dense search were landing at rank one after reranking. That gap is a decent illustration of the difference between "somewhat related" and "actually the right answer."
            </p>



            <h2>The latency bill for that precision, and Late Hydration</h2>

            <p>
              Precision came with a cost I hadn't fully accounted for. Running a cross encoder over hundreds of full memory strings, after first pulling all that text out of Postgres, was slow. On the hundred thousand memory dataset, early versions of this pipeline were taking upward of twenty seconds per query, which is not something anyone is going to sit through in an actual chat interface.
            </p>

            <p>
              The fix, once I understood where the time was actually going, was to stop pulling full text so early. I restructured the retriever so that the dense and BM25 searches only ever return IDs and scores, nothing else. Fusion happens purely in memory over those IDs, which is essentially free computationally. Only after fusion narrows the pool down to a few hundred candidates does the system go back to Postgres and pull the actual text, and only for that narrowed set.
            </p>

            <p>
              I ended up writing this decision down formally as something close to an architectural decision record, because it felt like the kind of choice a future version of me, or someone else reading the code, would want the reasoning behind rather than just the result. The short version is that Late Hydration decouples recall from compute cost. You can afford to cast a wide net of a few thousand candidate IDs almost for free, and you only pay the expensive network transfer and neural network compute on the small number of candidates that actually made it through fusion.
            </p>

            <h2>A production bug that had nothing to do with retrieval quality</h2>

            <p>
              Not every hard problem in this project was about ranking or relevance. One of the nastier bugs showed up during end to end testing and had nothing to do with memory quality at all. Requests started failing with <code>asyncpg.exceptions.InterfaceError: the underlying connection is closed</code>, specifically right after the LLM finished generating a response.
            </p>

            <p>
              Tracing it back, the cause was a mismatch between how SQLAlchemy handles implicit transactions and how long an LLM call actually takes. A read query would leave its transaction open by default. Then the orchestrator would sit there waiting ten to thirty seconds for OpenAI to respond, and during that entire wait, the database connection it had checked out sat idle, unavailable to anyone else. Under any real concurrency, the connection pool exhausts almost immediately, and the whole system falls over waiting on a resource it isn't even using.
            </p>

            <p>
              The fix was to make every single method in the memory manager explicitly commit its transaction as soon as it finished reading, so the connection goes straight back to the pool before the slow network call ever starts. It's a small change, mechanically, but it changes the system's actual concurrency ceiling by an order of magnitude, since connections are only held for the few milliseconds they're doing real database work instead of for the entire duration of an LLM round trip. I didn't love how much boilerplate this introduces, since every new method now needs to remember to commit, and if I were doing a larger rewrite I'd probably wrap this in a context manager instead of relying on discipline.
            </p>

            <h2>Building the harness, and learning to distrust a single number</h2>

            <p>
              None of the retrieval or planning improvements above would mean anything if I couldn't actually measure them, and my first evaluation attempts were pretty weak. Early on I was running a benchmark once, looking at one number, and calling it done. That's not a benchmark, that's a coin flip you're choosing to trust.
            </p>

            <p>
              Building out a proper harness meant seeding a large, deterministic synthetic dataset, running the same set of evaluation questions against different retrieval configurations, and reporting recall, mean reciprocal rank, and normalized discounted cumulative gain rather than a single pass or fail number. It also meant tracking p50 and p95 latency instead of just an average, since averages hide exactly the kind of outlier behavior that actually ruins someone's experience of the system.
            </p>

            <p>
              One of the more useful bugs the harness caught was subtler than a crash. A seeding script would fail partway through inserting a hundred thousand memories, and on the next run, the code would see that a session already existed and skip reseeding entirely, without checking whether the data underneath that session was actually complete. I was benchmarking against a partially seeded dataset without realizing it. The fix was to actually count items and embeddings against the expected total before deciding a dataset was safely seeded, and to fail loudly instead of silently trusting a session ID that existed but might not mean what I assumed it meant.
            </p>



            <h2>Why I built the trace inspector instead of trusting the final answer</h2>

            <p>
              Somewhere in the middle of all this, I got tired of debugging retrieval quality by staring at final chat responses and guessing why a particular memory had or hadn't shown up. A wrong or missing answer doesn't tell you whether the problem was in embedding, fusion, reranking, or budgeting. It just tells you something, somewhere, went wrong.
            </p>

            <p>
              That's the reasoning behind the execution trace and the dashboard I built on top of it. Every single turn now logs the dense rank, the BM25 rank, the fused RRF score, and the reranked score for every candidate that was considered, along with an explicit reason code for why the planner selected or dropped it. Nothing gets silently discarded. If a memory should have been included and wasn't, I can open the trace and see exactly which stage lost it, rather than treating the whole pipeline as one opaque black box.
            </p>

            <p>
              This turned out to matter for reasons beyond debugging, too. Wiring OpenTelemetry spans into the pipeline early meant the same span durations that show up in the dashboard also feed directly into the eval harness's latency metrics. The observability layer isn't decorative. It's load bearing, in the sense that removing it would actually break the evaluation numbers, not just the pretty visualization.
            </p>



            <h2>Where this leaves me</h2>

            <p>
              If I'm honest about where the project currently stands, it's a working retrieval and planning pipeline with real, self measured benchmark numbers behind it, not a finished product. The hot, warm, and cold memory tiers exist in the schema, but automatic eviction between them is still mostly conceptual rather than implemented. Importance scoring in the planner is currently a placeholder value rather than something an LLM has actually assigned. The dashboard works but isn't fully polished. I'm noting these gaps here on purpose, because pretending otherwise would undercut the actual point of writing this down.
            </p>

            <p>
              What changed the most for me isn't any single technique. It's the underlying question I now ask by default. I stopped thinking about context as "the conversation so far" and started thinking about it as a scarce resource with a real cost attached to every token inside it, closer to memory pages than to a chat log. Once you frame it that way, retrieval stops being the interesting problem. Retrieval just finds candidates. The interesting problem is deciding, under a hard constraint, what actually deserves to occupy that space, and being able to prove your decision was a good one instead of just hoping it was.
            </p>

            <p>
              I still don't have a satisfying answer for automatic eviction, and I'm suspicious of my own instinct to reach for another embedding based heuristic there without testing it properly first, given how many of my assumptions in this project turned out to be wrong on first contact with real data. That's probably the next thing worth being wrong about.
            </p>

          </div>
        </article>
      </div>
    </motion.main>
  );
};
