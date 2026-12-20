import { uiIcons } from '../lib.js';

const CART = 'c 9 20 1.5;c 18 20 1.5;M2 3h3l2.7 12.4a1.5 1.5 0 0 0 1.5 1.1h8.6a1.5 1.5 0 0 0 1.5-1.2L21 7H6';
const BAG = 'M5 7h14l-1 14H6z;M9 10V6a3 3 0 0 1 6 0v4';

export const raw = [
  ['shopping-cart', 'cart shopping checkout', CART],
  ['cart-plus', 'cart add buy', `${CART};M13 8.5v5;M10.5 11h5`],
  ['shopping-bag', 'bag shopping purchase', BAG],
  ['bag-check', 'bag purchased order', `${BAG};M9.5 15l2 2 3.5-3.5`],
  ['basket', 'basket groceries shop', 'M3 10h18l-2 10a1.5 1.5 0 0 1-1.5 1h-11A1.5 1.5 0 0 1 5 20z;M7 10l4-7;M17 10l-4-7;M9 14v3;M15 14v3;M12 14v3'],
  ['store', 'store shop market', 'M3 9l2-6h14l2 6;M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0;M5 12v9h14v-9;M10 21v-5h4v5'],
  ['credit-card', 'credit card payment', 'r 2 5 20 14 2;M2 10h20;M6 15h4'],
  ['wallet', 'wallet money purse', 'M20 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6;M17 13.5h.01'],
  ['receipt', 'receipt bill invoice', 'M5 2v20l2.5-1.5L10 22l2-1.5 2 1.5 2.5-1.5L19 22V2l-2.5 1.5L14 2l-2 1.5L10 2 7.5 3.5z;M9 8h6;M9 12h6;M9 16h3'],
  ['tag', 'tag price label', 'M2.5 12.5V4a1.5 1.5 0 0 1 1.5-1.5h8.5l9 9-10 10z;M7.5 7.5h.01'],
  ['tags', 'tags labels prices', 'M2 11V3.5A1.5 1.5 0 0 1 3.5 2H11l8 8-9 9z;M6.5 6.5h.01;M14 2l8 8-9 9'],
  ['percent', 'percent discount sale', 'M19 5L5 19;c 6.5 6.5 2.5;c 17.5 17.5 2.5'],
  ['coins', 'coins money change', 'c 8.5 8.5 6;M18.4 10.6A6 6 0 1 1 10.6 18.4;M8.5 6.5v4'],
  ['dollar', 'dollar money usd', 'M12 2v20;M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
  ['euro', 'euro money eur', 'M18 6.5A7 7 0 1 0 18 17.5;M4 10h9;M4 14h9'],
  ['pound', 'pound money gbp', 'M17 20H6c2-1.5 3-3.5 3-6V8a4 4 0 0 1 7.5-2;M5 12h9'],
  ['yen', 'yen money jpy', 'M6 3l6 9 6-9;M12 12v9;M7 13h10;M7 17h10'],
  ['banknote', 'banknote cash bill', 'r 2 6 20 12 2;c 12 12 2.5;M6 12h.01;M18 12h.01'],
  ['piggy-bank', 'piggy savings bank', 'M19 9.5c-.4-1.4-1.3-2.6-2.5-3.5L17 3l-3 1.6A8 8 0 0 0 4 11c0 2.2 1 4.2 2.6 5.6L7 20h3l.5-2h3l.5 2h3l.5-3c1-.7 1.8-1.6 2.3-2.5H22v-5z;M9 8.5h3;M15.5 10.5h.01'],
  ['package', 'package parcel box', 'M21 8l-9-5-9 5v8l9 5 9-5z;M3 8l9 5 9-5;M12 13v8;M7.5 5.5l9 5'],
  ['truck', 'truck delivery shipping', 'M2 5h12v11H2z;M14 9h4l3 4v3h-7;c 6.5 17.5 2;c 17.5 17.5 2'],
  ['barcode-scan', 'scan barcode checkout', 'M3 7V5a2 2 0 0 1 2-2h2;M17 3h2a2 2 0 0 1 2 2v2;M21 17v2a2 2 0 0 1-2 2h-2;M7 21H5a2 2 0 0 1-2-2v-2;M7 8v8;M10 8v8;M14 8v8;M17 8v8'],
  ['discount-badge', 'discount badge offer', 'M12 2l2.4 1.8 3-.3.9 2.9 2.6 1.6-.9 2.9.9 2.9-2.6 1.6-.9 2.9-3-.3L12 22l-2.4-1.8-3 .3-.9-2.9-2.6-1.6.9-2.9-.9-2.9 2.6-1.6.9-2.9 3 .3z;M9 15l6-6;M9.5 9.5h.01;M14.5 14.5h.01'],
  ['cash-register', 'cash register pos', 'r 3 13 18 8 1.5;M6 13V9h12v4;M9 9V4h6v5;M7 17h2;M11 17h2;M15 17h2'],
  ['contract', 'contract agreement sign', 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7;M8 8h6;M8 12h4;M18.5 11.5l2 2-6 6h-2v-2z'],
  ['chart-bar', 'chart bar analytics', 'M3 3v18h18;M7 16v-4;M11 16V8;M15 16v-6;M19 16V5'],
  ['chart-line', 'chart line growth', 'M3 3v18h18;M6 15l4-5 3 3 6-7'],
  ['chart-pie', 'chart pie share', 'M21 12A9 9 0 1 1 12 3v9z;M15 2.5A7 7 0 0 1 21.5 9H15z'],
  ['bank', 'bank finance building', 'M12 3l9 6H3z;M5 9v9;M9.7 9v9;M14.3 9v9;M19 9v9;M3 21h18;M3 18h18'],
  ['scale', 'scale balance justice', 'M12 3v18;M8 21h8;M5 7h14;M5 7l-3 7a3 3 0 0 0 6 0z;M19 7l-3 7a3 3 0 0 0 6 0z'],
  ['gem', 'gem diamond premium', 'M6 3h12l4 6-10 12L2 9z;M2 9h20;M9.5 3L8 9l4 12 4-12-1.5-6'],
  ['crown', 'crown premium king', 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5z;M5 21h14'],
  ['ticket', 'ticket event pass', 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z;M14 5v2;M14 11v2;M14 17v2'],
  ['gift-card', 'gift card voucher', 'r 2 6 20 13 2;M2 11h20;M9 6c-1-3 3-4 3 0;M15 6c1-3-3-4-3 0'],
  ['hand-cash', 'payment hand cash', 'M2 14h3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H2;M6 15.5h3.5l3.5 1.5a1.5 1.5 0 0 1-.5 3H9;M6 20h9l6-4a1.6 1.6 0 0 0-2-2.5L15 16;r 9 3 9 6 1;c 13.5 6 1'],
  ['warehouse', 'warehouse storage inventory', 'M2 21V8l10-5 10 5v13;M6 21v-9h12v9;M6 15h12;M6 18h12'],
  ['refund', 'refund return money', 'r 2 6 20 13 2;M10 15l-3-2.5L10 10;M7 12.5h6a3 3 0 0 1 0 6'],
  ['order-list', 'order list checklist', 'r 4 3 16 18 2;M8 8h.01;M11 8h5;M8 12h.01;M11 12h5;M8 16h.01;M11 16h5'],
  ['gavel', 'gavel auction bid', 'M4 20l7.5-7.5;M10 7l7 7;M13 4l7 7;M11.5 5.5l7 7;M14 21h7'],
  ['loyalty-card', 'loyalty card rewards', 'r 2 5 20 14 2;M12 8.5l1.1 2.2 2.4.3-1.7 1.7.4 2.3-2.2-1.1-2.2 1.1.4-2.3-1.7-1.7 2.4-.3z'],
];

export default uiIcons(raw, 'commerce');
