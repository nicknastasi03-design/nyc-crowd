// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "crowd",
  name: "NYC Crowds",
  url: "https://nycnow.app/crowd",
  title: "NYC Crowds Today | Street Fairs, Parades & Road Closures",
  description: "Why is NYC so crowded today? See permitted street fairs, parades, block parties, races and road closures near you, updated live.",
  tagline: "Lists permitted street fairs, parades and other events that will crowd New York City streets.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "Why is NYC so crowded today?",
    "a": "Often because of a permitted event: a parade, street fair, race, block party or festival. Pick a borough to see what the city has approved for today and the days ahead, and which ones close a street."
  },
  {
    "q": "Why is my street so crowded today?",
    "a": "Check your borough for an event on or near your street. If nothing is listed, it may just be the usual rush, and How Busy, also part of NYC Now, shows the normal crowd for each hour."
  },
  {
    "q": "Which streets are closed for events in NYC today?",
    "a": "Turn on the closures filter to see only the events with a street or curb closure. If your own street is closed and no event is listed, check the address in ParkWatch for construction."
  },
  {
    "q": "Is there a parade in NYC today?",
    "a": "Search for the word parade. Parades need a city permit, so they show up here with their street, date and hours."
  },
  {
    "q": "Where does the event list come from?",
    "a": "From the city's permitted event information on NYC Open Data. Protests, private events and last-minute changes may be missing."
  },
  {
    "q": "Is NYC Crowds free, and who makes it?",
    "a": "Yes, it is free with no sign-up. NYC Crowds is part of NYC Now and is made by Drevic, a web studio in Brooklyn. It is not affiliated with the City of New York or the MTA."
  }
];

export const RELATED: Array<{ slug: string; name: string; what: string }> = [
  {
    "slug": "busy",
    "name": "How Busy",
    "what": "usual crowds by neighborhood and hour"
  },
  {
    "slug": "freeevents",
    "name": "Free Events",
    "what": "things to do in city parks"
  },
  {
    "slug": "park",
    "name": "ParkWatch",
    "what": "construction closures and film shoots"
  }
];
