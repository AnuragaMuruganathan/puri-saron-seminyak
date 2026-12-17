export const BOOK = 'https://www.swiftbook.io/inst/#home?propertyId=622MT5M1FLGTQ3QydCadZ2IKSmPD00vJNUaCQwMDI=&JDRN=Y';
export const EMAIL = 'info@purisaronseminyak.com';
export const PHONE = '+62 361 731 007';
export const WHATSAPP = '6281238688255';
export const MAP = 'https://www.google.com/maps/search/?api=1&query=Puri+Saron+Hotel+Seminyak+Jl.+Camplung+Tanduk';
export const TRIPADVISOR = 'https://www.tripadvisor.com/Hotel_Review-g469404-d1459353-Reviews-Puri_Saron_Seminyak-Seminyak_Kuta_District_Bali.html';

export const NAV = [
  ['welcome', 'The hotel'], ['rooms', 'Rooms'], ['rates', 'Rates'], ['facilities', 'Facilities'],
  ['events', 'Events'], ['gallery', 'Gallery'], ['contact', 'Contact'],
] as const;

export const ROOMS = [
  { id: 'deluxe', name: 'Deluxe Room', img: 'r-deluxe', size: 30, count: 63, beds: 'Twin or queen', price: '2,500,000',
    alt: 'Deluxe room with a queen bed, timber floor and a door to the garden balcony',
    text: 'The natural choice for families and groups. Most have a private balcony over the tropical garden, and some interconnect.' },
  { id: 'chalet', name: 'Deluxe Chalet or Bungalow', img: 'r-chalet', size: 27, count: 36, beds: 'One queen', price: '2,900,000',
    alt: 'Deluxe chalet with a carved four-poster canopy bed',
    text: 'Classic two-storied Balinese cottages among the greenery, with teak furnishings, a bathtub and a private garden terrace.' },
  { id: 'super', name: 'Super Deluxe Room', img: 'r-super', size: 40, count: 5, beds: 'One king', price: '3,300,000',
    alt: 'Super deluxe room in warm timber opening to a tree-top balcony',
    text: 'A honeymooner’s sanctuary on the top floor, facing the beach and pool, with parquet floors, a bathtub and separate shower.' },
  { id: 'junior', name: 'Junior Suite', img: 'r-junior2', size: 50, count: 6, beds: 'One king', price: '3,700,000',
    alt: 'Junior suite bedroom with a king bed beneath a Balinese bird painting',
    text: 'Beach and pool views from a private balcony, with a spacious lounge, wooden furnishing and a generous bathroom.' },
  { id: 'villa1', name: 'One Bedroom Pool Villa', img: 'r-villa1', size: 62, count: 3, beds: 'One queen', price: '6,000,000',
    alt: 'One bedroom villa with its own pool, sun loungers and thatched pavilion at night',
    text: 'Your own pool, garden and wooden terrace, made for couples. Floating breakfast for two is served in the villa pool every day.' },
  { id: 'villa2', name: 'Two Bedroom Pool Villa', img: 'r-villa2', size: 90, count: 2, beds: 'Two queens', price: '8,000,000',
    alt: 'Shaded daybed beside the private pool of the two bedroom villa',
    text: 'An exclusive villa for a family or friends, with a private pool and a large open-air lounge for the ocean breeze.' },
];

export const DAY = [
  { time: '07.00', title: 'Breakfast', img: 'f-breakfast', hours: 'Until 10.00', alt: 'Outdoor tables of Mawar Saron Restaurant beside the pool', text: 'Mawar Saron Restaurant, on the beach side of the hotel.' },
  { time: '10.00', title: 'Pool bar', img: 'f-pool', hours: 'Until 22.00', alt: 'Swim-up bar pavilion in the middle of the pool', text: 'A swim-up bar, a sea-side pool and a separate one for children.' },
  { time: '11.00', title: 'Barbeque corner', img: 'f-bbq', hours: 'Until 18.00', alt: 'Chef holding a plate of satay at the barbeque counter', text: 'Satay straight off the grill. Lunch is served until 17.00.' },
  { time: '17.00', title: 'Dinner', img: 'f-dinner', hours: 'Until 22.00', alt: 'Dinner table under a Balinese parasol as the sun sets over the sea', text: 'Seminyak is known for its sunsets. Take a table facing one.' },
  { time: 'All day', title: 'Spa and massage', img: 'f-spa', hours: 'By arrangement', alt: 'Two massage beds dressed in batik in the timber spa room', text: 'Balinese massage in a quiet timber room for one or two.' },
];

export const ALSO = ['Free Wi-Fi throughout', 'Shuttle to the Kuta area', 'Children’s playground', 'Baby sitting on request', 'Tour desk', 'Money exchange', 'Next-day laundry', 'Medical assistance'];

export const EVENTS = [
  { title: 'Honeymoon', img: 'e-honeymoon', alt: 'Canopy bed decorated with petals and towel art', text: 'A stay shaped around who you are as a couple.', ask: 'Honeymoon package' },
  { title: 'Wedding', img: 'e-beach', alt: 'Sunset over Seminyak beach', text: 'Take your vows on the beach, in our ballroom, indoors or out.', ask: 'Wedding package' },
  { title: 'Meetings', img: 'e-meeting', alt: 'Drupadi Ballroom set for a conference', text: 'Three rooms, Drupadi, Kunti and Shinta, for groups of up to 200.', ask: 'Meeting package' },
  { title: 'Floating brunch', img: 'e-brunch', alt: 'Guest in the pool with a floating brunch tray', text: 'Served on the water, 8 am to 4 pm. IDR 300,000 nett per couple.', ask: 'Floating brunch' },
];

export const GALLERY: [string, string][] = [
  ['g-pool4', 'The main pool and its statues'], ['g-villa', 'Garden of the two bedroom villa'], ['g-tea', 'High tea by the sea'], ['g-beach1', 'Afternoon on Seminyak beach'],
  ['g-lobby', 'The open timber lobby'], ['g-float', 'Floating breakfast tray'], ['g-chalet', 'Chalet terrace'], ['g-beach3', 'Beanbags on the sand at dusk'],
  ['garden-s', 'Two hectares of tropical garden'], ['g-satay', 'Satay from the barbeque corner'], ['g-pool5', 'The pool after sunset'], ['g-cook', 'Balinese cooking class'],
  ['lobby-s', 'Reception'], ['f-spa2-s', 'The spa at night'], ['g-gate', 'Gate to a private villa'], ['f-pool-s', 'Swim-up bar'],
];
