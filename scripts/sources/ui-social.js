import { uiIcons } from '../lib.js';

const PHONE = 'M5 3h3l2 5-2.5 1.5a11 11 0 0 0 7 7L16 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z';
const BELL = 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9;M10.3 21a1.9 1.9 0 0 0 3.4 0';
const THUMB = 'M3 10h4v11H3z;M7 10l4-8a2.5 2.5 0 0 1 2.5 2.5V8H19a2 2 0 0 1 2 2.3l-1.4 8.5a2.5 2.5 0 0 1-2.5 2.2H7';
const SQ = 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-5 4z';
const CAL = 'r 3 5 18 16 2;M3 10h18;M8 3v4;M16 3v4';

export const raw = [
  ['user', 'user person profile', 'c 12 8 4;M4 21a8 8 0 0 1 16 0'],
  ['users', 'users team group', 'c 9 8 3.5;M2 20a7 7 0 0 1 14 0;M16 4.3a3.5 3.5 0 0 1 0 7.4;M18 13.5a7 7 0 0 1 4 6.5'],
  ['user-plus', 'user add invite', 'c 9 8 4;M1.5 21a7.5 7.5 0 0 1 15 0;M19 8v6;M16 11h6'],
  ['user-minus', 'user remove unfollow', 'c 9 8 4;M1.5 21a7.5 7.5 0 0 1 15 0;M16 11h6'],
  ['user-check', 'user verified approved', 'c 9 8 4;M1.5 21a7.5 7.5 0 0 1 15 0;M16 11l2 2 4-4'],
  ['user-circle', 'avatar account profile', 'c 12 12 9.5;c 12 10 3;M6.5 18.5a6.5 6.5 0 0 1 11 0'],
  ['id-card', 'id card identity', 'r 2 5 20 14 2;c 8 11 2;M5 16a3 3 0 0 1 6 0;M14 10h5;M14 14h4'],
  ['chat-bubble', 'chat message bubble', 'M21 12a8 8 0 0 1-11.8 7L4 20.5l1.5-4.8A8 8 0 1 1 21 12z'],
  ['chat-square', 'chat message comment', SQ],
  ['chat-dots', 'chat typing message', `${SQ};M8 10h.01;M12 10h.01;M16 10h.01`],
  ['chats', 'chats conversation messages', 'M16 3H4a1 1 0 0 0-1 1v10l3-3h10a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1z;M8 15v1a1 1 0 0 0 1 1h9l3 3V9a1 1 0 0 0-1-1h-1'],
  ['mail', 'mail email envelope', 'r 2 4 20 16 2;M3 6l9 7 9-7'],
  ['mail-open', 'mail read email', 'M3 10l9-6 9 6v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z;M3 10l9 6 9-6'],
  ['send', 'send paper plane', 'M22 2L11 13;M22 2l-7 20-4-9-9-4z'],
  ['at-sign', 'at email mention', 'c 12 12 4;M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8'],
  ['phone', 'phone call telephone', PHONE],
  ['phone-ringing', 'phone ringing call', `${PHONE};M15 3a6 6 0 0 1 6 6;M15 7a2 2 0 0 1 2 2`],
  ['bell', 'bell notification alert', BELL],
  ['bell-off', 'bell muted silent', `${BELL};M3 3l18 18`],
  ['heart', 'heart love like', 'M12 20.5s-8.5-5-8.5-11A4.5 4.5 0 0 1 12 6.5a4.5 4.5 0 0 1 8.5 3c0 6-8.5 11-8.5 11z'],
  ['thumbs-up', 'thumbs up like', THUMB],
  ['thumbs-down', 'thumbs down dislike', `@matrix(1 0 0 -1 0 24);${THUMB}`],
  ['share-nodes', 'share network nodes', 'c 18 5 3;c 6 12 3;c 18 19 3;M8.6 13.5l6.8 4;M15.4 6.5l-6.8 4'],
  ['share', 'share export send', 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8;M16 6l-4-4-4 4;M12 2v13'],
  ['globe', 'globe world web', 'c 12 12 9.5;M2.5 12h19;M12 2.5a14.5 14.5 0 0 1 0 19;M12 2.5a14.5 14.5 0 0 0 0 19'],
  ['hashtag', 'hashtag topic tag', 'M4 9h16;M4 15h16;M10 3L8 21;M16 3l-2 18'],
  ['megaphone', 'megaphone announce marketing', 'M3 10v4a1 1 0 0 0 1 1h3l8 5V4L7 9H4a1 1 0 0 0-1 1z;M7 15l1.5 5.5h2.5L10 16.5;M18.5 8.5a5 5 0 0 1 0 7'],
  ['quote', 'quote testimonial citation', 'M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.5-1.5 4.5-4 5;M19 11h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.5-1.5 4.5-4 5'],
  ['smile', 'smile happy emoji', 'c 12 12 9.5;M8 14a5 5 0 0 0 8 0;M9 9.5h.01;M15 9.5h.01'],
  ['frown', 'frown sad emoji', 'c 12 12 9.5;M8 16.5a5 5 0 0 1 8 0;M9 9.5h.01;M15 9.5h.01'],
  ['meh', 'meh neutral emoji', 'c 12 12 9.5;M8 15h8;M9 9.5h.01;M15 9.5h.01'],
  ['star', 'star favorite rating', 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z'],
  ['flag', 'flag report mark', 'M5 22V3;M5 4h12l-2.5 4.5L17 13H5'],
  ['medal', 'medal award prize', 'c 12 9 6;M8.5 14L7 22l5-3 5 3-1.5-8'],
  ['trophy', 'trophy winner cup', 'M7 3h10v6a5 5 0 0 1-10 0z;M7 5H4v2a3 3 0 0 0 3 3;M17 5h3v2a3 3 0 0 1-3 3;M12 14v4;M8 21h8;M9 18h6'],
  ['gift', 'gift present surprise', 'r 3 8 18 4 1;M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8;M12 8v13;M12 8C10 3 6 4 7 6.5S12 8 12 8;M12 8c2-5 6-4 5-1.5S12 8 12 8'],
  ['cake', 'cake birthday party', 'M4 21v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8;M2 21h20;M4 16c1.5 1 3 1 4 0s2.5-1 4 0 2.5 1 4 0 2.5-1 4 0;M12 11V7;M12 4.5h.01'],
  ['calendar', 'calendar date schedule', CAL],
  ['calendar-check', 'calendar event booked', `${CAL};M9 15.5l2 2 4-4`],
  ['clock', 'clock time hour', 'c 12 12 9.5;M12 7v5l3 2'],
  ['alarm', 'alarm wake timer', 'c 12 13 8;M12 9v4l2.5 2;M3 5l3-2.5;M21 5l-3-2.5'],
  ['hourglass', 'hourglass waiting time', 'M6 2h12;M6 22h12;M7 2v4l5 6 5-6V2;M7 22v-4l5-6 5 6v4'],
  ['map-pin', 'location pin place', 'M12 21.5s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z;c 12 9.5 2.5'],
  ['map', 'map travel route', 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z;M9 3v15;M15 6v15'],
  ['compass', 'compass explore direction', 'c 12 12 9.5;M15.5 8.5l-2 5-5 2 2-5z'],
];

export default uiIcons(raw, 'social');
