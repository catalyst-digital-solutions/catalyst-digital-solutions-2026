import assert from "node:assert/strict";
import { test } from "node:test";
import { contactAbuseError, containsPromoUrl, isReserved555, PROMO_URL_ERROR, RESERVED_PHONE_ERROR } from "./contact-guard";

test("rejects the Nov 28 Maria Demo number and the fictional 555 block", () => {
  assert.equal(isReserved555("(202) 555-1073"), true);
  assert.equal(isReserved555("+1 (202) 555-1073"), true);
  assert.equal(isReserved555("202.555.1073"), true);
  assert.equal(isReserved555("(661) 555-0100"), true);
  assert.equal(isReserved555("(661) 555-0199"), true);
  assert.equal(isReserved555("555-202-1073"), true);
  assert.equal(isReserved555("(661) 321-6789"), false);
  assert.equal(isReserved555("(202) 123-5555"), false);
  assert.equal(isReserved555(""), false);
});

test("rejects http(s) links in free text and allows the website field", () => {
  assert.equal(containsPromoUrl("Come take a look-> https://vicecitybet.net"), true);
  assert.equal(containsPromoUrl("Access the site we've arranged-> HTTP://ViceCityBet.net/go"), true);
  assert.equal(containsPromoUrl("We need more booked jobs."), false);
  assert.equal(containsPromoUrl("https://acme-electric.example"), true);

  const shared = {
    name: "Jamie Lee",
    email: "jamie@acme-electric.example",
    company: "Acme Electric",
    challenge: "Estimates sit in a shared inbox.",
    trade: "Electrical",
    phone: "(661) 321-6789",
  };
  assert.equal(contactAbuseError({ ...shared, url: "https://acme-electric.example" }), null);
  assert.equal(
    contactAbuseError({ ...shared, company: "Come take a look-> https://vicecitybet.net" }),
    PROMO_URL_ERROR,
  );
  assert.equal(
    contactAbuseError({ ...shared, challenge: "Access the site we've arranged-> https://vicecitybet.net" }),
    PROMO_URL_ERROR,
  );
  assert.equal(contactAbuseError({ ...shared, name: "See https://vicecitybet.net" }), PROMO_URL_ERROR);
  assert.equal(contactAbuseError({ ...shared, tradeOther: "Solar https://vicecitybet.net" }), PROMO_URL_ERROR);
  assert.equal(contactAbuseError({ ...shared, phone: "(202) 555-1073" }), RESERVED_PHONE_ERROR);
});
