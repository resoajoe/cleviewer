import { defineChannel } from "../src/sdk";

// SDK quickstart: 19 nonblank lines including imports.
export default defineChannel({
  id: "hello",
  number: 42,
  title: "HELLO WORLD",
  description: "A channel made in under thirty lines.",
  sdk: 1,
  create(ctx) {
    return {
      render(frame) {
        ctx.screen.clear("ink");
        ctx.screen.text(24, 32, "HELLO, TELEVISION!", "cream", 2);
        ctx.screen.text(24, 64, frame.wallTime.toISOString().slice(11, 19), "mint");
        ctx.screen.text(24, 88, "THIS CHANNEL IS YOURS.", "amber");
      },
    };
  },
});
