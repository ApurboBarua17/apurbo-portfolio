import { assetPath } from '../utils/assetPath';

export interface JournalEntry {
  id: number;
  title: string;
  excerpt: string;
  /** YYYY-MM-DD */
  date: string;
  tags: string[];
  image: string;
  width: number;
  height: number;
}

export const journal: JournalEntry[] = [
  {
    id: 101,
    title: "Key West, Florida",
    excerpt: "Closed out the spring with a sun-soaked trip to Key West. Watched sunsets at Mallory Square, kayaked through mangroves, and ate way too much conch — the perfect post-grad reset before the next chapter.",
    date: "2026-05-28",
    tags: ["Travel", "Florida", "Post-Grad"],
    image: assetPath('journal/key_west_florida.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 102,
    title: "MoMA Art Gallery, New York",
    excerpt: "Spent an afternoon at the Museum of Modern Art on day two in NYC. Picasso, Warhol, and Van Gogh's Starry Night in person — a slower, quieter end to a high-energy trip.",
    date: "2026-05-21",
    tags: ["Travel", "Art", "New York"],
    image: assetPath('journal/moma_art_gallery_nyc.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 103,
    title: "Wandering MoMA, NYC",
    excerpt: "Another shot from MoMA — the building itself is a piece of art. Wandered between floors taking in modern installations and rotating exhibits before heading back uptown.",
    date: "2026-05-21",
    tags: ["Travel", "New York", "Museum"],
    image: assetPath('journal/moma_nyc.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 104,
    title: "Times Square, New York City",
    excerpt: "First night in NYC and Times Square delivered — billboards stacked on billboards, traffic that never stops, and the kind of energy you can only feel standing in the middle of it. Pure sensory overload in the best way.",
    date: "2026-05-20",
    tags: ["Travel", "New York", "Adventure"],
    image: assetPath('journal/times_square_nyc.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 105,
    title: "Brooklyn Bridge Walk",
    excerpt: "Walked the Brooklyn Bridge at golden hour with the Manhattan skyline glowing behind us. One of those moments where the city actually slows down for a second — easily a highlight of the New York trip.",
    date: "2026-05-20",
    tags: ["Travel", "New York", "Photography"],
    image: assetPath('journal/brooklyn_bridge_nyc.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 106,
    title: "Grand Canyon Road Trip",
    excerpt: "Stood at the South Rim and just stared. Photos do not do this place justice — the scale of it is humbling. A perfect detour to round out a weekend of Arizona exploration.",
    date: "2026-05-17",
    tags: ["Travel", "Arizona", "Nature"],
    image: assetPath('journal/grand_canyon.webp'),
    width: 899,
    height: 1200
  },
  {
    id: 107,
    title: "Weekend in Sedona",
    excerpt: "Spent a weekend chasing red rocks in Sedona. Hiked Cathedral Rock at sunrise, stopped at every roadside vista, and ended the day at a small cafe in town. Arizona has no shortage of postcard moments.",
    date: "2026-05-17",
    tags: ["Travel", "Arizona", "Hiking"],
    image: assetPath('journal/sedona.webp'),
    width: 899,
    height: 1200
  },
  {
    id: 108,
    title: "Commencement Day with Friends",
    excerpt: "Crossed the stage and celebrated with the people who got me here. Caps in the air, group photos until our cheeks hurt — a wrap on four unforgettable years at the U of A.",
    date: "2026-05-15",
    tags: ["Graduation", "Friends", "Milestone"],
    image: assetPath('journal/grad_commencement_friends.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 109,
    title: "Graduation Day in Front of Old Main",
    excerpt: "The traditional Old Main shot. Standing in front of the building that has watched generations of Wildcats walk by — a small but meaningful moment to mark the end of my undergrad journey.",
    date: "2026-05-15",
    tags: ["Graduation", "University of Arizona", "Milestone"],
    image: assetPath('journal/grad_old_main.webp'),
    width: 799,
    height: 1200
  },
  {
    id: 110,
    title: "Beaches of San Diego",
    excerpt: "Caught a quiet morning at one of San Diego's beaches before the crowds arrived. Cool Pacific breeze, soft sand, and a long walk along the shoreline — exactly the recharge I needed mid-semester.",
    date: "2026-03-15",
    tags: ["Travel", "Beach", "California"],
    image: assetPath('journal/san_diego_beach.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 111,
    title: "San Diego Trip with Friends",
    excerpt: "Drove out to San Diego with friends for a spring break getaway. Tacos, beach days, the USS Midway, and a lot of laughs — a much-needed break from coursework and a chance to make some great memories.",
    date: "2026-03-14",
    tags: ["Travel", "Friends", "California"],
    image: assetPath('journal/san_diego_friends.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 112,
    title: "Trip to Chittagong, Bangladesh",
    excerpt: "Spent New Year's Day at Chittagong Naval — quiet sea, family time, and a much-needed reconnection with home. A grounding way to open 2026 before flying back for the spring semester.",
    date: "2026-01-01",
    tags: ["Travel", "Family", "Bangladesh"],
    image: assetPath('journal/bangladesh_chittagong.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 113,
    title: "Last UA Home Football Game as a Senior",
    excerpt: "Made it to the last home game of the season as a senior — the band, the cardinal-and-navy crowd, and one final 'Bear Down' chant from the student section. A bittersweet send-off to four years at Arizona Stadium.",
    date: "2025-11-15",
    tags: ["University of Arizona", "Sports", "Senior Year"],
    image: assetPath('journal/last_ua_home_game.webp'),
    width: 1200,
    height: 900
  },
  {
    id: 114,
    title: "Friend's Birthday Dinner in Tucson",
    excerpt: "Met up with friends downtown for a birthday dinner — good food, great company, and the kind of laughter that makes a Tuesday feel like a weekend. Small moments like these are what college is really about.",
    date: "2025-08-15",
    tags: ["Friends", "Tucson", "Celebration"],
    image: assetPath('journal/friends_bday_tucson.webp'),
    width: 1200,
    height: 900
  },
  {
    id: 1,
    title: "Welcoming Our New RA Staff for Fall 2025",
    excerpt: "Starting the new academic year with our incoming RA staff for Fall 2025. Looking forward to working with this dedicated team to support our Apache Santa Cruz residents.",
    date: "2025-08-22",
    tags: ["Leadership", "ResLife", "Community"],
    image: assetPath('journal/RAStaff2025.webp'),
    width: 1200,
    height: 900
  },
  {
    id: 2,
    title: "Introduction as Apache Santa Cruz RA",
    excerpt: "Beginning my role as Resident Assistant for the 2025-2026 academic year at Apache Santa Cruz. Ready to support residents and build a positive community environment.",
    date: "2025-08-19",
    tags: ["RA", "ResLife", "Community"],
    image: assetPath('journal/RAintroduction.webp'),
    width: 960,
    height: 1200
  },
  {
    id: 3,
    title: "Final Wing Meeting of the Academic Year",
    excerpt: "Wrapping up the academic year with our final wing meeting. Reflecting on the community we built and wishing our residents success in their future endeavors.",
    date: "2025-05-09",
    tags: ["ResLife", "Community", "Reflection"],
    image: assetPath('journal/last_wing_meeting.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 4,
    title: "Delta Chi 100 Year Anniversary Celebration",
    excerpt: "Attending the Delta Chi centennial banquet celebrating 100 years of brotherhood. Connected with alumni and reflected on our fraternity's history and impact.",
    date: "2025-05-03",
    tags: ["Delta Chi", "Fraternity", "Milestone"],
    image: assetPath('journal/rechartering.webp'),
    width: 675,
    height: 1200
  },
  {
    id: 5,
    title: "RA Staff of the Year Recognition",
    excerpt: "Our RA staff received the Staff of the Year award at the annual RA banquet. Proud to be part of a team recognized for dedication to resident support.",
    date: "2025-04-15",
    tags: ["Achievement", "ResLife", "Recognition"],
    image: assetPath('journal/RAbanquetBestStaff.webp'),
    width: 800,
    height: 1200
  },
  {
    id: 6,
    title: "Spring Scholarship Dinner at Red Lobster",
    excerpt: "Organized our spring scholarship dinner recognizing Delta Chi brothers who made Dean's List. Celebrating academic achievement with dinner at Red Lobster.",
    date: "2025-03-20",
    tags: ["Delta Chi", "Academics", "Achievement"],
    image: assetPath('journal/Spring2025AcademicBanquet.webp'),
    width: 1200,
    height: 900
  },
  {
    id: 7,
    title: "Microsoft Software Engineer Shadowing Experience",
    excerpt: "Completed a software engineer shadowing program at Microsoft in February. Gained valuable insights into the tech industry and software development practices.",
    date: "2025-02-15",
    tags: ["Career", "Technology", "Microsoft"],
    image: assetPath('journal/MicrosoftShadow.webp'),
    width: 1200,
    height: 1165
  },
  {
    id: 8,
    title: "Fall Scholarship Dinner at Outback Steakhouse",
    excerpt: "Hosted our fall semester scholarship dinner at Outback Steakhouse to recognize brothers who achieved Dean's List status during the semester.",
    date: "2024-11-10",
    tags: ["Delta Chi", "Academics", "Celebration"],
    image: assetPath('journal/Fall2024AcademicBanquet.webp'),
    width: 1200,
    height: 900
  },
  {
    id: 9,
    title: "Summer in Bangladesh 2024",
    excerpt: "Spent the summer of 2024 visiting family in Bangladesh. Reconnected with my roots, explored cultural heritage, and experienced the vibrant life of Dhaka and surrounding areas.",
    date: "2024-07-15",
    tags: ["Travel", "Culture", "Family"],
    image: assetPath('journal/Summer24Bangladesh.webp'),
    width: 900,
    height: 1200
  },
  {
    id: 10,
    title: "Fall RA Staff Orientation",
    excerpt: "Started the Fall 2024 semester with RA staff orientation and team building. Preparing to support Apache Santa Cruz residents for the upcoming academic year.",
    date: "2024-08-25",
    tags: ["ResLife", "Leadership", "TeamBuilding"],
    image: assetPath('journal/RA2024.webp'),
    width: 1200,
    height: 803
  },
  {
    id: 11,
    title: "Delta Chi Chapter Rechartering",
    excerpt: "Participated in our Delta Chi chapter rechartering ceremony. A significant milestone for our chapter as we continue our fraternity's mission and values.",
    date: "2024-05-15",
    tags: ["Delta Chi", "Milestone", "Brotherhood"],
    image: assetPath('journal/rechartering.webp'),
    width: 675,
    height: 1200
  },
  {
    id: 12,
    title: "Spring Scholarship Dinner at Mr. Ann's",
    excerpt: "Organized our spring scholarship dinner at Mr. Ann's restaurant to recognize Delta Chi brothers who achieved Dean's List honors during the semester.",
    date: "2024-04-10",
    tags: ["Delta Chi", "Academics", "Leadership"],
    image: assetPath('journal/Spring2024Banquet.webp'),
    width: 1200,
    height: 703
  },
  {
    id: 13,
    title: "Delta Chi Initiation Experience",
    excerpt: "Completed my initiation into Delta Chi fraternity in November 2023. Officially became a brother and began my journey with the chapter.",
    date: "2023-11-15",
    tags: ["Delta Chi", "Brotherhood", "Personal"],
    image: assetPath('journal/BecomingMember.webp'),
    width: 675,
    height: 1200
  },
  {
    id: 14,
    title: "San Francisco Spring Break Trip",
    excerpt: "Visited San Francisco during spring break 2023 with friends. Explored the Golden Gate Bridge, Fisherman's Wharf, and various neighborhoods throughout the city.",
    date: "2023-03-15",
    tags: ["Travel", "Friends", "Adventure"],
    image: assetPath('journal/SanFransisco.webp'),
    width: 1200,
    height: 873
  }
];
