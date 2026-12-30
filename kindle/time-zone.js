import { prayerClock, savedZone, temporaryZone, zoneKey } from "./clock.js";

var welcome = document.getElementById("welcome");
var temporary = welcome ? null : temporaryZone();
if (temporary !== null) document.getElementById("top").getElementsByTagName("a")[0].href += location.search;
var timer;
var choices = document.getElementsByTagName("button");
function refresh() {
  var selected = temporary === null ? savedZone() : temporary;
  // A Kindle may have bookmarked the welcome page itself.
  if (welcome && selected !== null) {
    location.replace("./");
    return;
  }
  window.clearTimeout(timer);
  timer = window.setTimeout(refresh, 60000 - new Date().getTime() % 60000);
  for (var i = 0; i < choices.length; i++) {
    var button = choices[i];
    var zone = Number(button.value);
    var clock = prayerClock(zone);
    var date = clock.wall;
    var hour = clock.getHours();
    button.setAttribute("aria-pressed", String(zone === selected));
    button.getElementsByTagName("span")[0].innerHTML =
      (date.getUTCMonth() + 1) + "/" + date.getUTCDate() + " · " +
      (hour % 12 || 12) + ":" + ("0" + date.getUTCMinutes()).slice(-2) + (hour < 12 ? " am" : " pm");
  }
}
function choose() {
  try {
    window.localStorage.setItem(zoneKey, this.value);
  } catch (ignored) {}
  location.replace(savedZone() === Number(this.value) ? "./" : "./?zone=" + this.value);
}
for (var i = 0; i < choices.length; i++) choices[i].onclick = choose;
refresh();
window.onpageshow = window.onfocus = refresh;
