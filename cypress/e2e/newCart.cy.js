

import testData from "../fixtures/test_data.json";
import { preparePayload, validateResponse } from "../support/utils";

Object.entries(testData).forEach(([category, categoryData]) => {
    if (!categoryData || Object.keys(categoryData).length === 0) return;

    describe(`${category} API`, () => {
        beforeEach(() => {
            cy.log(`🎬 Starting test suite: ${category} API`);
        });

        Object.entries(categoryData).forEach(([caseType, cases]) => {
            if (!cases || cases.length === 0) return;

            describe(`${caseType} cases`, () => {
                beforeEach(() => {
                    cy.log(`📋 Starting ${caseType} test cases (${cases.length} tests)`);
                });
                cases.forEach((tc) => {
                    it(`${tc.id}: ${tc.description}`, () => {
                        cy.log(`🚀 Starting test case: ${tc.id} - ${tc.description}`);
                        cy.log(`📋 Test category: ${category}, Type: ${caseType}`);

                        // Utility: execute preSetup offers if defined
                        const executePreSetup = () => {
                            if (!tc.preSetup) {
                                cy.log(`ℹ️ No preSetup required for ${tc.id}`);
                                return Cypress.Promise.resolve();
                            }

                            cy.log(`🔧 Executing preSetup for ${tc.id}`);
                            const setups = Array.isArray(tc.preSetup) ? tc.preSetup : [tc.preSetup];
                            cy.log(`📦 Found ${setups.length} preSetup item(s)`);

                            return setups.reduce((prev, setup, index) => {
                                return prev.then(() => {
                                    if (setup.addOffer) {
                                        const offerPayload = preparePayload(setup.addOffer);
                                        cy.log(`➕ PreSetup ${index + 1}: Adding offer`, offerPayload);
                                        return cy.addOffer(offerPayload).then((res) => {
                                            cy.log(`✅ PreSetup ${index + 1} completed with status: ${res.status}`);
                                            return res;
                                        });
                                    }
                                    cy.log(`⚠️ PreSetup ${index + 1}: No addOffer found`);
                                    return Cypress.Promise.resolve();
                                });
                            }, Cypress.Promise.resolve());
                        };

                        // Utility: standard request + validation
                        const requestAndValidate = (requestFn) => {
                            cy.log(`🔄 Executing request for ${tc.id}`);
                            requestFn().then((res) => {
                                cy.log(`📊 Response received for ${tc.id}:`, {
                                    status: res.status,
                                    body: res.body,
                                    duration: res.duration
                                });
                                cy.log(`🎯 Expected status: ${tc.expectedStatus}, Actual: ${res.status}`);
                                validateResponse(res, tc.expectedStatus, tc.expectedBody, tc.expectedBodyPattern, tc.responseTimeMs);
                                cy.log(`✅ Validation passed for ${tc.id}`);
                            }).catch((error) => {
                                cy.log(`❌ Request failed for ${tc.id}:`, error.message);
                                // Handle network errors or other failures
                                if (tc.expectedStatus && tc.expectedStatus.includes(0)) {
                                    // Expected network failure
                                    cy.log(`✅ Expected network failure for ${tc.id}`);
                                    expect(error).to.exist;
                                } else {
                                    cy.log(`💥 Unexpected error for ${tc.id}:`, error);
                                    throw error;
                                }
                            });
                        };

                        // Execute preSetup first
                        executePreSetup().then(() => {
                            cy.log(`🎬 PreSetup completed for ${tc.id}, starting main test logic`);

                            // 1️⃣ Payload cases (POST)
                            if (tc.payload) {
                                cy.log(`📤 Processing payload for ${tc.id}`);
                                const payload = preparePayload(tc.payload);
                                cy.log(`📦 Prepared payload:`, payload);

                                if (tc.duplicate) {
                                    cy.log(`🔄 Duplicate test case detected for ${tc.id}`);
                                    cy.addOffer(payload).then(() => {
                                        cy.log(`➕ First offer added for ${tc.id}, adding duplicate...`);
                                        cy.addOffer(payload).then((res) => {
                                            cy.log(`🔄 Duplicate offer response:`, res);
                                            validateResponse(res, tc.expectedStatus, tc.expectedBody, tc.expectedBodyPattern, tc.responseTimeMs);
                                        });
                                    });
                                }
                                else if (tc.raw || tc.payloadRaw) {
                                    cy.log(`🔧 Raw payload test case for ${tc.id}`);
                                    cy.log(`📝 Raw payload:`, tc.payloadRaw || payload);
                                    requestAndValidate(() =>
                                        cy.request({
                                            method: 'POST',
                                            url: `${Cypress.config('baseUrl')}/api/v1/offer`,
                                            body: tc.payloadRaw || payload,
                                            failOnStatusCode: false,
                                            headers: { 'Content-Type': 'application/json' },
                                        })
                                    );
                                }
                                else if (Array.isArray(tc.payload)) {
                                    cy.log(`📋 Multiple payloads test case for ${tc.id} (${tc.payload.length} items)`);
                                    // multiple carts
                                    tc.payload.forEach((p, index) => {
                                        cy.log(`🛒 Processing cart ${index + 1}/${tc.payload.length} for ${tc.id}`);
                                        const cartPayload = preparePayload(p);
                                        cy.log(`📦 Cart payload ${index + 1}:`, cartPayload);
                                        cy.applyOffer(cartPayload.cart_value, cartPayload.user_id, cartPayload.restaurant_id)
                                            .then((res) => {
                                                cy.log(`🛒 Cart ${index + 1} response:`, res);
                                                validateResponse(res, tc.expectedStatus, tc.expectedBody, tc.expectedBodyPattern, tc.responseTimeMs);
                                            });
                                    });
                                }
                                else {
                                    cy.log(`🔍 Determining request type for ${tc.id}`);
                                    // Determine if this is an addOffer or applyOffer based on payload structure
                                    if (payload.offer_type && payload.customer_segment) {
                                        // This is an addOffer request
                                        cy.log(`➕ Detected addOffer request for ${tc.id}`);
                                        cy.log(`📋 Headers:`, tc.headers);
                                        cy.addOffer(payload, tc.headers)
                                            .then((res) => {
                                                cy.log(`➕ AddOffer response for ${tc.id}:`, res);
                                                validateResponse(res, tc.expectedStatus, tc.expectedBody, tc.expectedBodyPattern, tc.responseTimeMs);
                                            });
                                    } else if (payload.cart_value !== undefined && payload.user_id !== undefined) {
                                        // This is an applyOffer request
                                        cy.log(`🛒 Detected applyOffer request for ${tc.id}`);
                                        cy.log(`📋 Headers:`, tc.headers);
                                        cy.applyOffer(payload.cart_value, payload.user_id, payload.restaurant_id, tc.headers)
                                            .then((res) => {
                                                cy.log(`🛒 ApplyOffer response for ${tc.id}:`, res);
                                                validateResponse(res, tc.expectedStatus, tc.expectedBody, tc.expectedBodyPattern, tc.responseTimeMs);
                                            });
                                    } else {
                                        // Fallback: try addOffer first, then applyOffer
                                        cy.log(`⚠️ Fallback: Using addOffer for ${tc.id} (unclear payload type)`);
                                        cy.addOffer(payload, tc.headers)
                                            .then((res) => {
                                                cy.log(`➕ Fallback addOffer response for ${tc.id}:`, res);
                                                validateResponse(res, tc.expectedStatus, tc.expectedBody, tc.expectedBodyPattern, tc.responseTimeMs);
                                            });
                                    }
                                }
                            }

                            // 2️⃣ Query param cases (GET)
                            else if (tc.query) {
                                const endpoint = category === 'userSegment' ? 'user_segment' : 'offer';
                                cy.log(`🔍 Query param test case for ${tc.id}`);
                                cy.log(`🌐 Endpoint: ${endpoint}`);
                                cy.log(`❓ Query params:`, tc.query);
                                cy.log(`📋 Headers:`, tc.headers || { accept: 'application/json' });
                                requestAndValidate(() =>
                                    cy.request({
                                        method: 'GET',
                                        url: `${Cypress.config('baseUrl')}/api/v1/${endpoint}`,
                                        qs: tc.query,
                                        failOnStatusCode: false,
                                        headers: tc.headers || { accept: 'application/json' },
                                    })
                                );
                            }

                            // 3️⃣ Custom request cases
                            else if (tc.requestBody || tc.requestQuery) {
                                const method = tc.method || 'POST';
                                cy.log(`🔧 Custom request test case for ${tc.id}`);
                                cy.log(`📝 Method: ${method}`);
                                cy.log(`🌐 URL: ${tc.url || `${Cypress.config('baseUrl')}/api/v1/offer`}`);
                                cy.log(`📦 Request body:`, tc.requestBody);
                                cy.log(`❓ Query params:`, tc.requestQuery);
                                cy.log(`📋 Headers:`, tc.headers || { 'Content-Type': 'application/json' });
                                requestAndValidate(() =>
                                    cy.request({
                                        method,
                                        url: tc.url || `${Cypress.config('baseUrl')}/api/v1/offer`,
                                        body: tc.requestBody,
                                        qs: tc.requestQuery,
                                        headers: tc.headers || { 'Content-Type': 'application/json' },
                                        failOnStatusCode: false,
                                    })
                                );
                            }

                            cy.log(`🏁 Test case ${tc.id} execution completed`);
                        }); // end preSetup.then()

                    });
                });
            });
        });
    });
});
