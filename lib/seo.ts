// Search and social metadata, and the questions shown at the bottom of the page.
export const SITE = {
  slug: "crowd",
  name: "NYC Crowds",
  url: "https://nycnow.app/crowd",
  title: "NYC Crowds Today: Parades, Street Fairs and Street Events",
  description: "Why is your street crowded today? See city-permitted parades, street fairs, block parties and races by borough, with streets, hours and closure type.",
  tagline: "Lists permitted street fairs, parades and other events that will crowd New York City streets.",
};

export const FAQ: Array<{ q: string; a: string }> = [
  {
    "q": "Why is NYC so crowded today?",
    "a": "It may be a permitted event: a parade, street fair, race, block party or festival. Pick a borough to see what the city has approved for today and the days ahead. Holidays, tourists and protests can also fill streets without showing up here."
  },
  {
    "q": "Why is my street so crowded today?",
    "a": "Pick your borough and type your street in the search box. If a permitted event is on or near your block, it shows with its hours. If nothing is listed, it may be the usual rush or something the city list does not cover."
  },
  {
    "q": "Is there a parade in NYC today?",
    "a": "Check the parade list on this page. It shows the next permitted parades, up to 10, with the date, permit hours, borough and streets. To search instead, choose All and type parade. The city list covers about the next month."
  },
  {
    "q": "What street events are in NYC today?",
    "a": "The list above shows today's permitted events for the borough you pick: street fairs, block parties, markets, plaza events, races and more. Choose All to see every borough. Some entries are long holiday setups or youth sports, not big crowds."
  },
  {
    "q": "What do Full Street Closure and Curb Lane Only mean?",
    "a": "They are the closure labels on the city permit. Full Street Closure means the permit closes the street. Curb Lane Only covers the lane by the curb, not the whole street. The Street Closures Only button shows just the events that close a street."
  },
  {
    "q": "Where does the event list come from?",
    "a": "From NYC Permitted Event Information on NYC Open Data. It covers about the next month, and film permits appear only when they affect a street for at least five days. Protests, private events and last-minute changes may be missing."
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
