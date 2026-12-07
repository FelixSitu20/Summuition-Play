"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const landing = fs.readFileSync("guest/index.html", "utf8");
const player = fs.readFileSync("guest/game/index.html", "utf8");
const css = html => html.match(/<style>([\s\S]*?)<\/style>/)[1];
for (const html of [landing, player]) {
  const style = css(html);
  for (const color of (html === landing ? ["#131314", "#1c1c1d", "#29292b", "#f2eee4", "#273a51", "#c4b797"] : ["#3b3d40", "#d4d0c6", "#a4a7aa", "#bcb5a6", "#303236"])) assert.ok(style.includes(color), color);
  if (html === player) assert.doesNotMatch(style, /#(?:121213|1d1d1e|f2eee4|fffaf0|b8bcc1|aaa9a6|29292b)\b/i);
  assert.match(style, /font-family:Beholden/);
  if(html===landing)assert.match(style, /data:font\/ttf;base64,/);else {assert.match(style,/TemplateData\/Beholden-Regular.ttf/);assert.match(style,/TemplateData\/Beholden-Bold.ttf/);}
  assert.match(style, /data:image\/png;base64,/);
}
assert.match(landing, /background:#29292b;color:#f2eee4/);
assert.match(landing, /\.play:hover\{background:#273a51;color:#f2eee4\}/);
assert.match(player, /button:hover\{background:#bcb5a6;color:#303236\}/);
assert.match(player, /#player:fullscreen #fullscreen\{background:#3b3d40ed\}/);
assert.match(player, /canvas\{[^}]*background:#101112/);
assert.match(player, /#status\{[^}]*background:#101112/);
assert.match(css(landing), /background:#131314/);
assert.equal((css(player).match(/background:#101112/g)||[]).length,4);
assert.doesNotMatch(css(player), /background:#303134/);
function luminance(hex) {
  const rgb = hex.match(/\w\w/g).map(x => parseInt(x, 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
  return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
}
for (const [foreground, background] of [["f2eee4","29292b"],["a9aaa8","1c1c1d"],["f2eee4","273a51"],["d4d0c6","292a2d"],["a4a7aa","292a2d"],["d4d0c6","303134"],["d4d0c6","3b3d40"],["a4a7aa","303134"],["a4a7aa","3b3d40"],["303236","bcb5a6"]]) {
  const values = [luminance(foreground), luminance(background)].sort((a,b) => b-a);
  assert.ok((values[0]+.05)/(values[1]+.05) >= 4.5, `${foreground} on ${background}`);
}
console.log("PASS: neutral player background and new title-matched guest palette, retained font/artwork, fullscreen backdrop, hover ink and >=4.5:1 text contrast.");

const paused=fs.readFileSync("guest/session-ended.html","utf8");
assert.ok(css(paused).replace(/\r\n/g,'\n').startsWith(css(landing).replace(/\r\n/g,'\n')),"Paused page reuses complete guest frame/font/palette CSS");
assert.match(paused,/id="reason"/);assert.match(paused,/href="\.\/">Back to Summuition/);
