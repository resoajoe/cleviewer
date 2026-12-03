import { defineChannel } from "../sdk";
import { wrapText } from "../display/font";

const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const MONTHS = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
];

export default defineChannel({
  id: "clock",
  number: 1,
  title: "THE CLOCK",
  description: "Time, date, and the shape of the day.",
  sdk: 1,
  create(ctx) {
    return {
      render(frame) {
        const { screen } = ctx;
        const area = screen.safeArea();
        screen.clear("ink");
        const now = frame.wallTime;
        const hh = String(now.getHours()).padStart(2, "0");
        const mm = String(now.getMinutes()).padStart(2, "0");
        const ss = String(now.getSeconds()).padStart(2, "0");

        screen.text(area.x, area.y, "THE CLOCK", "mint", 1);
        screen.text(area.x, area.y + 26, `${hh}:${mm}`, "cream", 4);
        screen.text(area.x + 4, area.y + 62, ss, "amber", 2);

        const dateLine = `${DAYS[now.getDay()] ?? ""}  ${now.getDate()} ${MONTHS[now.getMonth()] ?? ""} ${now.getFullYear()}`;
        for (const [i, line] of wrapText(dateLine, area.w - 8, 1).entries()) {
          screen.text(area.x, area.y + 92 + i * 12, line, "ice");
        }

        // Day progress bar: elapsed fraction of the local day.
        const seconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
        const fraction = seconds / 86400;
        const barY = area.y + area.h - 30;
        screen.rect(area.x, barY, area.w, 8, "night");
        screen.rect(area.x, barY, Math.round(area.w * fraction), 8, "amber");
        screen.text(area.x, barY + 12, "DAYLIGHT BURNS", "slate");
      },
    };
  },
});
