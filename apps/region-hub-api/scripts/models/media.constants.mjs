export const NATURAL_EARTH_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson";

export const BOUNDARY_FILES = {
  standard: "ne_10m_admin_0_countries.geojson",
  ukrainePointOfView: "ne_10m_admin_0_countries_ukr.geojson",
};

export const SHAPES_FROM_STANDARD_FILE = ["Republic of Serbia", "Kosovo"];

export const CODES_BY_SHAPE_NAME = { Kosovo: "XK" };

export const COMBINED_COUNTRY_CODES = { JG: ["JE", "GG"] };

export const EXPECTED_BORDERS = [
  { place: "Simferopol", point: [34.1, 44.95], shapeName: "Ukraine" },
  { place: "Sevastopol", point: [33.52, 44.6], shapeName: "Ukraine" },
  { place: "Donetsk", point: [37.8, 48.0], shapeName: "Ukraine" },
  { place: "Tiraspol", point: [29.63, 46.84], shapeName: "Moldova" },
  { place: "Sukhumi", point: [41.02, 43.0], shapeName: "Georgia" },
  { place: "Pristina", point: [21.17, 42.66], shapeName: "Kosovo" },
];

export const FLAG_SOURCE_URL = "https://flagcdn.com/w320";

export const CODES_WITHOUT_FLAG = ["JG"];

export const MAP_WIDTH = 1000;

export const MAP_HEIGHT = 630;

export const COUNTRY_EXTENT = [
  [570, 50],
  [960, 370],
];

export const MAX_PROJECTION_SCALE = 1500;

export const SIMPLIFY_TOLERANCE = 0.7;

export const MINIMUM_VISIBLE_SIZE = 2;

export const MARKER_MAXIMUM_AREA = 400;

export const MARKER_RADIUS = 22;

export const MARKER_DOT_RADIUS = 4;

export const FRAMING_MAXIMUM_GAP = 0.096;

export const FRAMING_MINIMUM_AREA = 0.00001;

export const FRAMING_SAMPLE_SIZE = 300;
