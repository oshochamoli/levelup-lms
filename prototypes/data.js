// PROTOTYPE sample data. Shared by every variant so the designs are compared on equal content.
// Classic script: everything hangs off window.LMS. Do not edit from a variant.
(() => {
const roles = [
  { id: 'dev', name: 'Software developer', goal: 'Build and run software that holds up in production' },
  { id: 'pm', name: 'Product manager', goal: 'Decide what is worth building and get it shipped' },
  { id: 'pe', name: 'Product engineer', goal: 'Find the problem, build the fix, measure the result' },
];
const levels = ['rookie', 'beginner', 'intermediate', 'advanced'];
// id, role, level, kind, title, summary, minutes, weight (importance to the goal, 1-5), prerequisite ids
const rows = [
  ['d1','dev','rookie','concept','How the web works','What happens between typing a URL and seeing a page.',8,4,[]],
  ['d2','dev','rookie','hard-skill','Git without fear','Commit, branch, undo, and open a pull request.',12,5,[]],
  ['d3','dev','beginner','concept','HTTP requests and responses','Methods, status codes, headers and bodies.',10,5,['d1']],
  ['d4','dev','beginner','hard-skill','Call an API end to end','Request, parse, handle failure, and show the result.',25,5,['d3']],
  ['d5','dev','intermediate','concept','Database indexes','Why one query takes 2 ms and its twin takes 4 seconds.',14,4,['d3']],
  ['d6','dev','intermediate','strategy','Retries and idempotency','How to try again without charging someone twice.',15,5,['d4']],
  ['d7','dev','advanced','framework','System design trade-offs','Choose between consistency, latency and cost out loud.',20,5,['d5','d6']],
  ['d8','dev','advanced','skill','Reviewing AI-written code','Catch the plausible bug before it reaches main.',12,4,['d6']],
  ['p1','pm','rookie','concept','What a PM actually does','Outcomes, not a list of features.',7,4,[]],
  ['p2','pm','rookie','skill','Writing a problem statement','Who hurts, when, and how you know.',9,5,['p1']],
  ['p3','pm','beginner','framework','Jobs to be done','What people hire your product to do.',12,4,['p2']],
  ['p4','pm','beginner','hard-skill','SQL for product questions','Answer "how many came back?" yourself.',20,5,['p1']],
  ['p5','pm','intermediate','framework','Prioritising with RICE','Reach, impact, confidence, effort, and where it misleads.',11,4,['p3']],
  ['p6','pm','intermediate','hard-skill','Reading an A/B test','Significance, sample size and the peeking trap.',18,5,['p4']],
  ['p7','pm','advanced','strategy','Picking a north star metric','One number that moves when users get value.',16,5,['p5','p6']],
  ['p8','pm','advanced','skill','Saying no with evidence','Turn down a request and keep the relationship.',10,3,['p5']],
  ['e1','pe','rookie','concept','Product engineering in one page','Own the outcome, not the ticket.',6,4,[]],
  ['e2','pe','rookie','hard-skill','Ship a page today','From empty folder to a live URL.',20,5,['e1']],
  ['e3','pe','beginner','skill','Talking to five users','Ask about last week, not about the future.',12,5,['e1']],
  ['e4','pe','beginner','hard-skill','Add analytics events','Name, send and check the events that matter.',18,5,['e2']],
  ['e5','pe','intermediate','strategy','Cutting scope to a slice','Ship the thin version that still teaches you something.',11,5,['e3']],
  ['e6','pe','intermediate','hard-skill','Feature flags and rollouts','Release to 5 percent, watch, then widen.',16,4,['e4']],
  ['e7','pe','advanced','framework','Build, measure, decide','Agree what result would change your mind first.',14,5,['e5','e6']],
  ['e8','pe','advanced','hard-skill','Evals for AI features','Score model output so you can change prompts safely.',22,5,['e7']],
];
const keys = ['id','role','level','kind','title','summary','minutes','weight','needs'];
const concepts = rows.map(r => Object.fromEntries(r.map((v, i) => [keys[i], v])));

// Full lesson text for one concept per role. For the rest, show the summary only.
const lessons = {
  d6: { sections: [
    { h: 'The problem', p: 'Your app asks a payment service to charge a card. The connection drops before the reply arrives. Did the charge happen? You cannot tell, and both guesses are bad: stop and you may lose the sale, retry and you may charge twice.' },
    { h: 'The idea', p: 'Send a unique key with the request. If the service sees the same key again, it returns the first result and does nothing new. An operation that is safe to repeat like this is called idempotent.' },
    { h: 'In code', code: "const key = crypto.randomUUID()   // once per purchase, not per attempt\nawait retry(() => charge(card, { idempotencyKey: key }))" },
    { h: 'Where people slip', p: 'They create the key inside the retry loop. Every attempt then looks new, and the protection is gone.' } ],
    source: { title: 'Designing robust and predictable APIs with idempotency', publisher: 'Stripe' } },
  p6: { sections: [
    { h: 'The problem', p: 'Version B shows 6 percent more sign-ups on day two. Your team wants to ship. The test was planned for two weeks.' },
    { h: 'The idea', p: 'Early results swing widely because few people have been counted. If you check daily and stop at the first good day, you will often ship something that does nothing.' },
    { h: 'What to do', p: 'Fix the sample size before the test starts. Look at the result once you reach it. If you must look early, use a method built for repeated checks.' } ],
    source: { title: 'How not to run an A/B test', publisher: 'Evan Miller' } },
  e5: { sections: [
    { h: 'The problem', p: 'The full feature takes six weeks. You are not sure anyone wants it.' },
    { h: 'The idea', p: 'Cut a slice that goes all the way through for one kind of user. Do not cut a layer, such as the backend alone, because nobody can use a layer.' },
    { h: 'Try it', p: 'A team wants CSV, Excel and PDF export with scheduling. The slice: one CSV button on the report people open most. Count the clicks for a week.' } ],
    source: { title: 'Shape Up', publisher: 'Basecamp' } },
};

// answer = index into options
const questions = [
  { id:'q1', concept:'d3', q:'An API replies 429. What should your code do first?', options:['Retry at once','Wait, then retry','Treat it as success','Log the user out'], answer:1, why:'429 means too many requests. Retrying at once makes it worse.' },
  { id:'q2', concept:'d4', q:'fetch() gets a 500 reply. What happens to the promise?', options:['It rejects','It resolves with ok set to false','It hangs','It retries itself'], answer:1, why:'fetch rejects only on network failure. You must check response.ok.' },
  { id:'q3', concept:'d5', q:'You index (country, city). Which filter cannot use it well?', options:['country','country and city','city alone','country, sorted by city'], answer:2, why:'The index is sorted by country first, so city alone has no useful starting point.' },
  { id:'q4', concept:'d6', q:'Where do you create an idempotency key?', options:['Inside each retry','Once per purchase','Once per user','On the payment server'], answer:1, why:'All attempts at one purchase must share the key.' },
  { id:'q5', concept:'d8', q:'AI-written code passes its own AI-written tests. What do you know?', options:['It is correct','The two agree with each other','It is secure','It is fast'], answer:1, why:'Both may share the same wrong assumption. Check against the requirement.' },
  { id:'q6', concept:'p2', q:'Which is a problem statement?', options:['We need a dashboard','Managers miss late orders until customers call','Add dark mode','Use AI for support'], answer:1, why:'It names who hurts and when. The others are solutions.' },
  { id:'q7', concept:'p4', q:'Which SQL counts distinct buyers?', options:['COUNT(*)','COUNT(DISTINCT user_id)','SUM(user_id)','MAX(user_id)'], answer:1, why:'COUNT(*) counts orders, so repeat buyers are counted again.' },
  { id:'q8', concept:'p5', q:'Two ideas tie on RICE. One has 50 percent confidence. What next?', options:['Pick at random','Run a cheap test on the unsure one','Drop both','Build both'], answer:1, why:'Low confidence is a reason to learn before you build.' },
  { id:'q9', concept:'p6', q:'Day two of a two-week test looks great. What do you do?', options:['Ship it','Keep running to the planned size','Restart it','Double the traffic'], answer:1, why:'Stopping at the first good day inflates false wins.' },
  { id:'q10', concept:'e3', q:'Which is the best interview question?', options:['Would you use this?','How did you do this last time?','Do you like it?','What should we build?'], answer:1, why:'Past behaviour is evidence. Predictions about the future are polite guesses.' },
  { id:'q11', concept:'e5', q:'Which is a slice, not a layer?', options:['The whole database schema','One export button that works','All the UI, no data','An internal API'], answer:1, why:'A real user can use it from start to finish.' },
  { id:'q12', concept:'e6', q:'At 5 percent rollout, errors double. First move?', options:['Go to 50 percent for more data','Turn the flag off','Write a report','Wait a week'], answer:1, why:'The flag exists so you can stop the harm first and investigate after.' },
];

// The hands-on lab. Steps 1-6 can show `reply` after the learner acts. Step 7 calls the real API with LMS.liveWeather().
const lab = {
  id:'lab1', concept:'d4', role:'dev', title:'Integrate a weather API, end to end', minutes:25,
  outcome:'A working weather card fed by a real API.',
  steps: [
    { t:'Read the contract', do:'Find the two endpoints you need: one turns a city into coordinates, one turns coordinates into weather.', code:'GET https://geocoding-api.open-meteo.com/v1/search?name=Delhi&count=1\nGET https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&current=temperature_2m', action:'I found both', reply:'You need two calls, and the second depends on the first.' },
    { t:'Send the first request', do:'Ask for the coordinates of Delhi.', code:"const res = await fetch(GEO + '?name=Delhi&count=1')", action:'Send request', reply:'200 OK\n{ "results": [{ "name": "Delhi", "latitude": 28.65, "longitude": 77.23 }] }' },
    { t:'Pick out what you need', do:'Take latitude and longitude from the first result.', code:'const { latitude, longitude } = (await res.json()).results[0]', action:'Run it', reply:'latitude = 28.65\nlongitude = 77.23' },
    { t:'Chain the second request', do:'Use the coordinates to ask for the current temperature.', code:"const w = await fetch(`${WEATHER}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`)", action:'Send request', reply:'200 OK\n{ "current": { "temperature_2m": 17.4 } }' },
    { t:'Break it on purpose', do:'Search for a city that does not exist and see what comes back.', code:"fetch(GEO + '?name=Zzzqx&count=1')", action:'Break it', reply:'200 OK\n{ }\nTypeError: cannot read properties of undefined (reading 0)' },
    { t:'Handle the failure', do:'Which guard fixes the crash?', choices:['if (!res.ok) throw new Error("Bad reply")','if (!data.results?.length) return "City not found"','try again three times'], correct:1, action:'Check', reply:'Right. The API said 200, so checking res.ok would not have helped.' },
    { t:'Integrate it for real', do:'Type any city. This calls the live API from your browser.', live:true, action:'Go live' },
  ],
};

async function liveWeather(city) {
  const g = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&name=' + encodeURIComponent(city));
  if (!g.ok) throw new Error('Geocoding replied ' + g.status);
  const hit = (await g.json()).results?.[0];
  if (!hit) return { found:false, city };
  const w = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${hit.latitude}&longitude=${hit.longitude}&current=temperature_2m,wind_speed_10m`);
  if (!w.ok) throw new Error('Weather replied ' + w.status);
  const c = (await w.json()).current;
  return { found:true, city:hit.name, country:hit.country, temperature:c.temperature_2m, wind:c.wind_speed_10m };
}

// Sample learner: mastery 0-1 per concept. Missing = not started.
const startMastery = { d1:.9, d2:.8, d3:.6, d4:.3, d5:.4, p1:.9, p2:.7, p3:.5, p4:.2, p5:.4, e1:.9, e2:.8, e3:.4, e4:.3, e5:.2 };

const byId = id => concepts.find(c => c.id === id);
// Today's focus for a role: importance x gap, only where prerequisites are at least 30% known.
function focus(roleId, mastery, n = 3) {
  const m = id => mastery[id] ?? 0;
  return concepts.filter(c => c.role === roleId && m(c.id) < .8 && c.needs.every(k => m(k) >= .3))
    .map(c => ({ ...c, mastery: m(c.id), score: c.weight * (1 - m(c.id)),
      reason: m(c.id) ? `You are at ${Math.round(m(c.id) * 100)}%, and it matters ${c.weight}/5 for your goal.` : `Not started, and it matters ${c.weight}/5 for your goal.` }))
    .sort((a, b) => b.score - a.score).slice(0, n);
}
// Returns new mastery after an answer.
const answer = (mastery, conceptId, right) => ({ ...mastery, [conceptId]: Math.max(0, Math.min(1, (mastery[conceptId] ?? 0) + (right ? .2 : -.1))) });

window.LMS = { roles, levels, concepts, lessons, questions, lab, liveWeather, startMastery, byId, focus, answer };
})();
