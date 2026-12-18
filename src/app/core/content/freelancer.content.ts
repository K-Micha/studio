/**
*Defines the demo content for freelancer websites.
*/
export const FREELANCER_CONTENT = {
  logo: 'assets/img/L&S-Monogram.webp',
  name: 'LISA SCHÖNFELD',
  subtitle: 'MAKE-UP ARTISTIN',

  hero: {
    layout: 'portrait' as const,
    image: 'assets/img/hero.png',
    backgroundColor: 'rgb(14, 10, 7)',
    textColor: '#F5EEE5',
    label: 'BEAUTY IS ART.',
    title: 'I enhance beauty.\nI reveal confidence.',
    description: 'Professional makeup \nI for special occasions, \nI photoshoots & events.',
    button: 'MEIN PORTFOLIO'
  },

  services: {
    eyebrow: 'SERVICES',
    title: 'My Range of Services',
    description: 'EVERY LOOK. EVERY MOMENT. UNIQUELY YOU.',
    items: [
      {
        id: 'bridal',
        title: 'BRIDAL',
        description: 'Bridal makeup for your most beautiful day.',
        image: 'assets/img/bridal.webp',
        heroTitle: 'Bridal',
        heroSubtitle: 'For your most beautiful day',
        heroDescription: 'Whether natural, romantic or glamorous, I create a bridal look that makes you feel beautiful and confident throughout your special day.',
        sections: {
          details: true,
          pricing: true,
          preview: true,
          faq: true
        }
      },
      {
        id: 'beauty',
        title: 'BEAUTY',
        description: 'Daytime and evening makeup for every occasion.',
        image: 'assets/img/beauty.webp',
        heroTitle: 'Beauty',
        heroSubtitle: 'Your beauty, your moment',
        heroDescription: 'From soft everyday elegance to glamorous evening looks, I create makeup that highlights your natural features and personal style.',
        sections: {
          details: true,
          pricing: true,
          preview: true,
          faq: true
        }
      },
      {
        id: 'editorial',
        title: 'EDITORIAL',
        description: 'Creative looks for photoshoots and campaigns.',
        image: 'assets/img/editorial.webp',
        heroTitle: 'Editorial',
        heroSubtitle: 'Where beauty meets creativity',
        heroDescription: 'Expressive makeup concepts for photoshoots, campaigns and creative projects, designed to bring your vision to life.',
        sections: {
          details: true,
          pricing: true,
          preview: true,
          faq: true
        }
      },
      {
        id: 'sfx',
        title: 'SFX & CREATIVE',
        description: 'Special effects and creative transformations.',
        image: 'assets/img/sfx.webp',
        heroTitle: 'SFX & Creative',
        heroSubtitle: 'Beyond ordinary makeup',
        heroDescription: 'From imaginative transformations to dramatic special effects, I bring characters, concepts and extraordinary ideas to life.',
        sections: {
          details: true,
          pricing: true,
          preview: true,
          faq: true
        }
      },
      {
        id: 'eyes',
        title: 'EYES',
        description: 'Expressive eye makeup that makes every glance unforgettable.',
        image: 'assets/img/eyes.webp',
        heroTitle: 'Eyes',
        heroSubtitle: 'Make every glance unforgettable',
        heroDescription: 'Beautifully defined eyes, soft blending and expressive details tailored to your features, style and occasion.',
        sections: {
          details: true,
          pricing: true,
          preview: true,
          faq: true
        }
      }
    ]
  },

  about: {
    image: 'assets/img/lisa.webp',
    eyebrow: 'ABOUT ME',
    title: "Hi, I'm Lisa",
    description: "I'm a freelance makeup artist with a passion for beauty, individuality and creative expression. I create personalized looks that highlight your natural beauty and reflect your personality – with attention to detail, high-quality products and a professional, relaxed approach.",
    fullDescription: `Every client brings a unique personality and vision.
                        My goal is to create a look that feels authentic, beautiful and
                        comfortable. From the first consultation to the finishing touches,
                        I take the time to understand your wishes and bring them to life.
                        Whether it's your wedding day, a professional photoshoot or a
                        special occasion, I approach every project with creativity,
                        precision and a genuine passion for makeup artistry.`
  },

  contact: {
    eyebrow: 'CONTACT',
    title: 'Get in Touch',
    description: "Let's create your perfect look. Feel free to reach out – I’m here for your questions, ideas and bookings.",
    infoItems: [
      {
        id: 'location',
        enabled: true,
        label: 'Service Area',
        value: 'Salzburg & Surroundings',
        note: '(further locations on request)'
      },
      {
        id: 'phone',
        enabled: true,
        label: 'Phone (optional)',
        value: '+43 676 12345678',
        note: ''
      }
    ],
    cta: {
      enabled: true,
      description: 'Use my AI assistant to describe your wishes, share your details and request an appointment.'
    }
  },

  socials: {
    instagram: 'https://www.instagram.com/',
    tiktok: 'https://www.tiktok.com/',
    pinterest: 'https://www.pinterest.com/',
    linkedin: '',
    youtube: '',
    behance: '',
    facebook: '',
    threads: ''
  }
};