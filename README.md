# Midpoint

With the help of AI, I made Midpoint, a daily geography game you play in the browser.

You get two capital cities. Picture a plane flying the shortest route between them. **Which capital city is closest to the plane at the exact halfway point?**

![A finished game of Midpoint, showing the flight path on the map](screenshot.png)

## How to play

1. Type a capital or a country. You get 6 guesses.
2. Each guess shows how far that capital is from the halfway point, an arrow pointing toward it, and its rank. Rank #1 is the answer.
3. After 3 misses, the flight path appears on the map.
4. A new puzzle comes out every day at midnight. You can also play practice flights any time.

## How it works

- **Distance:** the haversine formula measures the distance between two cities over the curve of the Earth, not across a flat map.
- **Halfway point:** each city becomes a 3D point on a globe. Adding the two points together gives the direction of the middle, which is turned back into latitude and longitude.
- **Daily puzzle:** the day number is used as the seed for a random number generator. The same seed always gives the same result, so everyone gets the same puzzle without a server.
- **Fair answers:** a route is only used if one capital is clearly closer to the middle than any other.
- **Streaks and stats:** these are saved in your own browser.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page layout |
| `style.css` | Colours, fonts and layout, including dark mode |
| `logic.js` | The list of capitals, the maths and the puzzle rules |
| `game.js` | The map, guesses, stats and buttons |

## Run it

Download the files and open `index.html` in a browser. There is nothing to install, but you need internet for the map and fonts.

## Built with

HTML, CSS, JavaScript, [D3](https://d3js.org) and [TopoJSON](https://github.com/topojson/topojson). Map data is from [Natural Earth](https://www.naturalearthdata.com) through [world-atlas](https://github.com/topojson/world-atlas).
