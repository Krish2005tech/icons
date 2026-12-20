import { uiIcons } from '../lib.js';

const CLOUD = 'M7 19a5 5 0 0 1-.6-10A6.5 6.5 0 0 1 19 9.5a4.75 4.75 0 0 1-.5 9.5z';
const CS = 'M7 15a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 6.5a4.25 4.25 0 0 1-.5 8.5z';
const RISE = 'M2 18h20;M7 18a5 5 0 0 1 10 0;M12 3v6;M4.2 11.2l1.4 1.4;M18.4 12.6l1.4-1.4;M5 22h14';

export const raw = [
  ['sun', 'sun sunny day', 'c 12 12 4;M12 2v2;M12 20v2;M4.9 4.9l1.4 1.4;M17.7 17.7l1.4 1.4;M2 12h2;M20 12h2;M4.9 19.1l1.4-1.4;M17.7 6.3l1.4-1.4'],
  ['moon', 'moon night dark', 'M20 14.5A8.5 8.5 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z'],
  ['cloud', 'cloud cloudy sky', CLOUD],
  ['cloud-rain', 'rain rainy shower', `${CS};M8 18l-1 3;M12 18l-1 3;M16 18l-1 3`],
  ['cloud-snow', 'snow snowy winter', `${CS};M8 19h.01;M12 18h.01;M16 19h.01;M10 21.5h.01;M14 21.5h.01`],
  ['cloud-lightning', 'storm thunder lightning', `${CS};M13 13l-3 4.5h4L11 22`],
  ['cloud-drizzle', 'drizzle light rain', `${CS};M8 18v1;M8 21v1;M12 19v1;M16 18v1;M16 21v1`],
  ['cloud-hail', 'hail ice storm', `${CS};*c 8 19 1;*c 12 21 1;*c 16 19 1`],
  ['cloud-sun', 'partly cloudy day', 'M12 3v1.5;M5.6 5.6l1 1;M3 12h1.5;M17.4 5.6l-1 1;M8 10.5a4 4 0 0 1 7.4-1.8;M8 21a4 4 0 0 1-.4-8 5 5 0 0 1 9.6 1A3.5 3.5 0 0 1 17 21z'],
  ['cloud-moon', 'cloudy night moon', 'M14 3.5a5 5 0 0 0 6.5 6.5A5 5 0 0 1 16 12.5;M7 21a4 4 0 0 1-.4-8 5 5 0 0 1 9.6 1A3.5 3.5 0 0 1 16 21z'],
  ['clouds', 'overcast clouds sky', 'M6 16a4 4 0 0 1-.5-8A5 5 0 0 1 15 7;M9 20a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.5 1A3.5 3.5 0 0 1 19 20z'],
  ['cloud-off', 'cloud offline disconnected', `${CLOUD};M3 3l18 18`],
  ['wind', 'wind breeze air', 'M3 8h10a3 3 0 1 0-3-3;M3 12h15a3 3 0 1 1-3 3;M3 16h7'],
  ['tornado', 'tornado storm twister', 'M3 4h18;M5 8h14;M7 12h10;M10 16h6;M12 20h2'],
  ['snowflake', 'snowflake cold winter', 'M12 2v20;M3.3 7l17.4 10;M3.3 17L20.7 7;M9.5 3.5L12 6l2.5-2.5;M9.5 20.5L12 18l2.5 2.5'],
  ['umbrella', 'umbrella rain protection', 'M2 12a10 10 0 0 1 20 0z;M12 12v7a2 2 0 0 1-4 0'],
  ['droplet', 'droplet water humidity', 'M12 2.5S5.5 9.5 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 9.5 12 2.5 12 2.5z'],
  ['thermometer', 'temperature thermometer heat', 'M14 14.8V4.5a2 2 0 0 0-4 0v10.3a4 4 0 1 0 4 0z;M12 17v-4'],
  ['temperature-high', 'hot temperature heatwave', 'M11 14.8V4.5a2 2 0 0 0-4 0v10.3a4 4 0 1 0 4 0z;M9 17V9;M15 5h4;M15 9h4;M15 13h4'],
  ['sunrise', 'sunrise morning dawn', `${RISE};M9 6l3-3 3 3`],
  ['sunset', 'sunset evening dusk', `${RISE};M9 6l3 3 3-3`],
  ['rainbow', 'rainbow colors arc', 'M2 18a10 10 0 0 1 20 0;M6 18a6 6 0 0 1 12 0;M10 18a2 2 0 0 1 4 0'],
  ['lightning', 'lightning bolt energy', 'M13 2L4 14h7l-1 8 9-12h-7z'],
  ['snowman', 'snowman winter holiday', 'c 12 6 3;c 12 15.5 6.5;M12 12.5v.01;M12 15.5v.01'],
  ['fog', 'fog mist haze', 'M8 5h8;M3 9h18;M5 13h14;M3 17h18;M7 21h10'],
  ['sun-dim', 'brightness low dim', 'c 12 12 4;M12 4.5h.01;M12 19.5h.01;M4.5 12h.01;M19.5 12h.01;M6.7 6.7h.01;M17.3 17.3h.01;M6.7 17.3h.01;M17.3 6.7h.01'],
  ['moon-stars', 'night stars sleep', 'M16 15A7 7 0 1 1 8 5a5.5 5.5 0 0 0 8 10z;M18 3v4;M16 5h4;M21 9v2;M20 10h2'],
  ['uv-index', 'uv index sunscreen', 'M5 3v6a3 3 0 0 0 6 0V3;M14 3l3 8 3-8;M3 16h18;M3 20h12'],
  ['waves', 'waves water sea', 'M2 8c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2;M2 14c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2;M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2'],
  ['windsock', 'windsock wind direction', 'M4 22V3;M4 4l16 2v6L4 14;M9 4.7v8.6;M14 5.3v7.4'],
  ['gauge', 'gauge pressure barometer', 'c 12 13 9;M12 13l4-4;M6 13h.01;M18 13h.01;M12 7h.01'],
  ['leaf', 'leaf nature eco', 'M4 21c0-9 5-15 16-17-1 11-7 16-15 16z;M4 21l9-9'],
  ['mountain', 'mountain outdoors peak', 'M2 20L9 7l4 7 3-5 6 11z'],
  ['flame', 'flame fire heat', 'M12 22a7 7 0 0 0 7-7c0-4-3-6-3.5-10-2 1.5-3 3.5-3 6-1-1-1.5-2.5-1.5-4C7 9 5 12 5 15a7 7 0 0 0 7 7z'],
  ['seismic', 'earthquake seismic activity', 'M2 12h4l2-6 3 12 3-9 2 3h6'],
];

export default uiIcons(raw, 'weather');
