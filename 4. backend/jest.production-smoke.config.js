module.exports = {
  ...require("./jest.config.js"),

  testRegex: "0\\. tests/production-smoke/.*\\.smoke\\.test\\.ts$",

  collectCoverage: false,
};
