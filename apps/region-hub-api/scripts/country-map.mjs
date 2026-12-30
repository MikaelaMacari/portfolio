import {
  geoArea,
  geoAzimuthalEqualArea,
  geoCentroid,
  geoDistance,
  geoPath,
} from "d3-geo";

import {
  CODES_BY_SHAPE_NAME,
  COMBINED_COUNTRY_CODES,
  COUNTRY_EXTENT,
  MAP_HEIGHT,
  MAP_WIDTH,
  MARKER_DOT_RADIUS,
  MARKER_MAXIMUM_AREA,
  MARKER_RADIUS,
  MAX_PROJECTION_SCALE,
  MINIMUM_VISIBLE_SIZE,
  FRAMING_MAXIMUM_GAP,
  FRAMING_MINIMUM_AREA,
  FRAMING_SAMPLE_SIZE,
  SIMPLIFY_TOLERANCE,
} from "./models/media.constants.mjs";

const toTenths = (value) => Math.round(value * 10);

const formatTenths = (tenths) => String(tenths / 10).replace(/^(-?)0\./, "$1.");

const joinNumbers = (numbers) =>
  numbers
    .map(formatTenths)
    .reduce((joined, number) =>
      number.startsWith("-") ? joined + number : `${joined},${number}`,
    );

const codeOfShape = (shape) =>
  CODES_BY_SHAPE_NAME[shape.properties.ADMIN] ?? shape.properties.ISO_A2_EH;

const splitIntoPolygons = (shape) => {
  const { type, coordinates } = shape.geometry;
  const polygons = type === "Polygon" ? [coordinates] : coordinates;

  return polygons.map((rings) => ({ type: "Polygon", coordinates: rings }));
};

function distanceFromSegment([x, y], [startX, startY], [endX, endY]) {
  const deltaX = endX - startX;
  const deltaY = endY - startY;
  const lengthSquared = deltaX * deltaX + deltaY * deltaY;
  const position = lengthSquared
    ? Math.max(
        0,
        Math.min(
          1,
          ((x - startX) * deltaX + (y - startY) * deltaY) / lengthSquared,
        ),
      )
    : 0;

  return Math.hypot(
    x - startX - position * deltaX,
    y - startY - position * deltaY,
  );
}

function simplifyLine(points) {
  if (points.length < 3) {
    return points;
  }

  const first = points[0];
  const last = points.at(-1);
  let farthestDistance = 0;
  let farthestIndex = 0;

  for (let index = 1; index < points.length - 1; index++) {
    const distance = distanceFromSegment(points[index], first, last);

    if (distance > farthestDistance) {
      farthestDistance = distance;
      farthestIndex = index;
    }
  }

  if (farthestDistance <= SIMPLIFY_TOLERANCE) {
    return [first, last];
  }

  return [
    ...simplifyLine(points.slice(0, farthestIndex + 1)).slice(0, -1),
    ...simplifyLine(points.slice(farthestIndex)),
  ];
}

function simplifyRing(points) {
  if (points.length <= 8) {
    return points;
  }

  const half = Math.floor(points.length / 2);

  return [
    ...simplifyLine(points.slice(0, half + 1)).slice(0, -1),
    ...simplifyLine(points.slice(half)),
  ];
}

function projectRings(projection, object) {
  const rings = [];
  let ring = [];

  geoPath(projection, {
    moveTo: (x, y) => {
      ring = [[x, y]];
      rings.push(ring);
    },
    lineTo: (x, y) => ring.push([x, y]),
    closePath: () => ring.push(ring[0]),
    arc: () => {},
    beginPath: () => {},
  })(object);

  return rings.map(simplifyRing);
}

const isVisible = (ring) =>
  [0, 1].some((axis) => {
    const values = ring.map((point) => point[axis]);

    return Math.max(...values) - Math.min(...values) >= MINIMUM_VISIBLE_SIZE;
  });

function toRelativePath(ring) {
  const points = ring.map((point) => point.map(toTenths));
  const steps = points
    .slice(1)
    .flatMap(([x, y], index) => [x - points[index][0], y - points[index][1]]);

  return `M${joinNumbers(points[0])}l${joinNumbers(steps)}z`;
}

const toPathData = (rings) => rings.map(toRelativePath).join("");

function outline(polygon) {
  const [ring] = polygon.coordinates;
  const step = Math.max(1, Math.floor(ring.length / FRAMING_SAMPLE_SIZE));
  const points = ring.filter((_, index) => index % step === 0);
  const centre = geoCentroid(polygon);
  const radius = Math.max(...points.map((point) => geoDistance(centre, point)));

  return { polygon, points, centre, radius };
}

const areNeighbours = (first, second) =>
  geoDistance(first.centre, second.centre) - first.radius - second.radius <=
    FRAMING_MAXIMUM_GAP &&
  first.points.some((point) =>
    second.points.some(
      (other) => geoDistance(point, other) <= FRAMING_MAXIMUM_GAP,
    ),
  );

function frameCountry(shapes) {
  const [mainland, ...others] = shapes
    .flatMap(splitIntoPolygons)
    .sort((first, second) => geoArea(second) - geoArea(first));
  const cluster = [outline(mainland)];
  let remaining = others
    .filter((polygon) => geoArea(polygon) >= FRAMING_MINIMUM_AREA)
    .map(outline);

  for (const member of cluster) {
    const neighbours = remaining.filter((candidate) =>
      areNeighbours(member, candidate),
    );

    remaining = remaining.filter(
      (candidate) => !neighbours.includes(candidate),
    );
    cluster.push(...neighbours);
  }

  return {
    type: "GeometryCollection",
    geometries: cluster.map(({ polygon }) => polygon),
  };
}

function centreInExtent(projection, framed) {
  const [[left, top], [right, bottom]] = COUNTRY_EXTENT;
  const [[minX, minY], [maxX, maxY]] = geoPath(projection).bounds(framed);
  const [x, y] = projection.translate();

  projection.translate([
    x + (left + right - minX - maxX) / 2,
    y + (top + bottom - minY - maxY) / 2,
  ]);
}

function fitProjection(framed) {
  const [longitude, latitude] = geoCentroid(framed);
  const projection = geoAzimuthalEqualArea()
    .rotate([-longitude, -latitude])
    .fitExtent(COUNTRY_EXTENT, framed);
  const isTooClose = projection.scale() > MAX_PROJECTION_SCALE;

  if (isTooClose) {
    projection.scale(MAX_PROJECTION_SCALE);
    centreInExtent(projection, framed);
  }

  projection
    .clipExtent([
      [0, 0],
      [MAP_WIDTH, MAP_HEIGHT],
    ])
    .clipAngle(90);

  return { projection, isTooClose, centre: [longitude, latitude] };
}

function drawMarker(projection, centre) {
  const [x, y] = projection(centre).map(Math.round);

  return `<circle class="marker" cx="${x}" cy="${y}" r="${MARKER_RADIUS}"/><circle class="dot" cx="${x}" cy="${y}" r="${MARKER_DOT_RADIUS}"/>`;
}

export function drawCountryMap(shapes, countryCode) {
  const wantedCodes = COMBINED_COUNTRY_CODES[countryCode] ?? [countryCode];
  const countryShapes = shapes.filter((shape) =>
    wantedCodes.includes(codeOfShape(shape)),
  );

  if (!countryShapes.length) {
    return null;
  }

  const framed = frameCountry(countryShapes);
  const { projection, isTooClose, centre } = fitProjection(framed);
  const land = shapes
    .filter((shape) => !countryShapes.includes(shape))
    .map((shape) =>
      toPathData(projectRings(projection, shape).filter(isVisible)),
    )
    .join("");
  const country = countryShapes
    .map((shape) => toPathData(projectRings(projection, shape)))
    .join("");
  const needsMarker =
    isTooClose && geoPath(projection).area(framed) < MARKER_MAXIMUM_AREA;
  const marker = needsMarker ? drawMarker(projection, centre) : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" preserveAspectRatio="xMaxYMin slice"><path class="land" d="${land}"/><path class="country" d="${country}"/>${marker}</svg>\n`;
}
