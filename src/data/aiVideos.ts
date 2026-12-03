export interface AiVideoItem {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  videoSrc: {
    value: string;
    isPlaceholder: boolean;
  };
}

export const aiVideosData: AiVideoItem[] = [
  {
    id: 'ai-video-01',
    index: '01',
    title: 'AI Video 01',
    category: 'AI Generation',
    description:
      'Prompt-driven visual reel blending stylized lighting, depth, and atmospheric camera motion.',
    videoSrc: {
      value: '/videos/ai/video-01.mp4',
      isPlaceholder: false,
    },
  },
  {
    id: 'ai-video-02',
    index: '02',
    title: 'AI Video 02',
    category: 'AI Motion',
    description:
      'Fluid frame-to-frame motion study crafted with generative video synthesis and smooth pacing.',
    videoSrc: {
      value: '/videos/ai/video-02.mp4',
      isPlaceholder: false,
    },
  },
  {
    id: 'ai-video-03',
    index: '03',
    title: 'AI Video 03',
    category: 'AI Visuals',
    description:
      'High-contrast editorial visual sequence focused on texture, silhouette, and cinematic mood.',
    videoSrc: {
      value: '/videos/ai/video-03.mp4',
      isPlaceholder: false,
    },
  },
  {
    id: 'ai-video-04',
    index: '04',
    title: 'AI Video 04',
    category: 'AI Storytelling',
    description:
      'Short-form narrative reel combining generative scenes with rhythmic cuts for social storytelling.',
    videoSrc: {
      value: '/videos/ai/video-04.mp4',
      isPlaceholder: false,
    },
  },
  {
    id: 'ai-video-05',
    index: '05',
    title: 'AI Video 05',
    category: 'AI Concept',
    description:
      'Experimental concept piece exploring surreal transitions, framing, and digital art direction.',
    videoSrc: {
      value: '/videos/ai/video-05.mp4',
      isPlaceholder: false,
    },
  },
  {
    id: 'ai-video-06',
    index: '06',
    title: 'AI Video 06',
    category: 'AI Production',
    description:
      'End-to-end AI-assisted reel produced for modern brand aesthetics and vertical-first playback.',
    videoSrc: {
      value: '/videos/ai/video-06.mp4',
      isPlaceholder: false,
    },
  },
  {
    id: 'ai-video-07',
    index: '07',
    title: 'AI Video 07',
    category: 'AI Showcase',
    description:
      'Cinematic AI showcase highlighting dynamic color grading, motion coherence, and sound sync.',
    videoSrc: {
      value: '/videos/ai/video-07.mp4',
      isPlaceholder: false,
    },
  },
];
