# ARTORA — Creative Social Marketplace

**Tagline:** *Discover Artists. Explore Creativity. Own Art.*

## Project Structure

```text
ARTORA/
├── index.html                  # Homepage (Hero, Categories, Featured Feed, Artists, Artwork, Student Credit)
├── pages/
│   ├── explore.html            # Explore & search across categories
│   ├── gallery.html            # Artwork Marketplace Gallery with filters
│   ├── artists.html            # Artist directory (specialty & location filters)
│   ├── feed.html               # Creative Social Feed (photo & video posts)
│   ├── custom-order.html       # Custom Artwork Request with image upload preview
│   ├── login.html              # Dedicated Login page
│   ├── register.html           # Dedicated Registration page (Customer / Artist pending approval)
│   ├── about.html              # About ARTORA
│   └── contact.html            # Contact form
├── css/
│   ├── style.css               # Design tokens & base layouts
│   ├── components.css          # Navbar, cards, buttons, modals, drawers & credit bar
│   └── responsive.css          # Tablet & mobile responsive rules
├── js/
│   ├── main.js                 # Catalog data, path helpers & quick-view previews
│   ├── navigation.js           # Sticky header, mobile menu & search modal
│   ├── authentication.js       # Auth-gate modal & frontend demo session
│   ├── cart.js                 # Auth-gated order & slide-over cart drawer
│   ├── feed.js                 # Likes, comments, share & saved favorites
│   └── gallery.js              # Filtering logic for explore, gallery & artists pages
└── images/
    ├── artworks/               # Put your artwork photos here
    ├── artists/                # Put your artist profile photos here
    └── banners/                # Put your hero & commission banner photos here
```

## How to Add Your Own Images
1. Copy your `.jpg`, `.png`, or `.webp` files into `images/artworks/`, `images/artists/`, or `images/banners/`.
2. Update the `src="..."` path on the `<img>` tags in `index.html` (marked with `<!-- ADD YOUR IMAGE ... -->`) or `pages/feed.html`.
3. Also update the matching image paths in `js/main.js` under `ARTORA.data.artworks` and `ARTORA.data.artists` so `explore.html`, `gallery.html`, `artists.html`, and Quick-View previews display your new images too.

## How to Add Your Name, ID, and Section
Open `index.html` and scroll to the bottom inside `<footer>` (`#student-credit`), then replace `[Your Name]`, `[Your Student ID]`, and `[Your Section]` with your details.

## Frontend-Only Scope (Before Stage 8 Backend Integration)
- Login, registration, cart items, likes, and saved favorites run locally via `localStorage` for demonstration.
- Artist registrations are marked *Pending Admin Approval*; Admin roles cannot be self-assigned.
- Supabase Authentication, PostgreSQL (16 tables + RLS), and Storage are planned for Stage 8.
