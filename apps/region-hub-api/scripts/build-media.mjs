import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { geoContains } from "d3-geo";

import { drawCountryMap } from "./country-map.mjs";
import {
  BOUNDARY_FILES,
  CODES_WITHOUT_FLAG,
  EXPECTED_BORDERS,
  FLAG_SOURCE_URL,
  NATURAL_EARTH_URL,
  SHAPES_FROM_STANDARD_FILE,
} from "./models/media.constants.mjs";

const projectFolder = join(import.meta.dirname, "..");
const mediaFolder = join(projectFolder, "public", "media");
const cacheFolder = join(tmpdir(), "region-hub-boundaries");

async function download(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Download failed with ${response.status}: ${url}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

async function loadShapes(fileName) {
  const cachedFile = join(cacheFolder, fileName);

  if (!existsSync(cachedFile)) {
    await writeFile(
      cachedFile,
      await download(`${NATURAL_EARTH_URL}/${fileName}`),
    );
  }

  return JSON.parse(await readFile(cachedFile, "utf8")).features;
}

async function loadBoundaries() {
  const standard = await loadShapes(BOUNDARY_FILES.standard);
  const pointOfView = await loadShapes(BOUNDARY_FILES.ukrainePointOfView);
  const isFromStandard = (shape) =>
    SHAPES_FROM_STANDARD_FILE.includes(shape.properties.ADMIN);

  return [
    ...pointOfView.filter((shape) => !isFromStandard(shape)),
    ...standard.filter(isFromStandard),
  ];
}

function assertBorders(shapes) {
  for (const { place, point, shapeName } of EXPECTED_BORDERS) {
    const found = shapes
      .filter((shape) => geoContains(shape, point))
      .map((shape) => shape.properties.ADMIN);

    if (found.join() !== shapeName) {
      throw new Error(
        `${place} should be in ${shapeName}, found in: ${found.join() || "nothing"}`,
      );
    }
  }
}

async function readCountryCodes() {
  const data = JSON.parse(
    await readFile(
      join(projectFolder, "database", "data", "countries.json"),
      "utf8",
    ),
  );

  return Object.values(data.regions).flat().sort();
}

async function replaceFolder(name, files) {
  const folder = join(mediaFolder, name);

  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });

  for (const [fileName, content] of files) {
    await writeFile(join(folder, fileName), content);
  }
}

async function drawMaps(countryCodes) {
  const shapes = await loadBoundaries();

  assertBorders(shapes);

  return countryCodes.map((code) => {
    const map = drawCountryMap(shapes, code);

    if (!map) {
      throw new Error(`No boundary for ${code}`);
    }

    return [`${code.toLowerCase()}.svg`, map];
  });
}

async function downloadFlags(countryCodes) {
  const files = [];

  for (const code of countryCodes) {
    if (!CODES_WITHOUT_FLAG.includes(code)) {
      const fileName = `${code.toLowerCase()}.webp`;

      files.push([fileName, await download(`${FLAG_SOURCE_URL}/${fileName}`)]);
    }
  }

  return files;
}

const countryCodes = await readCountryCodes();

await mkdir(cacheFolder, { recursive: true });
const maps = await drawMaps(countryCodes);
const flags = await downloadFlags(countryCodes);

await replaceFolder("maps", maps);
await replaceFolder("flags", flags);
console.log(`Built media for ${countryCodes.length} countries`);
