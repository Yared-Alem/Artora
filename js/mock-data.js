/**
 * ARTORA — Centralized Mock Data (Ethiopian Creative Marketplace)
 */
(function () {
  'use strict';

  const ARTORA = (window.ARTORA = window.ARTORA || {});

  ARTORA.mockData = {
    accounts: [
      {
        id: 'acc-admin',
        username: 'admin',
        name: 'ARTORA Admin',
        email: 'admin@artora.art',
        password: 'admin123',
        role: 'admin',
        status: 'active'
      },
      {
        id: 'acc-1',
        username: 'rahel',
        name: 'Rahel Tesfaye',
        email: 'rahel@artora.art',
        password: 'customer123',
        role: 'customer',
        status: 'active'
      },
      {
        id: 'acc-2',
        username: 'dawit',
        name: 'Dawit Tadesse',
        email: 'dawit@artora.art',
        password: 'artist123',
        role: 'artist',
        status: 'active'
      },
      {
        id: 'acc-3',
        username: 'marcus',
        name: 'Biniam Alemu',
        email: 'biniam@artora.art',
        password: 'artist123',
        role: 'artist',
        status: 'active'
      },
      {
        id: 'acc-4',
        username: 'mekdes',
        name: 'Mekdes Haile',
        email: 'mekdes@artora.art',
        password: 'artist123',
        role: 'artist',
        status: 'active'
      },
      {
        id: 'acc-5',
        username: 'yohannes',
        name: 'Yohannes Kebede',
        email: 'yohannes@artora.art',
        password: 'artist123',
        role: 'artist',
        status: 'active'
      }
    ],

    artists: {
      dawit: {
        id: 'dawit',
        name: 'Dawit Tadesse',
        specialty: 'Oil Painting & Habesha Impasto',
        location: 'Addis Ababa, Ethiopia',
        avatar: 'images/artists/artist-elena.svg',
        bio: 'Trained at the Alle School of Fine Arts in Addis Ababa, Dawit paints warm textured abstracts inspired by Ethiopian red earth, sunlit highlands, and traditional Tibeb rhythms.',
        portfolio: [
          'images/artworks/artwork-terracotta-dawn.jpg',
          'images/artworks/artwork-botanical-ethereal.svg',
          'images/banners/hero-gallery.svg',
          'images/banners/custom-commission.svg'
        ]
      },
      biniam: {
        id: 'biniam',
        name: 'Biniam Alemu',
        specialty: 'Charcoal & Pencil Drawing',
        location: 'Gondar, Ethiopia',
        avatar: 'images/artists/artist-marcus.svg',
        bio: 'Biniam captures expressive Habesha portraiture and quiet everyday gestures in willow charcoal and archival cotton rag.',
        portfolio: [
          'images/artworks/artwork-solitude-charcoal.jpg',
          'images/banners/custom-commission.svg',
          'images/artworks/artwork-botanical-ethereal.svg',
          'images/banners/hero-gallery.svg'
        ]
      },
      mekdes: {
        id: 'mekdes',
        name: 'Mekdes Haile',
        specialty: 'Digital Art & Tibeb Design',
        location: 'Addis Ababa, Ethiopia',
        avatar: 'images/artists/artist-sora.svg',
        bio: 'Blending Axumite heritage with modernist Tibeb geometry, Mekdes creates archival prints and contemporary Ethiopian visual stories.',
        portfolio: [
          'images/artworks/artwork-axumite-horizon.jpg',
          'images/artworks/artwork-atelier-typography.svg',
          'images/banners/hero-gallery.svg',
          'images/artworks/artwork-terracotta-dawn.jpg'
        ]
      },
      yohannes: {
        id: 'yohannes',
        name: 'Yohannes Kebede',
        specialty: 'Fine-Art Photography',
        location: 'Lalibela, Ethiopia',
        avatar: 'images/artists/artist-mateo.svg',
        bio: 'Documenting Ethiopia’s rock-hewn churches, sunlit stone arches, and highland morning mist on medium-format film.',
        portfolio: [
          'images/artworks/artwork-golden-arch.svg',
          'images/banners/hero-gallery.svg',
          'images/artworks/artwork-atelier-typography.svg',
          'images/banners/custom-commission.svg'
        ]
      }
    },

    artworks: {
      'art-1': {
        id: 'art-1',
        title: 'Entoto Terracotta Dawn',
        artistId: 'dawit',
        artistName: 'Dawit Tadesse',
        category: 'Painting',
        style: 'Impasto & Earth',
        price: 6800,
        popularity: 96,
        createdAt: '2026-12-14',
        trending: true,
        availability: 'Available',
        dimensions: '80 × 100 cm',
        medium: 'Oil & natural earth pigment on Ethiopian linen',
        image: 'images/artworks/artwork-terracotta-dawn.jpg',
        description: 'Sweeping palette-knife impasto layers inspired by morning light rising over the Entoto hills in burnt terracotta, warm ivory, and charcoal.'
      },
      'art-2': {
        id: 'art-2',
        title: 'Solitude in Charcoal',
        artistId: 'biniam',
        artistName: 'Biniam Alemu',
        category: 'Pencil Drawing',
        style: 'Charcoal Portraiture',
        price: 4200,
        popularity: 92,
        createdAt: '2026-12-13',
        trending: true,
        availability: 'Available',
        dimensions: '45 × 60 cm',
        medium: 'Willow charcoal & graphite on 300gsm cotton rag',
        image: 'images/artworks/artwork-solitude-charcoal.jpg',
        description: 'An intimate figurative profile built with delicate cross-hatching and soft chamois tonal transitions.'
      },
      'art-3': {
        id: 'art-3',
        title: 'Abyssinian Botanical',
        artistId: 'dawit',
        artistName: 'Dawit Tadesse',
        category: 'Illustration',
        style: 'Botanical Ink',
        price: 2400,
        popularity: 79,
        createdAt: '2026-12-15',
        trending: false,
        availability: 'Available',
        dimensions: '40 × 50 cm',
        medium: 'Sepia ink & gouache wash on archival ivory paper',
        image: 'images/artworks/artwork-botanical-ethereal.svg',
        description: 'Koseret and wild Ethiopian olive branches rendered in fine ink over terracotta and highland green washes.'
      },
      'art-4': {
        id: 'art-4',
        title: 'Lalibela Stone Light',
        artistId: 'yohannes',
        artistName: 'Yohannes Kebede',
        category: 'Photography',
        style: 'Sacred Stone',
        price: 3500,
        popularity: 88,
        createdAt: '2026-12-11',
        trending: true,
        availability: 'Limited (3 Left)',
        dimensions: '60 × 75 cm',
        medium: 'Medium-format analog C-print, signed edition of 10',
        image: 'images/artworks/artwork-golden-arch.svg',
        description: 'Golden hour sunlight slicing through carved volcanic tuff stone arches in Lalibela.'
      },
      'art-5': {
        id: 'art-5',
        title: 'Axumite Horizon',
        artistId: 'mekdes',
        artistName: 'Mekdes Haile',
        category: 'Digital Art',
        style: 'Surreal Highlands',
        price: 2900,
        popularity: 94,
        createdAt: '2026-12-15',
        trending: true,
        availability: 'Available',
        dimensions: '50 × 60 cm',
        medium: 'Archival pigment giclée on Hahnemühle Photo Rag',
        image: 'images/artworks/artwork-axumite-horizon.jpg',
        description: 'Monumental Axum stelae silhouetted against tranquil Simien mountain ridges beneath a copper-ivory sky.'
      },
      'art-6': {
        id: 'art-6',
        title: 'Tibeb Geometry No. 4',
        artistId: 'mekdes',
        artistName: 'Mekdes Haile',
        category: 'Graphic Design',
        style: 'Tibeb Geometry',
        price: 1950,
        popularity: 83,
        createdAt: '2026-12-09',
        trending: false,
        availability: 'Sold Out',
        dimensions: '50 × 70 cm',
        medium: 'Screenprint on 320gsm cotton stock',
        image: 'images/artworks/artwork-atelier-typography.svg',
        description: 'Modernist graphic print celebrating traditional Ethiopian Tibeb diamond symmetry in terracotta, ochre gold, and highland green.'
      }
    },

    submissions: [
      {
        id: 'sub-seed-1',
        title: 'Addis Courtyard Study',
        artistId: 'dawit',
        artistEmail: 'dawit@artora.art',
        artistName: 'Dawit Tadesse',
        artistAvatar: 'images/artists/artist-elena.svg',
        category: 'Painting',
        postType: 'sale',
        price: 5400,
        availability: 'Available',
        dimensions: '60 × 75 cm',
        medium: 'Oil & natural terracotta pigment on linen',
        caption: 'Submitted for gallery review — warm afternoon study painted in Addis Ababa.',
        image: 'images/artworks/artwork-terracotta-dawn.jpg',
        status: 'pending',
        submittedAt: '2026-12-15'
      },
      {
        id: 'sub-seed-2',
        title: 'Gondar Evening Sketch',
        artistId: 'biniam',
        artistEmail: 'biniam@artora.art',
        artistName: 'Biniam Alemu',
        artistAvatar: 'images/artists/artist-marcus.svg',
        category: 'Pencil Drawing',
        postType: 'showcase',
        price: 0,
        availability: 'Showcase',
        dimensions: '35 × 50 cm',
        medium: 'Willow charcoal on cotton rag',
        caption: 'Creative showcase study awaiting admin approval before appearing in the feed.',
        image: 'images/artworks/artwork-solitude-charcoal.jpg',
        status: 'pending',
        submittedAt: '2026-12-15'
      }
    ],

    applications: [
      {
        id: 'app-1',
        name: 'Selamawit Bekele',
        email: 'selam.studio@artora.art',
        specialty: 'Illustration & Gouache',
        location: 'Bahir Dar, Ethiopia',
        status: 'pending'
      },
      {
        id: 'app-2',
        name: 'Solomon Girma',
        email: 'solomon.print@artora.art',
        specialty: 'Graphic Design',
        location: 'Hawassa, Ethiopia',
        status: 'pending'
      }
    ],

    categories: [
      'Pencil Drawing',
      'Painting',
      'Digital Art',
      'Graphic Design',
      'Photography',
      'Illustration'
    ],

    orders: [
      {
        id: 'ORD-1042',
        customerName: 'Rahel Tesfaye',
        customerEmail: 'rahel@artora.art',
        artistId: 'dawit',
        artistName: 'Dawit Tadesse',
        artworkId: 'art-1',
        artworkTitle: 'Entoto Terracotta Dawn',
        price: 6800,
        status: 'Pending',
        createdAt: '2026-12-14'
      },
      {
        id: 'ORD-1018',
        customerName: 'Rahel Tesfaye',
        customerEmail: 'rahel@artora.art',
        artistId: 'yohannes',
        artistName: 'Yohannes Kebede',
        artworkId: 'art-4',
        artworkTitle: 'Lalibela Stone Light',
        price: 3500,
        status: 'Delivered',
        createdAt: '2026-12-08'
      }
    ],

    customRequests: [
      {
        id: 'REQ-209',
        customerName: 'Rahel Tesfaye',
        customerEmail: 'rahel@artora.art',
        artistName: 'Dawit Tadesse',
        category: 'Painting',
        budget: 4500,
        description: 'Warm Ethiopian coffee ceremony palette in terracotta, gold, and ivory, 60 × 80 cm.',
        references: [],
        proposalPrice: 4800,
        proposalNote: 'Includes preliminary color sketch and stretched Ethiopian linen canvas.',
        status: 'Proposal Sent',
        createdAt: '2026-12-13'
      }
    ],

    reports: [
      {
        id: 'REP-101',
        targetType: 'Comment',
        targetTitle: 'Off-topic promotional link on "Entoto Terracotta Dawn"',
        reportedBy: 'Rahel Tesfaye',
        reason: 'External spam link',
        status: 'pending',
        createdAt: '2026-12-15'
      }
    ],

    notifications: [
      {
        id: 'NOTIF-1',
        role: 'customer',
        message: 'Dawit Tadesse sent a custom artwork proposal (4,800 Br) for REQ-209.',
        read: false,
        createdAt: '2026-12-15'
      },
      {
        id: 'NOTIF-2',
        role: 'artist',
        message: 'New order #ORD-1042 received for Entoto Terracotta Dawn (6,800 Br).',
        read: false,
        createdAt: '2026-12-14'
      }
    ]
  };
})();
