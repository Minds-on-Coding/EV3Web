# EV3 Web

A playful, browser-based LEGO MINDSTORMS EV3 robot lab. The current app is a **simulator**: drive a virtual robot around the arena, adjust motor power, inspect simulated sensor readings, and try quick commands. It does not connect to or control a physical EV3 brick.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Use the on-screen drive pad or **W/A/S/D** / arrow keys to move; press **Space** to stop. Adjust the ultrasonic slider to simulate distance readings. Use the reset button to restart the arena.

## Build

```bash
npm run build
npm run preview
```

Built with React and Vite.
