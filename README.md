# Another Graph

Two classmates pick different graphs. Both can defend their choice. What should the writer change?

Open **public/index.html** in a browser. The whole game runs locally, even offline. No account, build step, key or package install is needed to play.

## Try the puzzle

1. Read the two clues and choose Graph A, Graph B or Both fit. Open the monthly table to check the numbers.
2. Compare the two years. Select **Revise clues** and add the clue about a range over 6 ppm.
3. Try again. Pick the graph with a range of 6.32 ppm. Under **Which clues mattered?**, read how many years would still fit without the May clue.
4. Select **Play as a pair**. One writer chooses a record and true statements, then hides the record and passes the device. The reader can ask for a revision by finding a second match. Swap roles after a unique solution. Both players use the same screen.

Use Tab or Shift+Tab to move, Space to toggle clues, Enter to activate buttons and Escape to close dialogs. A table gives the original values and arithmetic. Choices and history last for the current page session. Refresh to restart.

**Discussion prompt:** Two years end the same amount above January. How can their ranges differ? Use a peak and a low to support your answer.

## A second challenge

Return to the opening puzzle and revise the clues. Keep the May peak, uncheck the December change and check the range over 6 ppm. Only B fits on screen. How many years fit in the archive? Pick B to see a second example among the 10 matches. Add the December change back to narrow the answer to 2017.

## How it works

The browser compares five features for every year. Each clue must hold for the same record. A round ends only when one year in the full archive fits and the reader selects it. The recap independently removes each selected clue and counts the remaining records. A mismatch prompts the reader to retry. If more than one year fits, the writer can revise the clues. In pair mode, the history shows the years picked before each reshuffle. The opening pair is fixed. In pair mode a second match is sampled when possible, otherwise a different year is sampled, and display order is randomized.

The plots subtract January from each month and use a shared −3 to +6 ppm scale. Table values are absolute. The figures in public/observations.js are integers in hundredths of a part per million. This keeps equality tests exact at the published precision. The frozen dataset has no tied monthly maxima or minima. All December values exceed January values.

## Source and limits

[NOAA Global Monitoring Laboratory, Trends in Atmospheric Carbon Dioxide](https://gml.noaa.gov/ccgg/trends/data.html), [Mauna Loa monthly CSV](https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.csv), file dated December 16, 2026. We extracted the average column for January 2000 through December 2025. NOAA used Maunakea observations from December 2022 to July 4, 2023 during a volcanic interruption. Later files may revise means. The SHA-256 of the original CSV is `6b9fb4b215dfc1b83c5248c37c2b6b2d87728600bbd920aaee7bc67b144a52a6`. A unique answer is unique within these 26 records. This exercise does not measure learning gains.

## Optional server and tests

With Python 3.12 in a virtual environment, run:

```sh
python3 -m pip install starlette uvicorn httpx pytest playwright
python3 -m playwright install chromium
python3 -m pytest -q
./run.sh
```

Open http://127.0.0.1:8987/. The optional server exposes only public/. The tests cover the archive, all three opening choices, keyboard play, both roles and the serving boundary.

## Credits and AI use

Built for Cosmo Hacks 2026, College+. The source data predate the event. The puzzle, interface, matching logic and tests were created during the build window. An earlier internal data-checking workflow inspired the independent verification step. No code or presentation assets from a previous hackathon were imported.

OpenAI Codex proposed the concept, analyzed the data, wrote and debugged the game and tests, ran the checks and drafted the submission and demo. The demo uses Playwright screen capture, HyperFrames graphics, Microsoft Edge TTS narration and FFmpeg editing. The game has no AI service or model at runtime. The code uses native HTML, CSS, SVG and JavaScript. The optional server uses Starlette and Uvicorn. Tests use pytest, Playwright and HTTPX.
