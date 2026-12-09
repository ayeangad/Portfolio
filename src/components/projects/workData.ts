import type React from 'react';
import {
  TacitFigure,
  BasediffFigure,
  TraceFigure,
  CheckFigure,
  CacheFigure,
  ExchangeFigure,
  type StageFigureProps,
} from './StageFigures';

/** The Selected Work stories, shared by the desktop stage and the phone chapters. */
export type Project = {
  index: string;
  title: string;
  /** The one sentence people read first: big, plain, eye-catching. */
  headline: string;
  href?: string;
  beats: string[];
  Figure?: React.FC<StageFigureProps>;
  /** A few words for the contents list on the opening card. */
  tag?: string;
  intro?: boolean;
};

export const PROJECTS: Project[] = [
  {
    index: '00',
    title: 'Selected Work',
    headline: 'Selected Work',
    beats: ['Six projects, a few steps each. Scroll, and the figures move with you.'],
    intro: true,
  },
  {
    index: '01',
    title: 'Tacit Routes',
    headline: 'I beat Opus 5.5 at max effort with a model trained on my laptop’s CPU.',
    href: 'https://github.com/ayeangad/tacit-routes',
    beats: [
      'The task: put an Amazon driver’s stops in order. Drivers rarely take the shortest route.',
      'On this route the driver took 310 minutes where the map said 266. They know things the map doesn’t.',
      'My 147k-weight model learned that order from 5,762 past routes, in about 30 CPU-minutes per seed.',
      'On 500 unseen routes it beat Opus 5.5 used directly as the model, at ~8,000× lower cost. When Opus wrote its own program instead, that program won.',
    ],
    Figure: TacitFigure,
    tag: 'Small model vs. frontier model',
  },
  {
    index: '02',
    title: 'basediff',
    headline: 'Upgrading your fine-tuned model? basediff shows what it will quietly break.',
    href: 'https://github.com/ayeangad/basediff',
    beats: [
      'A small payments model gets 62% of 600 tickets right. A newer base model ships, so it has to be rebuilt.',
      'The best rebuild gets 73%. Eleven points better. Ship it?',
      'Ticket by ticket, it broke 79 that used to work: six times the seed noise. Net accuracy hid it. Blocked.',
    ],
    Figure: BasediffFigure,
    tag: 'Regression gate for model swaps',
  },
  {
    index: '03',
    title: 'Trace-to-Specialist',
    headline: 'From AI usage logs to a 3B model that solves 96% of the tasks.',
    href: 'https://github.com/ayeangad/Trace-to-Specialist',
    beats: [
      'Mine AI usage traces into tasks, and send each to the cheapest model that clears a 90% bar. Off the shelf, no small model does.',
      'Fine-tuned on the traces, a 3B specialist solves 96% of tasks from companies it never saw.',
      'Reinforcement learning on top added nothing: it beat plain fine-tuning in none of four regimes.',
    ],
    Figure: TraceFigure,
    tag: 'Usage traces to a 3B specialist',
  },
  {
    index: '04',
    title: 'Check and Retry',
    headline: 'Telling an image agent how to fix its own mistakes took it from 9% to 88%.',
    href: 'https://github.com/ayeangad/check-and-retry',
    beats: [
      'An agent builds image workflows on real ComfyUI. Checking its own output lifts brief compliance from 9% to 27%.',
      'A check that also says how to fix the problem reaches 88%.',
      'Checking the plan before rendering matches it with half the renders. Simply writing the logo’s size into the brief reached 89% with validation alone.',
    ],
    Figure: CheckFigure,
    tag: 'Self-checking image agents',
  },
  {
    index: '05',
    title: 'CacheSpeech',
    headline: 'Without a cache, streaming speech recognition redoes up to 98% of its encoder work.',
    href: 'https://github.com/ayeangad/CacheSpeech',
    beats: [
      'Streaming speech recognition updates its transcript after every chunk of audio.',
      'Without a cache, each update re-encodes everything heard so far: 394 encoded frames for this 7-chunk clip.',
      'Carry the encoder’s state between chunks and only new audio is encoded: 98 frames, 75% fewer. The wall-clock speedup was a modest 1.07–1.25×.',
    ],
    Figure: CacheFigure,
    tag: 'Cache-aware streaming ASR',
  },
  {
    index: '06',
    title: 'Centralised Exchange',
    headline: 'Inside an exchange: a matching engine for spot and perpetual markets.',
    href: 'https://github.com/ayeangad/Centralised-Exchange',
    beats: [
      'An exchange keeps a book of resting orders: bids to buy on one side, asks to sell on the other.',
      'A market order to buy 9 arrives. It will pay whatever the book asks.',
      'The engine fills it against the best price first, then the next: 5 at 100.25, 4 at 100.50.',
    ],
    Figure: ExchangeFigure,
    tag: 'Matching engine',
  },
];
