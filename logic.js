'use strict';
// The maths and puzzle rules. Nothing in this file touches the page.

// Capital, country, lat, lon, well-known (1 = can be a route endpoint), extra names people type.
// Append only: the daily puzzles are generated from this list, so reordering it changes past puzzles.
const CAPITALS = [
  ["Kabul","Afghanistan",34.5553,69.2075,1],
  ["Tirana","Albania",41.3275,19.8187,0],
  ["Algiers","Algeria",36.7538,3.0588,1],
  ["Andorra la Vella","Andorra",42.5063,1.5218,0],
  ["Luanda","Angola",-8.8390,13.2894,1],
  ["St. John's","Antigua and Barbuda",17.1274,-61.8468,0,["saint johns","antigua"]],
  ["Buenos Aires","Argentina",-34.6037,-58.3816,1],
  ["Yerevan","Armenia",40.1792,44.4991,0],
  ["Canberra","Australia",-35.2809,149.1300,1],
  ["Vienna","Austria",48.2082,16.3738,1,["wien"]],
  ["Baku","Azerbaijan",40.4093,49.8671,0],
  ["Nassau","Bahamas",25.0443,-77.3504,0],
  ["Manama","Bahrain",26.2285,50.5860,0],
  ["Dhaka","Bangladesh",23.8103,90.4125,1],
  ["Bridgetown","Barbados",13.0975,-59.6167,0],
  ["Minsk","Belarus",53.9006,27.5590,0],
  ["Brussels","Belgium",50.8503,4.3517,1],
  ["Belmopan","Belize",17.2510,-88.7590,0],
  ["Porto-Novo","Benin",6.4969,2.6289,0],
  ["Thimphu","Bhutan",27.4728,89.6390,0],
  ["Sucre","Bolivia",-19.0196,-65.2619,0],
  ["Sarajevo","Bosnia and Herzegovina",43.8563,18.4131,0,["bosnia"]],
  ["Gaborone","Botswana",-24.6282,25.9231,0],
  ["Brasília","Brazil",-15.7975,-47.8919,1],
  ["Bandar Seri Begawan","Brunei",4.9031,114.9398,0],
  ["Sofia","Bulgaria",42.6977,23.3219,0],
  ["Ouagadougou","Burkina Faso",12.3714,-1.5197,0],
  ["Gitega","Burundi",-3.4271,29.9246,0],
  ["Praia","Cape Verde",14.9330,-23.5133,0,["cabo verde"]],
  ["Phnom Penh","Cambodia",11.5564,104.9282,0],
  ["Yaoundé","Cameroon",3.8480,11.5021,0],
  ["Ottawa","Canada",45.4215,-75.6972,1],
  ["Bangui","Central African Republic",4.3947,18.5582,0,["car"]],
  ["N'Djamena","Chad",12.1348,15.0557,0],
  ["Santiago","Chile",-33.4489,-70.6693,1],
  ["Beijing","China",39.9042,116.4074,1,["peking"]],
  ["Bogotá","Colombia",4.7110,-74.0721,1],
  ["Moroni","Comoros",-11.7172,43.2473,0],
  ["Kinshasa","DR Congo",-4.4419,15.2663,1,["democratic republic of the congo","drc","congo kinshasa"]],
  ["Brazzaville","Republic of the Congo",-4.2634,15.2429,0,["congo brazzaville"]],
  ["San José","Costa Rica",9.9281,-84.0907,0],
  ["Yamoussoukro","Côte d'Ivoire",6.8276,-5.2893,0,["ivory coast"]],
  ["Zagreb","Croatia",45.8150,15.9819,0],
  ["Havana","Cuba",23.1136,-82.3666,1,["la habana"]],
  ["Nicosia","Cyprus",35.1856,33.3823,0],
  ["Prague","Czechia",50.0755,14.4378,1,["czech republic","praha"]],
  ["Copenhagen","Denmark",55.6761,12.5683,1],
  ["Djibouti","Djibouti",11.5721,43.1456,0],
  ["Roseau","Dominica",15.3010,-61.3870,0],
  ["Santo Domingo","Dominican Republic",18.4861,-69.9312,0],
  ["Dili","Timor-Leste",-8.5569,125.5603,0,["east timor"]],
  ["Quito","Ecuador",-0.1807,-78.4678,1],
  ["Cairo","Egypt",30.0444,31.2357,1],
  ["San Salvador","El Salvador",13.6929,-89.2182,0],
  ["Malabo","Equatorial Guinea",3.7504,8.7371,0],
  ["Asmara","Eritrea",15.3229,38.9251,0],
  ["Tallinn","Estonia",59.4370,24.7536,0],
  ["Mbabane","Eswatini",-26.3054,31.1367,0,["swaziland"]],
  ["Addis Ababa","Ethiopia",9.0300,38.7400,1],
  ["Suva","Fiji",-18.1416,178.4419,0],
  ["Helsinki","Finland",60.1699,24.9384,1],
  ["Paris","France",48.8566,2.3522,1],
  ["Libreville","Gabon",0.4162,9.4673,0],
  ["Banjul","Gambia",13.4549,-16.5790,0],
  ["Tbilisi","Georgia",41.7151,44.8271,0],
  ["Berlin","Germany",52.5200,13.4050,1],
  ["Accra","Ghana",5.6037,-0.1870,1],
  ["Athens","Greece",37.9838,23.7275,1],
  ["St. George's","Grenada",12.0561,-61.7486,0,["saint georges"]],
  ["Guatemala City","Guatemala",14.6349,-90.5069,0],
  ["Conakry","Guinea",9.6412,-13.5784,0],
  ["Bissau","Guinea-Bissau",11.8817,-15.6178,0],
  ["Georgetown","Guyana",6.8013,-58.1551,0],
  ["Port-au-Prince","Haiti",18.5944,-72.3074,0],
  ["Tegucigalpa","Honduras",14.0723,-87.1921,0],
  ["Budapest","Hungary",47.4979,19.0402,1],
  ["Reykjavík","Iceland",64.1466,-21.9426,1],
  ["New Delhi","India",28.6139,77.2090,1,["delhi"]],
  ["Jakarta","Indonesia",-6.2088,106.8456,1],
  ["Tehran","Iran",35.6892,51.3890,1],
  ["Baghdad","Iraq",33.3152,44.3661,1],
  ["Dublin","Ireland",53.3498,-6.2603,1],
  ["Jerusalem (Al-Quds)","Palestine",31.7767,35.2345,0,["al quds","alquds","quds","jerusalem","east jerusalem"]],
  ["Rome","Italy",41.9028,12.4964,1,["roma"]],
  ["Kingston","Jamaica",17.9712,-76.7936,0],
  ["Tokyo","Japan",35.6762,139.6503,1],
  ["Amman","Jordan",31.9454,35.9284,1],
  ["Astana","Kazakhstan",51.1694,71.4491,1,["nur sultan"]],
  ["Nairobi","Kenya",-1.2921,36.8219,1],
  ["South Tarawa","Kiribati",1.3291,172.9790,0,["tarawa"]],
  ["Pristina","Kosovo",42.6629,21.1655,0,["prishtina"]],
  ["Kuwait City","Kuwait",29.3759,47.9774,1],
  ["Bishkek","Kyrgyzstan",42.8746,74.5698,0],
  ["Vientiane","Laos",17.9757,102.6331,0],
  ["Riga","Latvia",56.9496,24.1052,0],
  ["Beirut","Lebanon",33.8938,35.5018,1],
  ["Maseru","Lesotho",-29.3151,27.4869,0],
  ["Monrovia","Liberia",6.3156,-10.8074,0],
  ["Tripoli","Libya",32.8872,13.1913,1],
  ["Vaduz","Liechtenstein",47.1410,9.5209,0],
  ["Vilnius","Lithuania",54.6872,25.2797,0],
  ["Luxembourg","Luxembourg",49.6116,6.1319,0],
  ["Antananarivo","Madagascar",-18.8792,47.5079,1],
  ["Lilongwe","Malawi",-13.9626,33.7741,0],
  ["Kuala Lumpur","Malaysia",3.1390,101.6869,1,["kl"]],
  ["Malé","Maldives",4.1755,73.5093,0],
  ["Bamako","Mali",12.6392,-8.0029,0],
  ["Valletta","Malta",35.8989,14.5146,0],
  ["Majuro","Marshall Islands",7.0897,171.3803,0],
  ["Nouakchott","Mauritania",18.0735,-15.9582,0],
  ["Port Louis","Mauritius",-20.1609,57.5012,0],
  ["Mexico City","Mexico",19.4326,-99.1332,1,["cdmx","ciudad de mexico"]],
  ["Palikir","Micronesia",6.9248,158.1610,0,["federated states of micronesia"]],
  ["Chișinău","Moldova",47.0105,28.8638,0,["chisinau","kishinev"]],
  ["Monaco","Monaco",43.7384,7.4246,0],
  ["Ulaanbaatar","Mongolia",47.8864,106.9057,1,["ulan bator"]],
  ["Podgorica","Montenegro",42.4304,19.2594,0],
  ["Rabat","Morocco",34.0209,-6.8416,1],
  ["Maputo","Mozambique",-25.9692,32.5732,0],
  ["Naypyidaw","Myanmar",19.7633,96.0785,0,["nay pyi taw","burma"]],
  ["Windhoek","Namibia",-22.5609,17.0658,0],
  ["Yaren","Nauru",-0.5477,166.9209,0],
  ["Kathmandu","Nepal",27.7172,85.3240,1],
  ["Amsterdam","Netherlands",52.3676,4.9041,1,["holland"]],
  ["Wellington","New Zealand",-41.2865,174.7762,1],
  ["Managua","Nicaragua",12.1150,-86.2362,0],
  ["Niamey","Niger",13.5116,2.1254,0],
  ["Abuja","Nigeria",9.0765,7.3986,1],
  ["Pyongyang","North Korea",39.0392,125.7625,0],
  ["Skopje","North Macedonia",41.9981,21.4254,0,["macedonia"]],
  ["Oslo","Norway",59.9139,10.7522,1],
  ["Muscat","Oman",23.5880,58.3829,1],
  ["Islamabad","Pakistan",33.6844,73.0479,1],
  ["Ngerulmud","Palau",7.5006,134.6242,0],
  ["Panama City","Panama",8.9824,-79.5199,0],
  ["Port Moresby","Papua New Guinea",-9.4438,147.1803,0,["png"]],
  ["Asunción","Paraguay",-25.2637,-57.5759,0],
  ["Lima","Peru",-12.0464,-77.0428,1],
  ["Manila","Philippines",14.5995,120.9842,1],
  ["Warsaw","Poland",52.2297,21.0122,1,["warszawa"]],
  ["Lisbon","Portugal",38.7223,-9.1393,1,["lisboa"]],
  ["Doha","Qatar",25.2854,51.5310,1],
  ["Bucharest","Romania",44.4268,26.1025,0],
  ["Moscow","Russia",55.7558,37.6173,1,["moskva"]],
  ["Kigali","Rwanda",-1.9441,30.0619,0],
  ["Basseterre","Saint Kitts and Nevis",17.3026,-62.7177,0,["st kitts"]],
  ["Castries","Saint Lucia",14.0101,-60.9875,0,["st lucia"]],
  ["Kingstown","Saint Vincent and the Grenadines",13.1600,-61.2248,0,["st vincent"]],
  ["Apia","Samoa",-13.8333,-171.7667,0],
  ["San Marino","San Marino",43.9424,12.4578,0],
  ["São Tomé","São Tomé and Príncipe",0.3365,6.7273,0],
  ["Riyadh","Saudi Arabia",24.7136,46.6753,1],
  ["Dakar","Senegal",14.7167,-17.4677,1],
  ["Belgrade","Serbia",44.7866,20.4489,0,["beograd"]],
  ["Victoria","Seychelles",-4.6191,55.4513,0],
  ["Freetown","Sierra Leone",8.4657,-13.2317,0],
  ["Singapore","Singapore",1.3521,103.8198,1],
  ["Bratislava","Slovakia",48.1486,17.1077,0],
  ["Ljubljana","Slovenia",46.0569,14.5058,0],
  ["Honiara","Solomon Islands",-9.4456,159.9729,0],
  ["Mogadishu","Somalia",2.0469,45.3182,0],
  ["Pretoria","South Africa",-25.7479,28.2293,1,["tshwane"]],
  ["Seoul","South Korea",37.5665,126.9780,1,["korea"]],
  ["Juba","South Sudan",4.8594,31.5713,0],
  ["Madrid","Spain",40.4168,-3.7038,1],
  ["Sri Jayawardenepura Kotte","Sri Lanka",6.9022,79.9018,0,["kotte","colombo"]],
  ["Khartoum","Sudan",15.5007,32.5599,1],
  ["Paramaribo","Suriname",5.8520,-55.2038,0],
  ["Stockholm","Sweden",59.3293,18.0686,1],
  ["Bern","Switzerland",46.9480,7.4474,0,["berne"]],
  ["Damascus","Syria",33.5138,36.2765,1],
  ["Taipei","Taiwan",25.0330,121.5654,1],
  ["Dushanbe","Tajikistan",38.5598,68.7870,0],
  ["Dodoma","Tanzania",-6.1630,35.7516,0],
  ["Bangkok","Thailand",13.7563,100.5018,1],
  ["Lomé","Togo",6.1256,1.2254,0],
  ["Nuku'alofa","Tonga",-21.1394,-175.2049,0,["nukualofa"]],
  ["Port of Spain","Trinidad and Tobago",10.6596,-61.5089,0,["trinidad"]],
  ["Tunis","Tunisia",36.8065,10.1815,1],
  ["Ankara","Türkiye",39.9334,32.8597,1,["turkey"]],
  ["Ashgabat","Turkmenistan",37.9601,58.3261,0],
  ["Funafuti","Tuvalu",-8.5211,179.1983,0],
  ["Kampala","Uganda",0.3476,32.5825,0],
  ["Kyiv","Ukraine",50.4501,30.5234,1,["kiev"]],
  ["Abu Dhabi","United Arab Emirates",24.4539,54.3773,1,["uae"]],
  ["London","United Kingdom",51.5074,-0.1278,1,["uk","britain","great britain","england"]],
  ["Washington, D.C.","United States",38.9072,-77.0369,1,["washington dc","usa","us","america"]],
  ["Montevideo","Uruguay",-34.9011,-56.1645,0],
  ["Tashkent","Uzbekistan",41.2995,69.2401,0],
  ["Port Vila","Vanuatu",-17.7333,168.3273,0],
  ["Vatican City","Vatican City",41.9029,12.4534,0,["holy see"]],
  ["Caracas","Venezuela",10.4806,-66.9036,1],
  ["Hanoi","Vietnam",21.0278,105.8342,1],
  ["Sanaa","Yemen",15.3694,44.1910,0,["sana a"]],
  ["Lusaka","Zambia",-15.3875,28.3228,0],
  ["Harare","Zimbabwe",-17.8252,31.0335,0]
];
// Never used as a route end or an answer (still guessable): it sits inside Rome, so it would tie with it.
const EXCLUDED = new Set(["Vatican City"]);

const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const CAPS = CAPITALS.map(([name,country,lat,lon,tier,aliases]) => ({
  name, country, lat, lon, tier: tier||0, aliases: aliases||[],
  nk: norm(name), ck: norm(country), ak: (aliases||[]).map(norm)
}));
const BY_NAME = new Map(CAPS.map(c => [c.name, c]));

const R_EARTH = 6371.0088, RAD = Math.PI/180;
function distKm(a,b){
  const p1=a.lat*RAD, p2=b.lat*RAD, dp=p2-p1, dl=(b.lon-a.lon)*RAD;
  const h=Math.sin(dp/2)**2 + Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)**2;
  return 2*R_EARTH*Math.asin(Math.min(1,Math.sqrt(h)));
}
function bearingDeg(a,b){
  const p1=a.lat*RAD, p2=b.lat*RAD, dl=(b.lon-a.lon)*RAD;
  const y=Math.sin(dl)*Math.cos(p2), x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);
  return (Math.atan2(y,x)/RAD+360)%360;
}
function gcMidpoint(a,b){
  const v = c => [Math.cos(c.lat*RAD)*Math.cos(c.lon*RAD), Math.cos(c.lat*RAD)*Math.sin(c.lon*RAD), Math.sin(c.lat*RAD)];
  const A=v(a), B=v(b), x=A[0]+B[0], y=A[1]+B[1], z=A[2]+B[2];
  return { lat: Math.atan2(z,Math.hypot(x,y))/RAD, lon: Math.atan2(y,x)/RAD };
}
function flatMidpoint(a,b){
  let l1=a.lon, l2=b.lon;
  if (Math.abs(l1-l2)>180){ if (l1<l2) l1+=360; else l2+=360; }
  let lon=(l1+l2)/2; if (lon>180) lon-=360;
  return { lat:(a.lat+b.lat)/2, lon };
}
function mulberry32(s){
  return function(){ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
}
const POOL = CAPS.filter(c => c.tier===1 && !EXCLUDED.has(c.name));

function makePuzzle(seed, avoid){
  const rnd = mulberry32(seed);
  for (let k=0; k<4000; k++){
    const a=POOL[Math.floor(rnd()*POOL.length)], b=POOL[Math.floor(rnd()*POOL.length)];
    if (a===b) continue;
    const route=distKm(a,b);
    if (route<2400 || route>12500) continue;
    const mid=gcMidpoint(a,b);
    const ranked=CAPS.map(c => ({c, d:distKm(mid,c)})).sort((x,y) => x.d-y.d);
    const first=ranked[0], second=ranked[1];
    if (first.c===a || first.c===b || EXCLUDED.has(first.c.name)) continue;
    if (first.d>800) continue;                                    // the answer really sits near the halfway point
    if (second.d<first.d*1.2 || second.d-first.d<100) continue;   // and there's a clear winner
    if (avoid && avoid.has(first.c.name)) continue;
    return { seed, a, b, route, mid, answer:first.c, answerDist:first.d, rank:new Map(ranked.map((r,i) => [r.c.name, i+1])) };
  }
  return null;
}
const LAUNCH_UTC = Date.UTC(2026,10,28);           // flight #1
function dayNumber(d){ return Math.max(1, Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-LAUNCH_UTC)/864e5)+1); }
function seedForDay(n){ return (Math.imul(n,2654435761) ^ 0x5eed1e) >>> 0; }
function dailyPuzzle(n){
  const avoid=new Set();
  for (let k=1; k<=7 && n-k>=1; k++){ const p=makePuzzle(seedForDay(n-k)); if (p) avoid.add(p.answer.name); }
  return makePuzzle(seedForDay(n), avoid) || makePuzzle(seedForDay(n));
}
function tierOf(rank){ return rank===1 ? 1 : rank<=5 ? 2 : rank<=15 ? 3 : rank<=40 ? 4 : 5; }
