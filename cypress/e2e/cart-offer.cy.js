// Since newly added offers get added in the allOffers list, using unique restaurant_ids for each test
import { getUniqueRestaurantId } from '../support/utils';


describe('Add Offer API', () => {

  const baseUrl = "http://localhost:9001/api/v1";

  // Add Offer API
  function addOffer(offer) {
    return cy.request({
      method: 'POST',
      url: `${baseUrl}/offer`,
      body: offer,
      headers: { 'Content-Type': 'application/json' },
      failOnStatusCode: false
    });
  }


  // ------------------ Positive ------------------ //

  it('TC01: Valid request with value', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] })
      .then(res => {
        expect(res.status).to.eq(200);
        expect(res.body.response_msg).to.eq('success');
      });
  });

  it('TC02: Valid request with percent', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATPERCENT", offer_value: 10, customer_segment: ["p1"] })
      .then(res => {
        expect(res.status).to.eq(200);
        expect(res.body.response_msg).to.eq('success');
      });
  });

  it('TC03: Multiple segments', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1", "p2"] })
      .then(res => expect(res.status).to.eq(200));
  });

  // ------------------ Negative / Invalid input ------------------ //

  it('TC04 - Invalid offer type', () => {
    addOffer({ restaurant_id: 108, offer_type: "INVALID", offer_value: 10, customer_segment: ["p1"] })
      .then(res => {
        expect(res.status).to.eq(400);
      });
  });

  it('TC05: Missing payload', () => {
    addOffer({}).then(res => {
      expect(res.status).to.eq(400);
      expect(res.body.message).to.eq('Payload missing');
    });
  });

  it('TC06: Missing restaurant_id', () => {
    addOffer({ offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC07: Missing offer_type', () => {
    addOffer({ restaurant_id: getUniqueRestaurantId(), offer_value: 10, customer_segment: ["p1"] })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC08: Missing offer_value', () => {
    addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", customer_segment: ["p1"] })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC09: Missing customer_segment', () => {
    addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 10 })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC10: Invalid restaurant_id (non-numeric)', () => {
    addOffer({ restaurant_id: "abc", offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC11: Invalid offer_type', () => {
    addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "INVALID", offer_value: 10, customer_segment: ["p1"] })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC12: Invalid customer_segment', () => {
    addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 10, customer_segment: ["px"] })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC13: Invalid JSON format', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/offer`,
      body: '{ "restaurant_id": 1, "offer_type": "FLATX"',
      failOnStatusCode: false,
      headers: { 'Content-Type': 'application/json' }
    }).then(res => expect(res.status).to.eq(400));
  });

  // ------------------ Boundary / Edge Cases ------------------ //

  it('TC14 - Offer value 0', () => {
    addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 0, customer_segment: ["p2"] })
      .then(res => {
        expect(res.status).to.eq(400);
      });
  });

  it('TC15 - Negative offer value', () => {
    addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATPERCENT", offer_value: -5, customer_segment: ["p3"] })
      .then(res => {
        expect(res.status).to.eq(400);
      });
  });

  it('TC16: Invalid offer_value (negative)', () => {
    addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: -10, customer_segment: ["p1"] })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC17: Duplicate offer addition', () => {
    const restaurantId = getUniqueRestaurantId();

    addOffer({
      restaurant_Id: restaurantId,
      offer_type: "FLATX",
      offer_value: 10,
      customer_segment: ["p1"]
    }).then(res => {
      expect(res.status).to.eq(200);
    });

    addOffer({
      restaurant_Id: restaurantId,
      offer_type: "FLATX",
      offer_value: 10,
      customer_segment: ["p1"]
    }).then(res => {
      expect([200, 409]).to.include(res.status);
    });
  });

  it('TC18: Very large offer_value', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/offer`,
      failOnStatusCode: false,
      body: { restaurant_Id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 9999999999, customer_segment: ["p1"] }
    }).then(res => {
      expect([200, 400, 422]).to.include(res.status);
    });
  });

  it('TC19: Decimal offer_value', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/offer`,
      failOnStatusCode: false,
      body: { restaurant_Id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: 10.5, customer_segment: ["p1"] }
    }).then(res => {
      expect(res.status).to.eq(200);
    });
  });

  it('TC20: Negative offer_value', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/offer`,
      failOnStatusCode: false,
      body: { restaurant_Id: getUniqueRestaurantId(), offer_type: "FLATX", offer_value: -5, customer_segment: ["p1"] }
    }).then(res => {
      expect(res.status).to.eq(400);
    });
  });

});


describe('Apply Offer API', () => {
  const baseUrl = "http://localhost:9001/api/v1";

  // Add Offer API
  function addOffer(offer) {
    return cy.request({
      method: 'POST',
      url: `${baseUrl}/offer`,
      body: offer,
      headers: { 'Content-Type': 'application/json' },
      failOnStatusCode: false
    });
  }

  // Apply Offer API
  function applyOffer(cartValue, userId, restaurantId) {
    return cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      body: { cart_value: cartValue, user_id: userId, restaurant_id: restaurantId },
      failOnStatusCode: false
    });
  }


  // ------------------ Positive / Happy Path ------------------ //

  it('TC21 - FLATX ₹10 off for p1', () => {
    const restaurant_id = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurant_id, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
    applyOffer(200, 1, restaurant_id).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(190);
    });
  });

  it('TC22 - FLATPERCENT 10% off for p2', () => {
    const restaurant_id = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurant_id, offer_type: "FLATPERCENT", offer_value: 10, customer_segment: ["p2"] });
    applyOffer(200, 2, restaurant_id).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(180);
    });
  });

  it('TC23 - Multiple offers, correct applied', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATPERCENT", offer_value: 20, customer_segment: ["p2"] });
    applyOffer(300, 2, restaurantId).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(240);
    });
  });

  it('TC24 - Offer for multiple segments, offer applied to for another segment', () => {
    const restaurant_id = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurant_id, offer_type: "FLATX", offer_value: 20, customer_segment: ["p1", "p2"] });
    applyOffer(250, 3, restaurant_id).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(250);
    });
  });

  it('TC25 - Different restaurants', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 20, customer_segment: ["p1"] });
    addOffer({ restaurant_id: getUniqueRestaurantId(), offer_type: "FLATPERCENT", offer_value: 10, customer_segment: ["p1"] });
    applyOffer(500, 1, restaurantId).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(480);
    });
  });

  it('TC26 - High cart value', () => {
    const restaurant_id = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurant_id, offer_type: "FLATPERCENT", offer_value: 50, customer_segment: ["p1"] });
    applyOffer(100000, 1, restaurant_id).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(50000);
    });
  });

  it('TC27 - Multiple offers same segment, first applied', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 20, customer_segment: ["p1"] });
    applyOffer(200, 1, restaurantId).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(190);
    });
  });

  it('TC28: FLAT X amount', () => {
    const restaurantId = getUniqueRestaurantId();

    addOffer({
      restaurant_id: restaurantId,
      offer_type: "FLATX",
      offer_value: 10,
      customer_segment: ["p3"]
    });

    applyOffer({ cart_value: 200, user_id: 3, restaurant_id: restaurantId })
      .then(res => {
        expect(res.status).to.eq(200);
        expect(res.body.cart_value).to.eq(190);
      });
  });


  it('TC29: FLAT X% off', () => {
    const restaurantId = getUniqueRestaurantId();

    addOffer({
      restaurant_Id: restaurantId,
      offer_type: "FLATPERCENT",
      offer_value: 10,
      customer_segment: ["p3"]
    });

    applyOffer({ cart_value: 200, user_id: 3, restaurant_Id: restaurantId })
      .then(res => {
        expect(res.status).to.eq(200);
        expect(res.body.cart_value).to.eq(180);
      });
  });


  it('TC30: Multiple offers applicable', () => {
    const restaurantId = getUniqueRestaurantId();

    addOffer({
      restaurant_Id: restaurantId,
      offer_type: "FLATX",
      offer_value: 10,
      customer_segment: ["p1"]
    });

    addOffer({
      restaurant_Id: restaurantId,
      offer_type: "FLATPERCENT",
      offer_value: 5,
      customer_segment: ["p1"]
    });

    applyOffer({ cart_value: 200, user_id: 1, restaurant_Id: restaurantId })
      .then(res => {
        expect(res.status).to.eq(200);
        expect(res.body.cart_value).to.be.lessThan(200);
      });
  });

  it('TC31: Multiple offers applicable', () => {
    const restaurantId = getUniqueRestaurantId();

    addOffer({
      restaurant_Id: restaurantId,
      offer_type: "FLATPERCENT",
      offer_value: 50,
      customer_segment: ["p1"]
    });

    addOffer({
      restaurant_Id: restaurantId,
      offer_type: "FLATX",
      offer_value: 50,
      customer_segment: ["p1"]
    });

    applyOffer({ cart_value: 200, user_id: 1, restaurant_Id: restaurantId })
      .then(res => {
        expect(res.status).to.eq(200);
        expect(res.body.cart_value).to.eq(100);
      });
  });


  it('TC32: Multiple restaurants, user has multiple offers', () => {
    const restaurantId1 = getUniqueRestaurantId();
    const restaurantId2 = getUniqueRestaurantId();

    addOffer({
      restaurant_Id: restaurantId1,
      offer_type: "FLATX",
      offer_value: 10,
      customer_segment: ["p1"]
    });

    addOffer({
      restaurant_Id: restaurantId2,
      offer_type: "FLATX",
      offer_value: 5,
      customer_segment: ["p1"]
    });

    applyOffer({ cart_value: 500, user_id: 1, restaurant_Id: restaurantId1 })
      .then(res => expect(res.status).to.eq(200));

    applyOffer({ cart_value: 300, user_id: 1, restaurant_Id: restaurantId2 })
      .then(res => expect(res.status).to.eq(200));
  });

  // ------------------ Negative / Invalid input ------------------ //

  it('TC33 - No offer for p3', () => {
    applyOffer(200, 3, getUniqueRestaurantId()).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(200);
    });
  });

  it('TC34 - Offer not for this segment', () => {
    const restaurant_id = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurant_id, offer_type: "FLATX", offer_value: 50, customer_segment: ["p1"] });
    applyOffer(200, 2, restaurant_id).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(200);
    });
  });

  it('TC35 - Missing restaurant_id', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      body: { cart_value: 200, user_id: 1 },
      failOnStatusCode: false
    }).then(res => {
      expect(res.status).to.eq(400);
    });
  });

  it('TC36 - Invalid user_id', () => {
    applyOffer(200, 999, getUniqueRestaurantId()).then(res => {
      expect([404, 400]).to.include(res.status);
    });
  });

  it('TC37: Missing payload', () => {
    applyOffer({}).then(res => expect(res.status).to.eq(400));
  });

  it('TC38: Missing cart_value', () => {
    applyOffer({ user_id: 1, restaurant_id: getUniqueRestaurantId() })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC39: Missing user_id', () => {
    applyOffer({ cart_value: 200, restaurant_id: getUniqueRestaurantId() })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC40: Missing restaurant_id', () => {
    applyOffer({ cart_value: 200, user_id: 1 })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC41: Invalid user_id', () => {
    applyOffer({ cart_value: 200, user_id: "abc", restaurant_id: getUniqueRestaurantId() })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC42: Invalid restaurant_id', () => {
    applyOffer({ cart_value: 200, user_id: 1, restaurant_id: "abc" })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC43: User segment not found', () => {
    applyOffer({ cart_value: 200, user_id: 999, restaurant_id: getUniqueRestaurantId() })
      .then(res => expect([404, 400]).to.include(res.status));
  });

  it('TC44: Offer not applicable for segment', () => {
    applyOffer({ cart_value: 200, user_id: 1, restaurant_id: getUniqueRestaurantId() })
      .then(res => {
        expect(res.status).to.eq(200);
        expect(res.body.cart_value).to.eq(200)
      });
  });


  it('TC45: Invalid JSON format', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      body: '{ "cart_value": 200, "user_id": 1, "restaurant_id": 1',
      failOnStatusCode: false,
      headers: { 'Content-Type': 'application/json' }
    }).then(res => expect(res.status).to.eq(400));
  });

  it('TC46: SQL / XSS injection attempt', () => {
    applyOffer({ cart_value: 200, user_id: "1 OR 1=1", restaurant_id: getUniqueRestaurantId() })
      .then(res => expect(res.status).to.be.oneOf([400, 422]));
  });

  it('TC47: Non-numeric cart_value string', () => {
    applyOffer({ cart_value: "two hundred", user_id: 1, restaurant_id: getUniqueRestaurantId() })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC48: API headers missing / invalid auth', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      failOnStatusCode: false,
      body: { cart_value: 200, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
    }).then(res => {
      expect([401, 403]).to.include(res.status);
    });
  });


  it('TC49: Partial payload via query params', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer?cart_value=200&user_id=1`,
      failOnStatusCode: false
    }).then(res => expect(res.status).to.eq(400));
  });

  // ------------------ Boundary / Edge Cases ------------------ //

  it('TC50 - Cart value 0', () => {
    const restaurant_id = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurant_id, offer_type: "FLATX", offer_value: 50, customer_segment: ["p1"] });
    applyOffer(0, 1, restaurant_id).then(res => {
      expect(res.status).to.eq(400);
      expect(res.body.cart_value).to.eq(0);
    });
  });

  it('TC51 - Discount greater than cart', () => {
    const restaurant_id = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurant_id, offer_type: "FLATX", offer_value: 500, customer_segment: ["p1"] });
    applyOffer(200, 1, restaurant_id).then(res => {
      expect(res.status).to.eq(400);
    });
  });

  it('TC52: Invalid cart_value (negative)', () => {
    applyOffer({ cart_value: -100, user_id: 1, restaurant_id: getUniqueRestaurantId() })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC53: Cart_value = 0', () => {
    applyOffer({ cart_value: 0, user_id: 1, restaurant_id: getUniqueRestaurantId() })
      .then(res => expect(res.status).to.eq(400));
  });

  it('TC54: Cart_value very large, out of memory, heavy cart load', () => {
    const restaurantId = getUniqueRestaurantId();

    addOffer({
      restaurant_Id: restaurantId,
      offer_type: "FLATX",
      offer_value: 10,
      customer_segment: ["p1"]
    });

    applyOffer({ cart_value: 1000000000, user_id: 1, restaurant_Id: restaurantId })
      .then(res => {
        expect(res.status).to.eq(200);
        expect(res.body.cart_value).to.be.lessThan(1000000000);
      });
  });

  it('TC55: Offer value zero', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 0, customer_segment: ["p1"] });
    applyOffer({ cart_value: 200, user_id: 1, restaurant_id: restaurantId })
      .then(res => expect(res.status).to.eq(400));
  });


  it('TC56: Apply Offer with decimal cart_value', () => {
    const restaurant_Id = getUniqueRestaurantId();
    addOffer({
      restaurant_id: restaurant_Id,
      offer_type: "FLATX",
      offer_value: 10,
      customer_segment: ["p1"]
    });

    applyOffer({ cart_value: 200.75, user_id: 1, restaurant_Id }).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(190.75);
    });
  });

  it('TC57: Apply Offer with cart_value other than number (string, object)', () => {
    const restaurant_Id = getUniqueRestaurantId();
    addOffer({
      restaurant_id: restaurant_Id,
      offer_type: "FLATX",
      offer_value: 10,
      customer_segment: ["p1"]
    });

    applyOffer({ cart_value: "200", user_id: 1, restaurant_Id }).then(res => {
      expect(res.status).to.eq(400);
    });
  });

  it('TC58: Apply Offer with very large cart_value', () => {
    const restaurant_Id = getUniqueRestaurantId();

    addOffer({
      restaurant_id: restaurant_Id,
      offer_type: "FLATX",
      offer_value: 10,
      customer_segment: ["p1"]
    });

    applyOffer({ cart_value: 999999999999, user_id: 1, restaurant_Id }).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(999999999989);
    });
  });

  it('TC59: Apply Offer with 100% discount', () => {
    const restaurant_Id = getUniqueRestaurantId();

    addOffer({
      restaurant_id: restaurant_Id,
      offer_type: "FLATPERCENT",
      offer_value: 100,
      customer_segment: ["p1"]
    });

    applyOffer({ cart_value: 200, user_id: 1, restaurant_Id }).then(res => {
      expect(res.status).to.eq(200);

      expect(res.body).to.be.an('object');
    });
  });

  it('TC60: Apply Offer where discount > cart_value', () => {
    const restaurant_Id = getUniqueRestaurantId();

    addOffer({
      restaurant_id: restaurant_Id,
      offer_type: "FLATX",
      offer_value: 200,
      customer_segment: ["p1"]
    });

    applyOffer({ cart_value: 100, user_id: 1, restaurant_Id }).then(res => {
      expect(res.status).to.eq(400);
      expect(res.body).to.be.an('object');
      expect(res.body.error).to.match(/Bad Request|Invalid discount/i);
    });
  });

  it('TC61: Very large cart_value (long integer)', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      failOnStatusCode: false,
      body: { cart_value: 999999999999, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
    }).then(res => {
      expect(res.status).to.eq(200);
    });
  });

  it('TC62: Decimal cart_value', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      failOnStatusCode: false,
      body: { cart_value: 199.99, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
    }).then(res => {
      expect(res.status).to.eq(200);
    });
  });

  it('TC63: Negative cart_value', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      failOnStatusCode: false,
      body: { cart_value: -200, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
    }).then(res => {
      expect(res.status).to.eq(400);
    });
  });

  it('TC64: Alphanumeric cart_value', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      failOnStatusCode: false,
      body: { cart_value: "200abc", user_id: 1, restaurant_Id: getUniqueRestaurantId() }
    }).then(res => {
      expect(res.status).to.eq(400);
    });
  });

  it('TC65: Extremely long numeric string cart_value', () => {
    const longValue = '1'.repeat(100);
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      failOnStatusCode: false,
      body: { cart_value: longValue, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
    }).then(res => {
      expect([400, 422]).to.include(res.status);
    });
  });

  // === RESPONSE VALIDATION TEST CASES ===
  it('TC66: Response cart_value type validation', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      failOnStatusCode: false,
      body: { cart_value: 200, user_id: 1, restaurant_Id: getUniqueRestaurantId() }
    }).then(res => {
      if (res.status === 200) {
        expect(res.body).to.have.property('cart_value');
        expect(res.body.cart_value).to.be.a('number');
      }
    });
  });

  it('TC67: Response cart_value should not be negative after discount', () => {
    const restaurant_Id = getUniqueRestaurantId();
    cy.request('POST', `${baseUrl}/offer`, {
      restaurant_Id,
      offer_type: "FLATX",
      offer_value: 500,
      customer_segment: ["p1"]
    });

    cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      failOnStatusCode: false,
      body: { cart_value: 100, user_id: 1, restaurant_Id }
    }).then(res => {
      if (res.status === 200) {
        expect(res.body).to.have.property('cart_value');
        expect(res.body.cart_value).to.be.at.least(0);
      }
    });
  });



  it('TC68: Concurrent requests', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({ restaurant_id: restaurantId, offer_type: "FLATX", offer_value: 10, customer_segment: ["p1"] });
    const requests = [];
    for (let i = 0; i < 10; i++) {
      requests.push(applyOffer({ cart_value: 200, user_id: 1, restaurant_id: restaurantId }));
    }
    cy.wrap(Promise.all(requests)).then(results => {
      results.forEach(res => expect(res.status).to.eq(200));
    });
  });

});


describe('User Segment API Test Cases', () => {

  const baseUrl = "http://localhost:9001/api/v1";

  // ------------------ Positive / Happy Path ------------------ //

  it('US01: Fetch user segment with valid user_id', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=1`,
      headers: { accept: 'application/json' }
    }).then(res => {
      expect(res.status).to.eq(200);

      const body = typeof res.body === 'string' ? JSON.parse(res.body) : res.body;

      expect(body).to.be.an('object');
      expect(body).to.have.property('segment');
      expect(['p1', 'p2', 'p3']).to.include(body.segment);
    });
  });

  // ------------------ Negative / Invalid input ------------------ //

  it('US02: Fetch user segment without user_id param', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment`,
      headers: { accept: 'application/json' },
      failOnStatusCode: false
    }).then(res => {
      expect([400, 404, 422]).to.include(res.status);
    });
  });

  it('US03: Fetch user segment with invalid user_id (string)', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=abc`,
      headers: { accept: 'application/json' },
      failOnStatusCode: false
    }).then(res => {
      expect([400, 404, 422]).to.include(res.status);
    });
  });

  it('US04: Fetch user segment with non-existent user_id', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=999999`,
      headers: { accept: 'application/json' },
      failOnStatusCode: false
    }).then(res => {
      expect([404, 200]).to.include(res.status);
    });
  });

  it('US05: Fetch user segment with invalid Accept header', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=1`,
      headers: { accept: "text/html" },
      failOnStatusCode: false
    }).then(res => {
      expect([400, 406]).to.include(res.status);
      expect(res.body.message || res.body.error)
        .to.match(/Not Acceptable|invalid accept header|Bad Request/i);
    });
  });

  it('US06: Fetch user segment without auth when required', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=1`,
      headers: { accept: 'application/json' },
      failOnStatusCode: false
    }).then(res => {
      expect([401, 403, 200]).to.include(res.status);
    });
  });

  it('US07: Negative user_id', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=-10`,
      failOnStatusCode: false
    }).then(res => {
      expect([400, 404]).to.include(res.status);
    });
  });

  it('US08: Alphanumeric user_id', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=123abc`,
      failOnStatusCode: false
    }).then(res => {
      expect(res.status).to.eq(400);
    });
  });

  // ------------------ Boundary / Edge Cases ------------------ //

  it('US09: Fetch user segment without Accept header', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=1`,
      failOnStatusCode: false
    }).then(res => {
      expect([200, 406]).to.include(res.status);
    });
  });

  it('US10: User segment API should respond under 1s', () => {
    const start = Date.now();
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=1`,
      headers: { accept: 'application/json' }
    }).then(() => {
      const duration = Date.now() - start;
      expect(duration).to.be.lessThan(1000);
    });
  });

  it('US11: Very large user_id (long integer)', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=999999999999`,
      failOnStatusCode: false
    }).then(res => {
      expect([400, 422]).to.include(res.status);
    });
  });

  it('US12: Decimal user_id', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=123.45`,
      failOnStatusCode: false
    }).then(res => {
      expect([400, 422]).to.include(res.status);
    });
  });

  it('US13: Extremely long numeric string user_id', () => {
    const longId = '1'.repeat(100);
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=${longId}`,
      failOnStatusCode: false
    }).then(res => {
      expect([400, 422]).to.include(res.status);
    });
  });

  it('US14: Fetch user segment with decimal user_id (backend validation pending)', () => {
    cy.request({
      method: 'GET',
      url: '/api/v1/user_segment',
      qs: { user_id: 1.23 },
      failOnStatusCode: false
    }).then((res) => {
      expect(res.status).to.eq(400);
      expect(res.body.message).to.match(/user_id must be an integer/i);
    });
  });

  it('US15: Fetch user segment with very large user_id', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/user_segment?user_id=99999999999999999`,
      failOnStatusCode: false
    }).then(res => {
      expect([400, 404]).to.include(res.status);
    });
  });

});


describe('Headers / Auth Test Cases', () => {
  const baseUrl = "http://localhost:9001/api/v1";

  // Add Offer API
  function addOffer(offer) {
    return cy.request({
      method: 'POST',
      url: `${baseUrl}/offer`,
      body: offer,
      headers: { 'Content-Type': 'application/json' },
      failOnStatusCode: false
    });
  }

  //Apply Offer API
  function applyOffer(cartValue, userId, restaurantId) {
    return cy.request({
      method: 'POST',
      url: `${baseUrl}/cart/apply_offer`,
      body: { cart_value: cartValue, user_id: userId, restaurant_id: restaurantId },
      failOnStatusCode: false
    });
  }
  // ------------------ Positive / Happy Path ------------------ //

  it('HA01: Add Offer - Valid token', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({
      restaurant_Id: restaurantId,
      offer_type: 'FLATX',
      offer_value: 10,
      customer_segment: ['p1']
    }, { Authorization: 'Bearer valid_token' }).then(res => expect(res.status).to.eq(200));
  });

  it('HA02: Apply Offer - Valid token', () => {
    const restaurantId = getUniqueRestaurantId();

    addOffer({
      restaurant_Id: restaurantId,
      offer_type: 'FLATX',
      offer_value: 10,
      customer_segment: ['p1']
    }, { Authorization: 'Bearer valid_token' }).then(res => expect(res.status).to.eq(200));

    applyOffer(
      { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
      { Authorization: 'Bearer valid_token' }
    ).then(res => {
      expect(res.status).to.eq(200);
      expect(res.body.cart_value).to.eq(190);
    });
  });

  // ------------------ Negative / Invalid input ------------------ //

  it('HA03: Apply Offer - Missing Authorization header', () => {
    const restaurantId = getUniqueRestaurantId();
    applyOffer({ cart_value: 200, user_id: 1, restaurant_Id: restaurantId })
      .then(res => expect(res.status).to.eq(401));
  });

  it('HA04: Apply Offer - Empty Authorization header', () => {
    const restaurantId = getUniqueRestaurantId();
    applyOffer(
      { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
      { Authorization: '' }
    ).then(res => expect(res.status).to.eq(401));
  });

  it('HA05: Apply Offer - Invalid token', () => {
    const restaurantId = getUniqueRestaurantId();
    applyOffer(
      { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
      { Authorization: 'Bearer invalid_token' }
    ).then(res => expect(res.status).to.eq(401));
  });

  it('HA06: Apply Offer - Expired token', () => {
    const restaurantId = getUniqueRestaurantId();
    applyOffer(
      { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
      { Authorization: 'Bearer expired_token' }
    ).then(res => expect(res.status).to.eq(401));
  });

  it('HA07: Apply Offer - Missing custom header', () => {
    const restaurantId = getUniqueRestaurantId();
    applyOffer(
      { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
      { Authorization: 'Bearer valid_token' }
    ).then(res => expect([400, 401]).to.include(res.status));
  });

  it('HA08: Apply Offer - Invalid custom header', () => {
    const restaurantId = getUniqueRestaurantId();
    applyOffer(
      { cart_value: 200, user_id: 1, restaurant_Id: restaurantId },
      { Authorization: 'Bearer valid_token', 'X-App-Id': 'invalid' }
    ).then(res => expect([401, 403]).to.include(res.status));
  });

  it('HA09: Add Offer - Missing Authorization header', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({
      restaurant_Id: restaurantId,
      offer_type: 'FLATX',
      offer_value: 10,
      customer_segment: ['p1']
    }).then(res => expect(res.status).to.eq(401));
  });

  it('HA10: Add Offer - Invalid token', () => {
    const restaurantId = getUniqueRestaurantId();
    addOffer({
      restaurant_Id: restaurantId,
      offer_type: 'FLATX',
      offer_value: 10,
      customer_segment: ['p1']
    }, { Authorization: 'Bearer invalid_token' }).then(res => expect(res.status).to.eq(401));
  });

});

