

import testData from "../fixtures/test_data.json";
import { preparePayload, validateResponse } from "../support/utils";

Object.entries(testData).forEach(([category, categoryData]) => {
  if (!categoryData || Object.keys(categoryData).length === 0) return;

  describe(`${category} API`, () => {
    Object.entries(categoryData).forEach(([caseType, cases]) => {
      if (!cases || cases.length === 0) return;

      describe(`${caseType} cases`, () => {
        cases.forEach((tc) => {
          it(`${tc.id}: ${tc.description}`, () => {

            // Utility: execute preSetup offers if defined
            const executePreSetup = () => {
              if (!tc.preSetup) return Cypress.Promise.resolve();

              const setups = Array.isArray(tc.preSetup) ? tc.preSetup : [tc.preSetup];

              return setups.reduce((prev, setup) => {
                return prev.then(() => {
                  if (setup.addOffer) {
                    const offerPayload = preparePayload(setup.addOffer);
                    return cy.addOffer(offerPayload);
                  }
                  return Cypress.Promise.resolve();
                });
              }, Cypress.Promise.resolve());
            };

            // Utility: standard request + validation
            const requestAndValidate = (requestFn) => {
              requestFn().then((res) => {
                validateResponse(res, tc.expectedStatus, tc.expectedBody, tc.expectedBodyPattern);
              });
            };

            // Execute preSetup first
            executePreSetup().then(() => {

              // 1️⃣ Payload cases (POST)
              if (tc.payload) {
                const payload = preparePayload(tc.payload);

                if (tc.duplicate) {
                  cy.addOffer(payload).then(() => {
                    cy.addOffer(payload).then((res) => {
                      validateResponse(res, tc.expectedStatus, tc.expectedBody);
                    });
                  });
                }
                else if (tc.raw || tc.payloadRaw) {
                  requestAndValidate(() =>
                    cy.request({
                      method: 'POST',
                      url: `${Cypress.config('baseUrl')}/offer`,
                      body: tc.payloadRaw || payload,
                      failOnStatusCode: false,
                      headers: { 'Content-Type': 'application/json' },
                    })
                  );
                }
                else if (Array.isArray(tc.payload)) {
                  // multiple carts
                  tc.payload.forEach((p) => {
                    const cartPayload = preparePayload(p);
                    cy.applyOffer(cartPayload.cart_value, cartPayload.user_id, cartPayload.restaurant_id)
                      .then((res) => {
                        if (tc.expectedBody) {
                          expect(res.body.cart_value).to.eq(tc.expectedBody.cart_value);
                        }
                      });
                  });
                }
                else {
                  cy.applyOffer(payload.cart_value, payload.user_id, payload.restaurant_id)
                    .then((res) => {
                      if (tc.expectedBody) {
                        expect(res.body.cart_value).to.eq(tc.expectedBody.cart_value);
                      }
                    });
                }
              }

              // 2️⃣ Query param cases (GET)
              else if (tc.query) {
                requestAndValidate(() =>
                  cy.request({
                    method: 'GET',
                    url: `${Cypress.config('baseUrl')}/${category === 'userSegment' ? 'user_segment' : ''}`,
                    qs: tc.query,
                    failOnStatusCode: false,
                    headers: tc.headers || { accept: 'application/json' },
                  })
                );
              }

              // 3️⃣ Custom request cases
              else if (tc.requestBody || tc.requestQuery) {
                const method = tc.method || 'POST';
                requestAndValidate(() =>
                  cy.request({
                    method,
                    url: tc.url || `${Cypress.config('baseUrl')}/offer`,
                    body: tc.requestBody,
                    qs: tc.requestQuery,
                    headers: tc.headers,
                    failOnStatusCode: false,
                  })
                );
              }

            }); // end preSetup.then()

          });
        });
      });
    });
  });
});
