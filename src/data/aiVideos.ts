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
    description: '[PLACEHOLDER: Add a short description for AI Video 01.]',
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
    description: '[PLACEHOLDER: Add a short description for AI Video 02.]',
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
    description: '[PLACEHOLDER: Add a short description for AI Video 03.]',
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
    description: '[PLACEHOLDER: Add a short description for AI Video 04.]',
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
    description: '[PLACEHOLDER: Add a short description for AI Video 05.]',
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
    description: '[PLACEHOLDER: Add a short description for AI Video 06.]',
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
    description: '[PLACEHOLDER: Add a short description for AI Video 07.]',
    videoSrc: {
      value: '/videos/ai/video-07.mp4',
      isPlaceholder: false,
    },
  },
];
