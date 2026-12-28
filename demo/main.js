// Entry point of the single-file solo demo (npm run demo builds dist/solo-demo.html).
import { localNet } from './local-net.js';
import { publicContent } from '../game/content.js';
import { startApp } from '../public/js/app.js';

const net = localNet(window.BAYOU_DATA);
const { app } = startApp(net, publicContent(net.content));
if (location.hash === '#debug') window.bayou = app;
