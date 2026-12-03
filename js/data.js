/* ============================================================
   NEEV COLLECTION — shop data
   Edit this file to update contact details, products & posts.
   ============================================================ */
window.NEEV = {
  shop: {
    name: "Neev Collection",
    tagline: "Your Style, Our Passion",
    phone: "8866788116",
    phoneDisplay: "+91 88667 88116",
    whatsapp: "918866788116",
    instagram: "https://www.instagram.com/neevcollection_/",
    instagramHandle: "@neevcollection_",
    address: [
      "Shop No. 5, First Floor, Aaravi 156",
      "Nr. Safal Parisar-1, B/h Sun South Street",
      "South Bopal, Ahmedabad, Gujarat 380057"
    ],
    mapsLink: "https://share.google/JLtvxT6cemDbBlR8c",
    mapsEmbed: "https://www.google.com/maps?q=Neev+Collection,+Aaravi+156,+South+Bopal,+Ahmedabad+380057&output=embed",
    hours: "Open daily · 10:00 AM – 8:30 PM",
    rating: "4.8",
    reviewCount: "12",
    stitchingFrom: 700
  },


  /* ============================================================
     10 REAL DRESSES from @neevcollection_ — rebuilt as 3D models
     using the actual fabric cut from each Instagram post.
     type: kurti | anarkali | dress | tiered | top
     fab: { file, pw, ph }  (pw/ph = swatch size in source pixels)
     ============================================================ */
  dresses: [
    {
      id: "navy-daisy", name: "Navy Daisy Kurta Set", cat: "Kurtis", type: "kurti", sleeve: "3/4",
      body: { file: "navy-daisy-body", pw: 150, ph: 200 },
      pants: { color: "#f3efe6", style: "palazzo" },
      bg: "#dfe7f3",
      note: "Premium cotton kurta in deep navy with a bold white daisy print, paired with a crisp white palazzo.",
      tags: ["2 piece set", "Cotton", "Embroidered neckline"],
      post: "https://www.instagram.com/p/De0yt_mua0D/"
    },
    {
      id: "pink-buti", name: "Pink Buti Kurti Set", cat: "Kurtis", type: "kurti", sleeve: "bell",
      body: { file: "pink-buti-body", pw: 160, ph: 210 },
      pants: { same: true, style: "straight" },
      bg: "#fbe1e8",
      note: "Soft, comfortable kurti in rose pink with an all-over white buti print and flared bell sleeves.",
      tags: ["Kurti + pant", "Bell sleeves", "Everyday & festive"],
      post: "https://www.instagram.com/p/DeqnbmbOnJJ/"
    },
    {
      id: "white-chikan", name: "White Embroidered Anarkali", cat: "Designer Dresses", type: "anarkali", sleeve: "3/4",
      body: { file: "white-chikan-body", pw: 90, ph: 140 },
      yoke: { file: "white-chikan-yoke", w: .62, h: .62, y: -.32 },
      dupatta: { same: true },
      bg: "#f1ecf6",
      note: "A breezy white anarkali with a pink and purple floral embroidered yoke and a matching dupatta.",
      tags: ["Embroidered yoke", "With dupatta", "Cotton"],
      post: "https://www.instagram.com/p/DeOJQo3MU7v/"
    },
    {
      id: "teal-suit", name: "Teal 3 Piece Suit", cat: "3 Piece Suits", type: "kurti", sleeve: "3/4",
      body: { file: "teal-suit-body", pw: 110, ph: 160 },
      pants: { file: "teal-suit-print", pw: 75, ph: 130, style: "straight" },
      dupatta: { file: "teal-suit-print", pw: 75, ph: 130 },
      bg: "#dcefee",
      note: "Solid teal kurta with a notched neck, paired with a printed straight pant and matching printed dupatta.",
      tags: ["Top + bottom + dupatta", "Printed dupatta", "Straight pant"],
      post: "https://www.instagram.com/p/DeLh6HEMAMH/"
    },
    {
      id: "green-coord", name: "Pista Embroidered Co-ord", cat: "Co-ord Sets", type: "top", sleeve: "3/4",
      body: { file: "green-coord-body", pw: 60, ph: 80 },
      motif: { file: "green-coord-motif", w: .5, h: .5, y: -.62 },
      pants: { same: true, style: "straight" },
      bg: "#e8f1d9",
      note: "Pista green co-ord with a bright floral embroidered motif, a relaxed top and straight-fit bottoms.",
      tags: ["Co-ord set", "Floral embroidery", "Relaxed fit"],
      post: "https://www.instagram.com/p/DeI6gUysv9s/"
    },
    {
      id: "lavender-floral", name: "Lavender Floral Tiered Set", cat: "Co-ord Sets", type: "tiered", sleeve: "short",
      body: { file: "lavender-floral-body", pw: 100, ph: 110 },
      bg: "#ece6fa",
      note: "Lavender floral co-ord with short pom-pom sleeves, a tie-up waist and a flowy tiered bottom.",
      tags: ["Tiered", "Short sleeves", "Floral print"],
      post: "https://www.instagram.com/p/DeGWQ7iMg2c/"
    },
    {
      id: "pink-floral", name: "Blush Floral Midi Set", cat: "Co-ord Sets", type: "dress", sleeve: "3/4",
      body: { file: "pink-floral-body", pw: 100, ph: 150 },
      border: { file: "pink-floral-border", pw: 190, ph: 90, h: .55 },
      bg: "#fbe8ea",
      note: "V-neck blush pink set with a fitted bodice, a flowy bottom and a rose floral border.",
      tags: ["V-neck", "Floral border", "3/4 sleeves"],
      post: "https://www.instagram.com/p/Dd-pUnXM5Fe/"
    },
    {
      id: "blue-black", name: "Indigo Floral Top & Black Palazzo", cat: "Co-ord Sets", type: "top", sleeve: "none", short: true,
      body: { file: "blue-black-top", pw: 110, ph: 90 },
      pants: { file: "blue-black-body", pw: 150, ph: 160, style: "palazzo" },
      bg: "#dde6f5",
      note: "Indigo floral handkerchief-hem top paired with wide-leg black palazzo pants with embroidered detail.",
      tags: ["Co-ord set", "Wide-leg palazzo", "Floral top"],
      post: "https://www.instagram.com/p/Dd0TYH3MUjF/"
    },
    {
      id: "mustard-anarkali", name: "Mustard Buti Anarkali Set", cat: "Designer Dresses", type: "anarkali", sleeve: "none",
      body: { file: "mustard-anarkali-body", pw: 110, ph: 150 },
      pants: { same: true, style: "straight" },
      bg: "#f7ead0",
      note: "Sleeveless mustard anarkali with a gold medallion print and a flowing flared hem. Made for everyday and festive wear.",
      tags: ["Anarkali", "Sleeveless", "Kurta set"],
      post: "https://www.instagram.com/p/DdVbSTLsEbv/"
    },
    {
      id: "rose-zari", name: "Rose Zari Suit with Dupatta", cat: "3 Piece Suits", type: "kurti", sleeve: "3/4", long: true,
      body: { file: "rose-zari-body", pw: 85, ph: 200 },
      border: { file: "rose-zari-border", pw: 170, ph: 62, h: .38 },
      yoke: { file: "rose-zari-yoke", w: .17, h: .55, y: -.3 },
      pants: { same: true, style: "straight" },
      dupatta: { same: true },
      bg: "#f6e1e4",
      note: "Dusty rose suit with zari butis, a gold embroidered hem and placket, and a matching dupatta.",
      tags: ["3 piece suit", "Zari embroidery", "Occasion wear"],
      post: "https://www.instagram.com/p/Dc-T56MsC-C/"
    }
  ],

  /* Real looks from the Neev Collection Instagram */
  looks: [
    {
      id: "georgette-anarkali",
      name: "Ivory Georgette Anarkali Set",
      cat: "Designer Dresses",
      img: "assets/img/looks/anarkali-model.jpg",
      note: "Premium georgette set with delicate floral embroidery and a flowy dupatta. Comfortable and right for every occasion.",
      tags: ["Georgette", "Floral embroidery", "Flowy dupatta"],
      offer: "Get 10% off",
      hotspots: [
        { x: 50, y: 22, label: "Embroidered yoke" },
        { x: 18, y: 45, label: "Flowy dupatta" },
        { x: 55, y: 66, label: "Flared georgette hem" }
      ]
    },
    {
      id: "navy-buti-kurti",
      name: "Navy Buti Kurti Set",
      cat: "Kurtis",
      img: "assets/img/looks/sale-a.jpg",
      note: "Deep navy kurti with all-over silver buti, a straight cut and matching pants. Easy, everyday ethnic.",
      tags: ["2-piece set", "Buti print", "Straight cut"],
      hotspots: [
        { x: 50, y: 32, label: "Embroidered neckline" },
        { x: 48, y: 70, label: "All-over buti" }
      ]
    },
    {
      id: "blue-suit",
      name: "Azure 3-Piece Suit",
      cat: "3 Piece Suits",
      img: "assets/img/looks/sale-b.jpg",
      note: "Kurta, pants and dupatta in a soft azure print with a printed dupatta. The complete 3-piece look.",
      tags: ["3-piece", "Printed dupatta", "Festive"],
      hotspots: [
        { x: 46, y: 35, label: "Printed kurta" },
        { x: 75, y: 55, label: "Matching dupatta" }
      ]
    },
    {
      id: "mother-daughter",
      name: "Mother–Daughter Custom Set",
      cat: "Custom Stitching",
      img: "assets/img/looks/cust-a.jpg",
      note: "Matching red flared dresses stitched for a real customer and her little one. Your fabric, your idea, our stitching.",
      tags: ["Custom stitched", "Twinning", "Real customer"],
      hotspots: [
        { x: 62, y: 45, label: "Fitted bodice" },
        { x: 25, y: 62, label: "Kid's puff sleeves" }
      ]
    },
    {
      id: "zari-v-kurti",
      name: "Ivory Zari V-Neck Kurti",
      cat: "Custom Stitching",
      img: "assets/img/looks/cust-b.jpg",
      note: "An ivory flared kurti with a gold zari V-yoke, custom stitched to the customer's design.",
      tags: ["Zari yoke", "A-line flare", "Personalised fit"],
      hotspots: [
        { x: 50, y: 25, label: "Gold zari V-yoke" },
        { x: 50, y: 72, label: "Soft flared hem" }
      ]
    },
    {
      id: "lehenga-jacket",
      name: "Festive Lehenga & Jacket Looks",
      cat: "Custom Stitching",
      img: "assets/img/looks/tailor-a.jpg",
      note: "Printed jacket over a red lehenga, tailored for mother and daughter. Bring your outfit ideas and we'll stitch them.",
      tags: ["Lehenga", "Printed jacket", "Occasion wear"],
      hotspots: [
        { x: 55, y: 30, label: "Printed jacket" },
        { x: 55, y: 75, label: "Flared lehenga" }
      ]
    },
    {
      id: "green-halter",
      name: "Olive Halter Blouse",
      cat: "Blouses",
      img: "assets/img/looks/blouse-b.jpg",
      note: "A custom-stitched olive halter blouse with an open keyhole back. A customer's own design.",
      tags: ["Halter neck", "Open back", "Perfect fit"],
      hotspots: [
        { x: 50, y: 30, label: "Keyhole back" },
        { x: 50, y: 82, label: "Clean finishing" }
      ]
    },
    {
      id: "kids-pink",
      name: "Pink Floral Kids Set",
      cat: "Kids Wear",
      img: "assets/img/looks/kids.jpg",
      note: "Crop top and skirt with puff sleeves, a square neckline and soft pink florals. Custom stitched for little stars.",
      tags: ["Kids", "Puff sleeves", "Soft fabric"],
      hotspots: [
        { x: 72, y: 35, label: "Puff sleeves" },
        { x: 30, y: 72, label: "Floral skirt" }
      ]
    }
  ],

  /* Category cards ("Pick a Style") */
  categories: [
    { name: "Kurtis", sub: "Everyday to festive", color: "#1f6feb", still: "navy-daisy" },
    { name: "Co-ord Sets", sub: "Matching & modern", color: "#e8590c", still: "green-coord" },
    { name: "3 Piece Suits", sub: "Kurta · Pant · Dupatta", color: "#0ca678", still: "teal-suit" },
    { name: "Designer Dresses", sub: "Anarkalis & gowns", color: "#d6336c", still: "white-chikan" },
    { name: "Custom Stitching", sub: "From ₹700", color: "#7048e8", still: "rose-zari" },
    { name: "Midi Sets", sub: "Flowy & floral", color: "#f08c00", still: "pink-floral", link: "collection.html#co-ord-sets" },
    { name: "Palazzo Sets", sub: "Wide-leg comfort", color: "#2b8a3e", still: "blue-black", link: "collection.html#co-ord-sets" },
    { name: "Anarkalis", sub: "Flowing & festive", color: "#c2255c", still: "mustard-anarkali", link: "collection.html#designer-dresses" }
  ],

  /* Kurtis on the 3D rail — palette + print style for each */
  rail: [
    { name: "Indigo Buti", cat: "Kurtis", base: "#1c3f8f", ink: "#e9eef9", print: "buti" },
    { name: "Rani Bandhani", cat: "Kurtis", base: "#c2185b", ink: "#ffe3ef", print: "bandhani" },
    { name: "Mustard Block", cat: "Co-ord Sets", base: "#e0a526", ink: "#7a2e0e", print: "block" },
    { name: "Mint Chikan", cat: "Kurtis", base: "#9fd8c3", ink: "#ffffff", print: "chikan" },
    { name: "Maroon Zari", cat: "3 Piece Suits", base: "#6d1530", ink: "#e5c06a", print: "zari" },
    { name: "Azure Ikat", cat: "3 Piece Suits", base: "#2f7fc1", ink: "#f1f7ff", print: "ikat" },
    { name: "Ivory Georgette", cat: "Designer Dresses", base: "#efe6d6", ink: "#b08a4a", print: "floral" },
    { name: "Peach Leheriya", cat: "Co-ord Sets", base: "#f6a58c", ink: "#fff4ee", print: "leheriya" },
    { name: "Emerald Paisley", cat: "Designer Dresses", base: "#0f6b4f", ink: "#f3d27a", print: "paisley" },
    { name: "Lilac Stripe", cat: "Kurtis", base: "#a78bdb", ink: "#ffffff", print: "stripe" },
    { name: "Coral Floral", cat: "Co-ord Sets", base: "#ee6a5a", ink: "#fff1d6", print: "floral" },
    { name: "Navy Zari", cat: "3 Piece Suits", base: "#14213d", ink: "#d8b25a", print: "zari" }
  ],

  /* Instagram posts (images saved locally, links to the real posts) */
  posts: [
    { img: "assets/img/posts/anarkali.jpg", url: "https://www.instagram.com/neevcollection_/p/DgHHTNlMzK0/", title: "Grace in Every Thread" },
    { img: "assets/img/posts/kids-floral.jpg", url: "https://www.instagram.com/neevcollection_/p/DgJzk6pCYiA/", title: "Custom Stitching for Kids" },
    { img: "assets/img/posts/tailoring.jpg", url: "https://www.instagram.com/neevcollection_/p/DgMUbjEiy-5/", title: "Custom Stitching, Made Beautiful" },
    { img: "assets/img/posts/post-nov30.jpg", url: "https://www.instagram.com/neevcollection_/p/DgZKsIHgvc9/", title: "Stitching Available" },
    { img: "assets/img/posts/custom-stitch.jpg", url: "https://www.instagram.com/neevcollection_/p/DgEnUCRM1R3/", title: "Your Style, Your Fit" },
    { img: "assets/img/posts/blouse.jpg", url: "https://www.instagram.com/neevcollection_/p/Df_RjkvMVKQ/", title: "A Customer's Custom Look" },
    { img: "assets/img/posts/poster-nov15.jpg", url: "https://www.instagram.com/neevcollection_/p/DfyX01bsYrp/", title: "Shop Resumes Today" },
    { img: "assets/img/posts/hamper.jpg", url: "https://www.instagram.com/neevcollection_/p/DfjDawSM9qq/", title: "Happy Diwali New Year" },
    { img: "assets/img/posts/text-nov07.jpg", url: "https://www.instagram.com/neevcollection_/p/DfdxW83MZOf/", title: "Happy Diwali" },
    { img: "assets/img/posts/stitch-700.jpg", url: "https://www.instagram.com/neevcollection_/p/DgCA5G2sfPE/", title: "Stitching from ₹700" }
  ],

  reviews: [
    { text: "Good place, nice clothing options & great staff", by: "Google review" },
    { text: "Great experience. I purchased for my bhabhi and all designs were great.", by: "Google review" },
    { text: "Very professional service, good collection and friendly staff", by: "Google review" }
  ]
};
