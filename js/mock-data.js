/**
 * ARTORA — Centralized Mock Data (Frontend Prototype Database)
 *
 * Edit this file to add or customize mock accounts, artists, artworks,
 * submissions, orders, custom requests, categories, and notifications.
 * Runtime changes (new registrations, orders, uploads, approvals) are
 * persisted in browser localStorage on top of this initial dataset.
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
        username: 'clara',
        name: 'Clara Moreau',
        email: 'clara@artora.art',
        password: 'customer123',
        role: 'customer',
        status: 'active'
      },
      {
        id: 'acc-2',
        username: 'elena',
        name: 'Elena Rostova',
        email: 'elena@artora.art',
        password: 'artist123',
        role: 'artist',
        status: 'active'
      },
      {
        id: 'acc-3',
        username: 'marcus',
        name: 'Marcus Vance',
        email: 'marcus@artora.art',
        password: 'artist123',
        role: 'artist',
        status: 'active'
      },
      {
        id: 'acc-4',
        username: 'sora',
        name: 'Sora Takahashi',
        email: 'sora@artora.art',
        password: 'artist123',
        role: 'artist',
        status: 'active'
      },
      {
        id: 'acc-5',
        username: 'mateo',
        name: 'Mateo Alverez',
        email: 'mateo@artora.art',
        password: 'artist123',
        role: 'artist',
        status: 'active'
      }
    ],

    artists: {
      elena: {
        id: 'elena',
        name: 'Elena Rostova',
        specialty: 'Oil Painting & Impasto',
        location: 'Florence, Italy',
        avatar: 'images/artists/artist-elena.svg',
        bio: 'Trained in classical restoration in Florence, Elena paints tactile contemporary abstracts using natural earth pigments, terracotta oxides, and palette knives on raw Belgian linen.',
        portfolio: [
          'images/artworks/artwork-terracotta-dawn.jpg',
          'images/artworks/artwork-botanical-ethereal.svg',
          'images/banners/hero-gallery.svg'
        ]
      },
      marcus: {
        id: 'marcus',
        name: 'Marcus Vance',
        specialty: 'Charcoal & Pencil Drawing',
        location: 'London, United Kingdom',
        avatar: 'images/artists/artist-marcus.svg',
        bio: 'Marcus explores human quietude and architectural light through willow charcoal, compressed graphite, and archival cotton paper.',
        portfolio: [
          'images/artworks/artwork-solitude-charcoal.jpg',
          'images/banners/custom-commission.svg',
          'images/artworks/artwork-botanical-ethereal.svg'
        ]
      },
      sora: {
        id: 'sora',
        name: 'Sora Takahashi',
        specialty: 'Digital Art & Graphic Design',
        location: 'Tokyo, Japan',
        avatar: 'images/artists/artist-sora.svg',
        bio: 'Blending modernist Swiss grids with serene surreal landscapes, Sora produces museum-grade giclée editions and architectural poster prints.',
        portfolio: [
          'images/artworks/artwork-dreamscape-digital.svg',
          'images/artworks/artwork-atelier-typography.svg',
          'images/banners/hero-gallery.svg'
        ]
      },
      mateo: {
        id: 'mateo',
        name: 'Mateo Alverez',
        specialty: 'Fine-Art Photography',
        location: 'Seville, Spain',
        avatar: 'images/artists/artist-mateo.svg',
        bio: 'Working exclusively with medium-format film, Mateo documents Mediterranean geometry, sunlit clay archways, and tranquil shadow play.',
        portfolio: [
          'images/artworks/artwork-golden-arch.svg',
          'images/banners/hero-gallery.svg',
          'images/artworks/artwork-atelier-typography.svg'
        ]
      }
    },

    artworks: {
      'art-1': {
        id: 'art-1',
        title: 'Terracotta Dawn',
        artistId: 'elena',
        artistName: 'Elena Rostova',
        category: 'Painting',
        price: 680,
        availability: 'Available',
        dimensions: '80 × 100 cm',
        medium: 'Oil & earth pigment on Belgian linen',
        image: 'images/artworks/artwork-terracotta-dawn.jpg',
        description: 'Sweeping palette-knife impasto layers in burnt terracotta, warm ivory, and charcoal create rich physical depth and warm gallery presence.'
      },
      'art-2': {
        id: 'art-2',
        title: 'Solitude in Charcoal',
        artistId: 'marcus',
        artistName: 'Marcus Vance',
        category: 'Pencil Drawing',
        price: 420,
        availability: 'Available',
        dimensions: '45 × 60 cm',
        medium: 'Willow charcoal & graphite on 300gsm cotton rag',
        image: 'images/artworks/artwork-solitude-charcoal.jpg',
        description: 'An intimate figurative profile built with delicate cross-hatching and soft chamois tonal transitions. Ships framed or unframed.'
      },
      'art-3': {
        id: 'art-3',
        title: 'Botanical Ethereal',
        artistId: 'elena',
        artistName: 'Elena Rostova',
        category: 'Illustration',
        price: 240,
        availability: 'Available',
        dimensions: '40 × 50 cm',
        medium: 'Sepia ink & gouache wash on archival ivory paper',
        image: 'images/artworks/artwork-botanical-ethereal.svg',
        description: 'Organic fig and olive branches rendered in fine archival ink over layered terracotta and olive-sage gouache washes.'
      },
      'art-4': {
        id: 'art-4',
        title: 'Golden Archway',
        artistId: 'mateo',
        artistName: 'Mateo Alverez',
        category: 'Photography',
        price: 350,
        availability: 'Limited (3 Left)',
        dimensions: '60 × 75 cm',
        medium: 'Medium-format analog C-print, signed edition of 10',
        image: 'images/artworks/artwork-golden-arch.svg',
        description: 'Captured at late afternoon in Seville, highlighting crisp diagonal shadows across sun-baked clay architecture.'
      },
      'art-5': {
        id: 'art-5',
        title: 'Dreamscape Monoliths',
        artistId: 'sora',
        artistName: 'Sora Takahashi',
        category: 'Digital Art',
        price: 290,
        availability: 'Available',
        dimensions: '50 × 60 cm',
        medium: 'Archival pigment giclée on Hahnemühle Photo Rag',
        image: 'images/artworks/artwork-dreamscape-digital.svg',
        description: 'Sculpted sandstone monoliths suspended over tranquil desert dunes beneath a warm copper-ivory horizon.'
      },
      'art-6': {
        id: 'art-6',
        title: 'Atelier Form No. 4',
        artistId: 'sora',
        artistName: 'Sora Takahashi',
        category: 'Graphic Design',
        price: 195,
        availability: 'Sold Out',
        dimensions: '50 × 70 cm',
        medium: 'Screenprint on 320gsm muted beige cotton stock',
        image: 'images/artworks/artwork-atelier-typography.svg',
        description: 'Balanced modernist geometry inspired by mid-century exhibition posters in charcoal, warm beige, and terracotta.'
      }
    },

    submissions: [
      {
        id: 'sub-seed-1',
        title: 'Amber Courtyard Study',
        artistId: 'elena',
        artistName: 'Elena Rostova',
        artistAvatar: 'images/artists/artist-elena.svg',
        category: 'Painting',
        postType: 'sale',
        price: 540,
        availability: 'Available',
        dimensions: '60 × 75 cm',
        medium: 'Oil & natural terracotta pigment on linen',
        caption: 'Submitted for gallery review — warm afternoon study painted in Florence.',
        image: 'images/artworks/artwork-terracotta-dawn.jpg',
        status: 'pending',
        submittedAt: '2026-12-15'
      },
      {
        id: 'sub-seed-2',
        title: 'Evening Graphite Sketch',
        artistId: 'marcus',
        artistName: 'Marcus Vance',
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
        name: 'Nadia Al-Mansoor',
        email: 'nadia.studio@artora.art',
        specialty: 'Illustration & Gouache',
        location: 'Amman, Jordan',
        status: 'pending'
      },
      {
        id: 'app-2',
        name: 'Liam O’Connor',
        email: 'liam.print@artora.art',
        specialty: 'Graphic Design',
        location: 'Dublin, Ireland',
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
        customerName: 'Clara Moreau',
        customerEmail: 'clara@artora.art',
        artistId: 'elena',
        artistName: 'Elena Rostova',
        artworkId: 'art-1',
        artworkTitle: 'Terracotta Dawn',
        price: 680,
        status: 'Pending',
        createdAt: '2026-12-14'
      },
      {
        id: 'ORD-1018',
        customerName: 'Clara Moreau',
        customerEmail: 'clara@artora.art',
        artistId: 'mateo',
        artistName: 'Mateo Alverez',
        artworkId: 'art-4',
        artworkTitle: 'Golden Archway',
        price: 350,
        status: 'Delivered',
        createdAt: '2026-12-08'
      }
    ],

    customRequests: [
      {
        id: 'REQ-209',
        customerName: 'Clara Moreau',
        customerEmail: 'clara@artora.art',
        artistName: 'Elena Rostova',
        category: 'Painting',
        budget: 450,
        description: 'Warm Mediterranean courtyard palette in terracotta and ivory, 60 × 80 cm.',
        references: [],
        proposalPrice: 480,
        proposalNote: 'Includes preliminary color sketch and museum-grade stretched linen canvas.',
        status: 'Proposal Sent',
        createdAt: '2026-12-13'
      }
    ],

    reports: [
      {
        id: 'REP-101',
        targetType: 'Comment',
        targetTitle: 'Off-topic promotional link on "Terracotta Dawn"',
        reportedBy: 'Clara Moreau',
        reason: 'External spam link',
        status: 'pending',
        createdAt: '2026-12-15'
      }
    ],

    notifications: [
      {
        id: 'NOTIF-1',
        role: 'customer',
        message: 'Elena Rostova sent a custom artwork proposal ($480) for REQ-209.',
        read: false,
        createdAt: '2026-12-15'
      },
      {
        id: 'NOTIF-2',
        role: 'artist',
        message: 'New order #ORD-1042 received for Terracotta Dawn ($680).',
        read: false,
        createdAt: '2026-12-14'
      }
    ]
  };
})();
