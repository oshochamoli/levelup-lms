import type { Lab } from "./types";

export const weatherLab: Lab = {
  role: "dev",
  after: "dev-call-an-api",
  title: "Build a weather card",
  steps: [
    {
      title: "Find the two services you need",
      text: "One service turns a city name into a place on the map. The other turns that place into weather. Plug them both in.",
      code: 'const GEO = "https://geocoding-api.open-meteo.com/v1/search"\nconst WEATHER = "https://api.open-meteo.com/v1/forecast"',
      action: "Plug them in",
      reply: "You need two calls, and the second depends on the first.",
    },
    {
      title: "Send the first request",
      text: "Ask the place finder where Delhi is.",
      code: 'const res = await fetch(GEO + "?name=Delhi&count=1")\nconst data = await res.json()',
      action: "Send it",
      reply: "The reply is text in a format called JSON. The answer is somewhere inside it.",
    },
    {
      title: "Pick out what you need",
      text: "Your card needs a name and two numbers. Take them from the first result.",
      code: "const { name, latitude, longitude } = data.results[0]",
      action: "Pick them out",
      reply: "Now you hold exactly what the second service asks for.",
    },
    {
      title: "Send the second request",
      text: "Use the two numbers to ask for the temperature.",
      code: 'const w = await fetch(\n  `${WEATHER}?latitude=${latitude}&longitude=${longitude}` +\n  "&current=temperature_2m,wind_speed_10m"\n)\nconst { current } = await w.json()',
      action: "Send it",
      reply: "The card works. For one city, on a good day.",
    },
    {
      title: "Now break it",
      text: "People make typing mistakes. Ask for a city that does not exist.",
      code: 'const res = await fetch(GEO + "?name=Zzzqx&count=1")',
      action: "Ask for Zzzqx",
      reply: "The service said 200 OK, but sent no results. Your code tried to read the first one anyway.",
    },
    {
      title: "Repair it",
      text: "Which line stops the crash?",
      action: "Pick a line",
      answer: 1,
      choices: [
        { text: 'if (!res.ok) throw new Error("Bad reply")', why: "The service replied 200 OK, so this check sees nothing wrong." },
        { text: 'if (!data.results?.length) return "City not found"', why: "Right. The reply was fine, but it was empty. Check for that before you read it." },
        { text: "Try the same request three more times", why: "The city still does not exist, so you get the same empty reply." },
      ],
    },
    {
      title: "Make it real",
      text: "This time nothing is staged. Type any city, and your card calls the live services.",
      action: "Get the weather",
    },
  ],
};
