// // Since newly added offers get added in the allOffers list, using unique restaurant_id for each test
// import { getUniqueRestaurantId } from '../support/utils';


// describe('Add Offer API', () => {

//   // ------------------ Positive / Happy Path ------------------ //

//   it('TC01: Valid request', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] })
//       .then(res => {
//         expect(res.status).to.eq(200);
//         expect(res.body.response_msg).to.eq('success');
//       });
//   });

//   it('TC02: Multiple segments', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 10, customer_segment: ["p1", "p2"] })
//       .then(res => expect(res.status).to.eq(200));
//   });

//   // ------------------ Negative / Invalid input ------------------ //

//   it('TC03 - Invalid offer type', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "INVALID", offer_value: 10, customer_segment: ["p1"] })
//       .then(res => {
//         expect(res.status).to.eq(400);
//       });
//   });

//   it('TC04: Missing payload', () => {
//     cy.addOffer({}).then(res => {
//       expect(res.status).to.eq(400);
//       expect(res.body.message).to.eq('Payload missing');
//     });
//   });

//   it('TC05: Missing restaurant_id', () => {
//     cy.addOffer({ offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC06: Missing offer_type', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_value: 10, customer_segment: ["p1"] })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC07: Missing offer_value', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", customer_segment: ["p1"] })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC08: Missing customer_segment', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 10 })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC09: Invalid restaurant_id (non-numeric)', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC10: Invalid offer_type', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "INVALID", offer_value: 10, customer_segment: ["p1"] })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC11: Invalid customer_segment', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 10, customer_segment: ["px"] })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC12: Invalid JSON format', () => {
//     cy.request({
//       method: 'POST',
//       url: `${Cypress.config('baseUrl')}/offer`,
//       body: '{ "restaurant_id": 1, "offer_type": "FLATX"',
//       failOnStatusCode: false,
//       headers: { 'Content-Type': 'application/json' }
//     }).then(res => expect(res.status).to.eq(400));
//   });

//   // ------------------ Boundary / Edge Cases ------------------ //

//   it('TC13 - Offer value 0', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 0, customer_segment: ["p2"] })
//       .then(res => {
//         expect(res.status).to.eq(400);
//       });
//   });

//   it('TC14 - Negative offer value', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATPERCENT", offer_value: -5, customer_segment: ["p3"] })
//       .then(res => {
//         expect(res.status).to.eq(400);
//       });
//   });

//   it('TC15 - Duplicate offer', () => {
//     const restaurantId = getUniqueRestaurantId();
//     cy.addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 30, customer_segment: ["p1"] });
//     cy.addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 30, customer_segment: ["p1"] })
//       .then(res => {
//         expect(res.status).to.eq(409);
//       });
//   });

//   it('TC16: Invalid offer_value (negative)', () => {
//     cy.addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: -10, customer_segment: ["p1"] })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC17: Duplicate offer addition', () => {
//     const restaurantId = getUniqueRestaurantId();

//     // Add the offer first time
//     cy.addOffer({ restaurant_Id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] })
//       .then(res => expect(res.status).to.eq(200));

//     // Add the same offer again to test duplicate scenario
//     cy.addOffer({
//       restaurant_Id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"]
//     }).then(res => expect([200, 409]).to.include(res.status)); // Depending on backend, either 409 or custom error message
//   });

//   it('OV01: Very large offer_value', () => {
//     cy.addOffer({
//       restaurant_id: getUniqueRestaurantId(),
//       offer_type: "FLATX",
//       offer_value: 9999999999,
//       customer_segment: ["p1"]
//     }, { failOnStatusCode: false })
//       .then(res => {
//         expect([200, 400, 422]).to.include(res.status);
//       });
//   });

//   it('OV02: Decimal offer_value', () => {
//     cy.addOffer({
//       restaurant_Id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 10.5, customer_segment: ["p1"]
//     }, { failOnStatusCode: false })
//       .then(res => {
//         expect([200, 400]).to.include(res.status);
//       });
//   });

//   it('OV03: Negative offer_value', () => {
//     cy.addOffer({
//       restaurant_Id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: -5, customer_segment: ["p1"]
//     }, { failOnStatusCode: false })
//       .then(res => {
//         expect(res.status).to.eq(400);
//       });
//   });

// });


// describe('Apply Offer API', () => {

//   // ------------------ Positive / Happy Path ------------------ //

//   it('TC01 - FLATX ₹10 off for p1', () => {
//     cy.addOffer({ restaurant_id: 101, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
//     cy.applyOffer(200, 1, 101).then(res => {
//       expect(res.body.cart_value).to.eq(190);
//     });
//   });

//   it('TC02 - FLATPERCENT 10% off for p2', () => {
//     cy.addOffer({ restaurant_id: 102, offer_type: "FLATPERCENT", offer_value: 10, customer_segment: ["p2"] });
//     cy.applyOffer(200, 2, 102).then(res => {
//       expect(res.body.cart_value).to.eq(180);
//     });
//   });

//   it('TC04 - Multiple offers, correct applied', () => {
//     cy.addOffer({ restaurant_id: 104, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
//     cy.addOffer({ restaurant_id: 104, offer_type: "FLATPERCENT", offer_value: 20, customer_segment: ["p2"] });
//     cy.applyOffer(300, 2, 104).then(res => {
//       expect(res.body.cart_value).to.eq(240);
//     });
//   });

//   it('TC05 - Offer for multiple segments', () => {
//     cy.addOffer({ restaurant_id: 105, offer_type: "FLATX", offer_value: 20, customer_segment: ["p1", "p2"] });
//     cy.applyOffer(250, 3, 105).then(res => {
//       expect(res.body.cart_value).to.eq(230);
//     });
//   });

//   it('TC12 - Different restaurants', () => {
//     cy.addOffer({ restaurant_id: 112, offer_type: "FLATX", offer_value: 20, customer_segment: ["p1"] });
//     cy.addOffer({ restaurant_id: 113, offer_type: "FLATPERCENT", offer_value: 10, customer_segment: ["p1"] });
//     cy.applyOffer(500, 1, 113).then(res => {
//       expect(res.body.cart_value).to.eq(450);
//     });
//   });

//   it('TC14 - High cart value', () => {
//     cy.addOffer({ restaurant_id: 115, offer_type: "FLATPERCENT", offer_value: 50, customer_segment: ["p1"] });
//     cy.applyOffer(100000, 1, 115).then(res => {
//       expect(res.body.cart_value).to.eq(50000);
//     });
//   });

//   it('TC17 - Multiple offers same segment, first applied', () => {
//     cy.addOffer({ restaurant_id: 117, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
//     cy.addOffer({ restaurant_id: 117, offer_type: "FLATX", offer_value: 20, customer_segment: ["p1"] });
//     cy.applyOffer(200, 1, 117).then(res => {
//       // Only first offer applied due to findFirst()
//       expect(res.body.cart_value).to.eq(190);
//     });
//   });

//   it('TC40: FLAT X amount', () => {
//     const restaurantId = getUniqueRestaurantId();

//     // Add offer first
//     cy.addOffer({
//       restaurant_id: restaurantId,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"]
//     });

//     // Apply offer to the same restaurant
//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_id: restaurantId })
//       .then(res => {
//         expect(res.status).to.eq(200);
//         expect(res.body.cart_value).to.eq(190); // FLAT 10 applied
//       });
//   });

//   it('TC41: FLAT X% off', () => {
//     const restaurantId = getUniqueRestaurantId();

//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: "PERCENTX",
//       offer_value: 10,
//       customer_segment: ["p2"]
//     });

//     cy.applyOffer({ cart_value: 200, user_id: 2, restaurant_Id: restaurantId })
//       .then(res => {
//         expect(res.status).to.eq(200);
//         expect(res.body.cart_value).to.eq(180);
//       });
//   });

//   it('TC42: Multiple offers applicable', () => {
//     const restaurantId = getUniqueRestaurantId();

//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"]
//     });

//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: "FLATPERCENT",
//       offer_value: 5,
//       customer_segment: ["p1"]
//     });

//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_Id: restaurantId })
//       .then(res => {
//         expect(res.status).to.eq(200);
//         // Assuming backend applies highest discount first
//         expect(res.body.cart_value).to.be.lessThan(200);
//       });
//   });

//   it('TC43: Multiple offers applicable', () => {
//     const restaurantId = getUniqueRestaurantId();

//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: "FLATPERCENT",
//       offer_value: 50,
//       customer_segment: ["p1"]
//     });

//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: "FLATX",
//       offer_value: 50,
//       customer_segment: ["p1"]
//     });

//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_Id: restaurantId })
//       .then(res => {
//         expect(res.status).to.eq(200);
//         expect(res.body.cart_value).to.eq(100);
//       });
//   });

//   it('TC48: Cross-browser test', () => {
//     const restaurantId = getUniqueRestaurantId();
//     cy.addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_id: restaurantId })
//       .then(res => expect(res.body.cart_value).to.eq(190));
//   });

//   it('TC56: Multiple restaurants, user has multiple offers', () => {
//     const restaurantId1 = getUniqueRestaurantId();
//     const restaurantId2 = getUniqueRestaurantId();

//     cy.addOffer({
//       restaurant_Id: restaurantId1,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"]
//     });

//     cy.addOffer({
//       restaurant_Id: restaurantId2,
//       offer_type: "FLATX",
//       offer_value: 5,
//       customer_segment: ["p1"]
//     });

//     // Apply offers
//     cy.applyOffer({ cart_value: 500, user_id: 1, restaurant_Id: restaurantId1 })
//       .then(res => expect(res.status).to.eq(200));

//     cy.applyOffer({ cart_value: 300, user_id: 1, restaurant_Id: restaurantId2 })
//       .then(res => expect(res.status).to.eq(200));
//   });

//   // ------------------ Negative / Invalid input ------------------ //

//   it('TC03 - No offer for p3', () => {
//     cy.applyOffer(200, 3, 103).then(res => {
//       expect(res.body.cart_value).to.eq(200);
//     });
//   });

//   it('TC11 - Offer not for this segment', () => {
//     cy.addOffer({ restaurant_id: 111, offer_type: "FLATX", offer_value: 50, customer_segment: ["p1"] });
//     cy.applyOffer(200, 2, 111).then(res => {
//       expect(res.body.cart_value).to.eq(200);
//     });
//   });

//   it('TC15 - Missing restaurant_id', () => {
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       body: { cart_value: 200, user_id: 1 },
//       failOnStatusCode: false
//     }).then(res => {
//       expect(res.status).to.eq(400);
//     });
//   });

//   it('TC16 - Invalid user_id', () => {
//     cy.applyOffer(200, 999, 116).then(res => {
//       expect(res.status).to.eq(404);
//     });
//   });

//   it('TC31: Missing payload', () => {
//     cy.applyOffer({}).then(res => expect(res.status).to.eq(400));
//   });

//   it('TC32: Missing cart_value', () => {
//     cy.applyOffer({ user_id: 1, restaurant_id: getUniqueRestaurantId() })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC33: Missing user_id', () => {
//     cy.applyOffer({ cart_value: 200, restaurant_id: getUniqueRestaurantId() })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC34: Missing restaurant_id', () => {
//     cy.applyOffer({ cart_value: 200, user_id: 1 })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC36: Invalid user_id', () => {
//     cy.applyOffer({ cart_value: 200, user_id: "abc", restaurant_id: getUniqueRestaurantId() })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC37: Invalid restaurant_id', () => {
//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_id: "abc" })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC38: User segment not found', () => {
//     // cy.intercept('GET', `${baseUrl}/user_segment?user_id=999`, { statusCode: 404 });
//     cy.applyOffer({ cart_value: 200, user_id: 999, restaurant_id: getUniqueRestaurantId() })
//       .then(res => expect(res.status).to.eq(404));
//   });

//   it('TC39: Offer not applicable for segment', () => {
//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_id: getUniqueRestaurantId() })
//       .then(res => expect(res.body.cart_value).to.eq(200));
//   });


//   it('TC51: Invalid JSON format', () => {
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       body: '{ "cart_value": 200, "user_id": 1, "restaurant_id": 1',
//       failOnStatusCode: false,
//       headers: { 'Content-Type': 'application/json' }
//     }).then(res => expect(res.status).to.eq(400));
//   });

//   it('TC52: SQL / XSS injection attempt', () => {
//     cy.applyOffer({ cart_value: 200, user_id: "1 OR 1=1", restaurant_id: getUniqueRestaurantId() })
//       .then(res => expect(res.status).to.be.oneOf([400, 422]));
//   });

//   it('TC53: Non-numeric cart_value string', () => {
//     cy.applyOffer({ cart_value: "two hundred", user_id: 1, restaurant_id: getUniqueRestaurantId() })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC54: API headers missing / invalid auth', () => {
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       failOnStatusCode: false,
//       // No auth header sent
//       body: { cart_value: 200, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
//     }).then(res => {
//       // Expect 401 Unauthorized or 403 Forbidden
//       expect([401, 403]).to.include(res.status);
//     });
//   });

//   it('TC57: Offer expired / future date', () => {
//     const restaurantId = getUniqueRestaurantId();

//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"],
//       expiry: "2023-01-01" // expired
//     });

//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_Id: restaurantId })
//       .then(res => {
//         expect(res.status).to.eq(200);
//         expect(res.body.cart_value).to.eq(200); // discount not applied
//       });
//   });


//   it('TC58: Partial payload via query params', () => {
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer?cart_value=200&user_id=1`,
//       failOnStatusCode: false
//     }).then(res => expect(res.status).to.eq(400));
//   });

//   // ------------------ Boundary / Edge Cases ------------------ //

//   it('TC06 - Cart value 0', () => {
//     cy.addOffer({ restaurant_id: 106, offer_type: "FLATX", offer_value: 50, customer_segment: ["p1"] });
//     cy.applyOffer(0, 1, 106).then(res => {
//       expect(res.body.cart_value).to.eq(0);
//     });
//   });

//   it('TC07 - Discount greater than cart', () => {
//     cy.addOffer({ restaurant_id: 107, offer_type: "FLATX", offer_value: 500, customer_segment: ["p1"] });
//     cy.applyOffer(200, 1, 107).then(res => {
//       // Assuming backend prevents negative cart values
//       expect(res.body.cart_value).to.eq(0);
//     });
//   });

//   it('TC35: Invalid cart_value (negative)', () => {
//     cy.applyOffer({ cart_value: -100, user_id: 1, restaurant_id: getUniqueRestaurantId() })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC44: Cart_value = 0', () => {
//     cy.applyOffer({ cart_value: 0, user_id: 1, restaurant_id: getUniqueRestaurantId() })
//       .then(res => expect(res.status).to.eq(400));
//   });

//   it('TC45: Cart_value very large', () => {
//     const restaurantId = getUniqueRestaurantId();

//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"]
//     });

//     cy.applyOffer({ cart_value: 1000000000, user_id: 1, restaurant_Id: restaurantId })
//       .then(res => {
//         expect(res.status).to.eq(200);
//         expect(res.body.cart_value).to.be.lessThan(1000000000);
//       });
//   });

//   it('TC49: Out of memory / heavy cart load', () => {
//     const restaurantId = getUniqueRestaurantId();

//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"]
//     });

//     cy.applyOffer({ cart_value: 100000000, user_id: 1, restaurant_Id: restaurantId })
//       .then(res => {
//         expect(res.status).to.eq(200);
//         expect(res.body.cart_value).to.be.lessThan(100000000);
//       });
//   });

//   it('TC55: Offer value zero', () => {
//     const restaurantId = getUniqueRestaurantId();
//     cy.addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 0, customer_segment: ["p1"] });
//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_id: restaurantId })
//       .then(res => expect(res.body.cart_value).to.eq(200));
//   });


//   it('AP06: Apply Offer with decimal cart_value', () => {
//     const restaurant_Id = getUniqueRestaurantId();
//     cy.addOffer({
//       restaurant_id: restaurant_Id,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"]
//     });

//     cy.applyOffer({ cart_value: 200.75, user_id: 1, restaurant_Id }).then(res => {
//       expect(res.status).to.eq(400);

//       // Directly check inside res.body
//       expect(res.body).to.have.property('error').and.eq('Bad Request');
//       // expect(res.body).to.have.property('message').and.match(/Cannot deserialize|int/i);
//     });
//   });

//   it('AP06a: Apply Offer with cart_value as string', () => {
//     const restaurant_Id = getUniqueRestaurantId();
//     cy.addOffer({
//       restaurant_id: restaurant_Id,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"]
//     });

//     cy.applyOffer({ cart_value: "200", user_id: 1, restaurant_Id }).then(res => {
//       expect(res.status).to.eq(400);
//       expect(res.body).to.have.property('error').and.match(/Bad Request/i);
//       expect(res.body).to.have.property('message').and.match(/int/i);
//     });
//   });

//   it('AP06b: Apply Offer with cart_value as object', () => {
//     const restaurant_Id = getUniqueRestaurantId();
//     cy.addOffer({
//       restaurant_id: restaurant_Id,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"]
//     });

//     cy.applyOffer({ cart_value: { value: 200 }, user_id: 1, restaurant_Id }).then(res => {
//       expect(res.status).to.eq(400);
//       expect(res.body).to.have.property('error').and.match(/Bad Request/i);
//       expect(res.body).to.have.property('message').and.match(/int/i);
//     });
//   });

//   it('AP07: Apply Offer with very large cart_value', () => {
//     const restaurant_Id = getUniqueRestaurantId();

//     // Add a sample offer
//     cy.addOffer({
//       restaurant_id: restaurant_Id,
//       offer_type: "FLATX",
//       offer_value: 10,
//       customer_segment: ["p1"]
//     });

//     // Apply offer with a very large cart value
//     cy.applyOffer({ cart_value: 999999999999, user_id: 1, restaurant_Id }).then(res => {
//       // Expect API to reject excessively large cart values
//       expect(res.status).to.eq(400);

//       // Ensure response body exists
//       expect(res.body).to.be.an('object');

//       // Check for appropriate error message
//       expect(res.body.error).to.match(/Bad Request|Invalid cart_value|Exceeds maximum/i);
//       expect(res.body.message).to.match(/cart_value/i);
//     });
//   });

//   it('AP15: Apply Offer with 100% discount', () => {
//     const restaurant_Id = getUniqueRestaurantId();

//     // Add a 100% discount offer
//     cy.addOffer({
//       restaurant_id: restaurant_Id,
//       offer_type: "FLATPERCENT",
//       offer_value: 100,
//       customer_segment: ["p1"]
//     });

//     // Apply the offer on a sample cart
//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_Id }).then(res => {
//       // Expect API to reject 100% discount
//       expect(res.status).to.eq(400);

//       // Ensure response body exists
//       expect(res.body).to.be.an('object');

//       // Check for proper error message
//       expect(res.body.error).to.match(/Bad Request|Invalid offer|Discount not allowed/i);
//       expect(res.body.message).to.match(/100%|full discount|cart_value/i);
//     });
//   });

//   it('AP16: Apply Offer where discount > cart_value', () => {
//     const restaurant_Id = getUniqueRestaurantId();

//     // Add a flat discount larger than cart value
//     cy.addOffer({
//       restaurant_id: restaurant_Id,
//       offer_type: "FLATX",
//       offer_value: 200, // Discount > cart_value
//       customer_segment: ["p1"]
//     });

//     // Apply the offer with valid integer cart_value
//     cy.applyOffer({ cart_value: 100, user_id: 1, restaurant_Id }).then(res => {
//       // Backend expects integer; should succeed parsing but fail business logic
//       expect(res.status).to.eq(400); // API rejects because discount > cart
//       expect(res.body).to.be.an('object');
//       expect(res.body.error).to.match(/Bad Request|Invalid discount/i);
//     });
//   });

//   it('CV01: Very large cart_value (long integer)', () => {
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       failOnStatusCode: false,
//       body: { cart_value: 999999999999, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
//     }).then(res => {
//       expect([200, 400, 422]).to.include(res.status);
//       if (res.status === 200) {
//         expect(res.body).to.have.property('cart_value');
//         expect(res.body.cart_value).to.be.a('number');
//       }
//     });
//   });

//   it('CV02: Decimal cart_value', () => {
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       failOnStatusCode: false,
//       body: { cart_value: 199.99, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
//     }).then(res => {
//       expect([200, 400]).to.include(res.status);
//     });
//   });

//   it('CV03: Negative cart_value', () => {
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       failOnStatusCode: false,
//       body: { cart_value: -200, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
//     }).then(res => {
//       expect(res.status).to.eq(400);
//     });
//   });

//   it('CV04: Alphanumeric cart_value', () => {
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       failOnStatusCode: false,
//       body: { cart_value: "200abc", user_id: 1, restaurant_Id: getUniqueRestaurantId() }
//     }).then(res => {
//       expect(res.status).to.eq(400);
//     });
//   });

//   it('CV05: Extremely long numeric string cart_value', () => {
//     const longValue = '1'.repeat(100); // 100-digit number
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       failOnStatusCode: false,
//       body: { cart_value: longValue, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
//     }).then(res => {
//       expect([400, 422]).to.include(res.status);
//     });
//   });

//   // === RESPONSE VALIDATION TEST CASES ===
//   it('RV01: Response cart_value type validation', () => {
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       failOnStatusCode: false,
//       body: { cart_value: 200, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
//     }).then(res => {
//       if (res.status === 200) {
//         expect(res.body).to.have.property('cart_value');
//         expect(res.body.cart_value).to.be.a('number');
//       }
//     });
//   });

//   it('RV02: Response cart_value should not be negative after discount', () => {
//     // Add offer with higher discount than cart_value
//     const restaurant_Id = getUniqueRestaurantId();
//     cy.request('POST', `${baseUrl}/offer`, {
//       restaurant_Id,
//       offer_type: "FLATX",
//       offer_value: 500,
//       customer_segment: ["p1"]
//     });

//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       failOnStatusCode: false,
//       body: { cart_value: 100, user_id: 1, restaurant_Id }
//     }).then(res => {
//       if (res.status === 200) {
//         expect(res.body).to.have.property('cart_value');
//         expect(res.body.cart_value).to.be.at.least(0); // should not go negative
//       }
//     });
//   });

//   // === Non-functional Cases ===
//   it('TC46: Network disconnection / timeout', () => {
//     const restaurantId = getUniqueRestaurantId();

//     // Force network error
//     cy.intercept('POST', `${baseUrl}/cart/apply_offer`, {
//       forceNetworkError: true
//     }).as('cy.applyOfferNetworkError');

//     // Trigger the request
//     cy.request({
//       method: 'POST',
//       url: `${baseUrl}/cart/apply_offer`,
//       body: { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
//       failOnStatusCode: false // don't fail test immediately
//     }).then((res) => {
//       // Assert network failure occurred
//       expect(res.status).to.eq(0); // 0 = network error
//     });

//     // Optional: wait and check intercept
//     cy.wait('@cy.applyOfferNetworkError').then((interception) => {
//       console.log("interception", forceNetworkError, interception);
//       expect(interception.error).to.exist;
//       console.log('Network error successfully simulated:', interception.error);
//     });
//   });

//   it('TC47: Slow response / high latency', () => {
//     const restaurantId = getUniqueRestaurantId();
//     cy.addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
//     cy.intercept('POST', `${baseUrl}/cart/apply_offer`, (req) => {
//       req.reply((res) => { res.delay(2000); res.send({ cart_value: 190 }); });
//     });
//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_id: restaurantId })
//       .then(res => expect(res.status).to.eq(200));
//   });

//   it('TC50: Concurrent requests', () => {
//     const restaurantId = getUniqueRestaurantId();
//     cy.addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
//     const requests = [];
//     for (let i = 0; i < 10; i++) {
//       requests.push(cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_id: restaurantId }));
//     }
//     cy.wrap(Promise.all(requests)).then(results => {
//       results.forEach(res => expect(res.status).to.eq(200));
//     });
//   });

// });


// describe('User Segment API Test Cases', () => {

//   // ------------------ Positive / Happy Path ------------------ //

//   it('US01: Fetch user segment with valid user_id', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=1`,
//       headers: { accept: 'application/json' }
//     }).then(res => {
//       expect(res.status).to.eq(200);

//       // Parse manually if needed
//       const body = typeof res.body === 'string' ? JSON.parse(res.body) : res.body;

//       expect(body).to.be.an('object');
//       expect(body).to.have.property('segment');
//       expect(['p1', 'p2', 'p3']).to.include(body.segment);
//     });
//   });

//   // ------------------ Negative / Invalid input ------------------ //

//   it('US02: Fetch user segment without user_id param', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment`,
//       headers: { accept: 'application/json' },
//       failOnStatusCode: false
//     }).then(res => {
//       expect([400, 404, 422]).to.include(res.status); // depends on backend validation
//     });
//   });

//   it('US03: Fetch user segment with invalid user_id (string)', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=abc`,
//       headers: { accept: 'application/json' },
//       failOnStatusCode: false
//     }).then(res => {
//       expect([400, 404, 422]).to.include(res.status);
//     });
//   });

//   it('US04: Fetch user segment with non-existent user_id', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=999999`,
//       headers: { accept: 'application/json' },
//       failOnStatusCode: false
//     }).then(res => {
//       expect([404, 200]).to.include(res.status); // either not found OR return default segment
//     });
//   });

//   it('US06: Fetch user segment with invalid Accept header', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=1`,
//       headers: { accept: "text/html" },
//       failOnStatusCode: false
//     }).then(res => {
//       // Accept both 400 or 406 as valid rejection
//       expect([400, 406]).to.include(res.status);
//       expect(res.body.message || res.body.error)
//         .to.match(/Not Acceptable|invalid accept header|Bad Request/i);
//     });
//   });

//   it('US07: Fetch user segment without auth when required', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=1`,
//       headers: { accept: 'application/json' },
//       failOnStatusCode: false
//     }).then(res => {
//       expect([401, 403, 200]).to.include(res.status); // depends on backend config
//     });
//   });

//   it('US11: Negative user_id', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=-10`,
//       failOnStatusCode: false
//     }).then(res => {
//       expect([400, 404]).to.include(res.status);
//     });
//   });

//   it('US12: Alphanumeric user_id', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=123abc`,
//       failOnStatusCode: false
//     }).then(res => {
//       expect(res.status).to.eq(400);
//     });
//   });

//   // ------------------ Boundary / Edge Cases ------------------ //

//   it('US05: Fetch user segment without Accept header', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=1`,
//       failOnStatusCode: false
//     }).then(res => {
//       expect([200, 406]).to.include(res.status);
//     });
//   });

//   it('US08: User segment API should respond under 1s', () => {
//     const start = Date.now();
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=1`,
//       headers: { accept: 'application/json' }
//     }).then(() => {
//       const duration = Date.now() - start;
//       expect(duration).to.be.lessThan(1000);
//     });
//   });

//   it('US09: Very large user_id (long integer)', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=999999999999`,
//       failOnStatusCode: false
//     }).then(res => {
//       expect([400, 422]).to.include(res.status);
//     });
//   });

//   it('US10: Decimal user_id', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=123.45`,
//       failOnStatusCode: false
//     }).then(res => {
//       expect([400, 422]).to.include(res.status);
//     });
//   });

//   it('US13: Extremely long numeric string user_id', () => {
//     const longId = '1'.repeat(100); // 100-digit number
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=${longId}`,
//       failOnStatusCode: false
//     }).then(res => {
//       expect([400, 422]).to.include(res.status);
//     });
//   });

//   it('US14: Fetch user segment with decimal user_id (backend validation pending)', () => {
//     cy.request({
//       method: 'GET',
//       url: '/api/v1/user_segment',
//       qs: { user_id: 1.23 },
//       failOnStatusCode: false
//     }).then((res) => {
//       expect(res.status).to.eq(400); // expected when backend is fixed
//       expect(res.body.message).to.match(/user_id must be an integer/i);
//     });
//   });

//   it('US15: Fetch user segment with very large user_id', () => {
//     cy.request({
//       method: 'GET',
//       url: `${baseUrl}/user_segment?user_id=99999999999999999`,
//       failOnStatusCode: false
//     }).then(res => {
//       expect([400, 404]).to.include(res.status);
//     });
//   });

// });


// describe('Headers / Auth Test Cases', () => {

//   // ------------------ Positive / Happy Path ------------------ //

//   it('HA10: Add Offer - Valid token', () => {
//     const restaurantId = getRestaurantId();
//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: 'FLATX',
//       offer_value: 10,
//       customer_segment: ['p1']
//     }, { Authorization: 'Bearer valid_token' }).then(res => expect(res.status).to.eq(200));
//   });

//   it('HA05: Apply Offer - Valid token', () => {
//     const restaurantId = getRestaurantId();

//     // Add offer first
//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: 'FLATX',
//       offer_value: 10,
//       customer_segment: ['p1']
//     }, { Authorization: 'Bearer valid_token' }).then(res => expect(res.status).to.eq(200));

//     // Apply offer
//     cy.applyOffer(
//       { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
//       { Authorization: 'Bearer valid_token' }
//     ).then(res => {
//       expect(res.status).to.eq(200);
//       expect(res.body.cart_value).to.eq(190);
//     });
//   });

//   // ------------------ Negative / Invalid input ------------------ //

//   it('HA01: Apply Offer - Missing Authorization header', () => {
//     const restaurantId = getRestaurantId();
//     cy.applyOffer({ cart_value: 200, user_id: 1, restaurant_Id: restaurantId })
//       .then(res => expect(res.status).to.eq(401));
//   });

//   it('HA02: Apply Offer - Empty Authorization header', () => {
//     const restaurantId = getRestaurantId();
//     cy.applyOffer(
//       { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
//       { Authorization: '' }
//     ).then(res => expect(res.status).to.eq(401));
//   });

//   it('HA03: Apply Offer - Invalid token', () => {
//     const restaurantId = getRestaurantId();
//     cy.applyOffer(
//       { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
//       { Authorization: 'Bearer invalid_token' }
//     ).then(res => expect(res.status).to.eq(401));
//   });

//   it('HA04: Apply Offer - Expired token', () => {
//     const restaurantId = getRestaurantId();
//     cy.applyOffer(
//       { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
//       { Authorization: 'Bearer expired_token' }
//     ).then(res => expect(res.status).to.eq(401));
//   });

//   it('HA06: Apply Offer - Missing custom header', () => {
//     const restaurantId = getRestaurantId();
//     cy.applyOffer(
//       { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
//       { Authorization: 'Bearer valid_token' } // X-App-Id missing
//     ).then(res => expect([400, 401]).to.include(res.status));
//   });

//   it('HA07: Apply Offer - Invalid custom header', () => {
//     const restaurantId = getRestaurantId();
//     cy.applyOffer(
//       { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
//       { Authorization: 'Bearer valid_token', 'X-App-Id': 'invalid' }
//     ).then(res => expect([401, 403]).to.include(res.status));
//   });

//   it('HA08: Add Offer - Missing Authorization header', () => {
//     const restaurantId = getRestaurantId();
//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: 'FLATX',
//       offer_value: 10,
//       customer_segment: ['p1']
//     }).then(res => expect(res.status).to.eq(401));
//   });

//   it('HA09: Add Offer - Invalid token', () => {
//     const restaurantId = getRestaurantId();
//     cy.addOffer({
//       restaurant_Id: restaurantId,
//       offer_type: 'FLATX',
//       offer_value: 10,
//       customer_segment: ['p1']
//     }, { Authorization: 'Bearer invalid_token' }).then(res => expect(res.status).to.eq(401));
//   });

// });

// import testData from "../fixtures/test_data.json";
// import { preparePayload, validateResponse } from "../support/utils";

// describe('Add Offer API', () => {

//   Object.entries(testData.addOffer).forEach(([category, cases]) => {
//     describe(`${category.toUpperCase()} cases`, () => {

//       cases.forEach((tc) => {

//         it(`${tc.id}: ${tc.description}`, () => {

//           // prepare payload
//           const payload = preparePayload(tc.payload);

//           // Duplicate tests (send twice)
//           if (tc.duplicate) {
//             cy.addOffer(payload).then(() => {
//               cy.addOffer(payload).then((res) => {
//                 validateResponse(res, tc.expectedStatus, tc.expectedBody);
//               });
//             });
//           }

//           // Raw JSON tests (invalid format)
//           else if (tc.raw) {
//             cy.request({
//               method: 'POST',
//               url: `${Cypress.config('baseUrl')}/offer`,
//               body: payload,
//               failOnStatusCode: false,
//               headers: { 'Content-Type': 'application/json' },
//             }).then((res) => {
//               validateResponse(res, tc.expectedStatus, tc.expectedBody);
//             });
//           }

//           // Normal tests
//           else {
//             cy.addOffer(payload).then((res) => {
//               validateResponse(res, tc.expectedStatus, tc.expectedBody);
//             });
//           }

//         });

//       });

//     });
//   });

// });

// import testData from "../fixtures/test_data.json";
// import { preparePayload, validateResponse } from "../support/utils";

// Object.entries(testData).forEach(([category, categoryData]) => {
//   // Skip empty categories
//   if (!categoryData || Object.keys(categoryData).length === 0) return;

//   describe(`${category} API`, () => {
//     Object.entries(categoryData).forEach(([caseType, cases]) => {
//       if (!cases || cases.length === 0) return;

//       describe(`${caseType} cases`, () => {
//         cases.forEach((tc) => {
//           it(`${tc.id}: ${tc.description}`, () => {

//             // Cases with payload (POST)
//             if (tc.payload) {
//               const payload = preparePayload(tc.payload);

//               if (tc.duplicate) {
//                 cy.addOffer(payload).then(() => {
//                   cy.addOffer(payload).then((res) => {
//                     validateResponse(res, tc.expectedStatus, tc.expectedBody);
//                   });
//                 });
//               }
//               else if (tc.raw) {
//                 cy.request({
//                   method: 'POST',
//                   url: `${Cypress.config('baseUrl')}/offer`,
//                   body: payload,
//                   failOnStatusCode: false,
//                   headers: { 'Content-Type': 'application/json' },
//                 }).then((res) => {
//                   validateResponse(res, tc.expectedStatus, tc.expectedBody);
//                 });
//               }
//               else {
//                 cy.addOffer(payload).then((res) => {
//                   validateResponse(res, tc.expectedStatus, tc.expectedBody);
//                 });
//               }
//             }

//             // Cases with query params (GET, e.g., userSegment)
//             else if (tc.query) {
//               cy.request({
//                 method: 'GET',
//                 url: `${Cypress.config('baseUrl')}/${category === 'userSegment' ? 'user_segment' : ''}`,
//                 qs: tc.query,
//                 failOnStatusCode: false,
//                 headers: tc.headers || { accept: 'application/json' },
//               }).then((res) => {
//                 validateResponse(res, tc.expectedStatus, tc.expectedBody);
//               });
//             }

//             // Custom requests (headers/auth)
//             else if (tc.requestBody || tc.requestQuery) {
//               const method = tc.method || 'POST';
//               cy.request({
//                 method,
//                 url: tc.url || `${Cypress.config('baseUrl')}/offer`,
//                 body: tc.requestBody,
//                 qs: tc.requestQuery,
//                 headers: tc.headers,
//                 failOnStatusCode: false,
//               }).then((res) => {
//                 validateResponse(res, tc.expectedStatus, tc.expectedBody);
//               });
//             }

//           });
//         });
//       });

//     });
//   });

// });