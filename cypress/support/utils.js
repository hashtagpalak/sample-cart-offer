let restaurantCounter = 100; // starts from 100

// Generate unique restaurant IDs
export const getUniqueRestaurantId = () => {
    const id = restaurantCounter; // e.g., 100, 101
    restaurantCounter++;
    return id;
};

// Validate API response
export const validateResponse = (res, expectedStatus, expectedBody, expectedBodyPattern, responseTimeMs) => {
    cy.log(`🔍 Starting validation for response:`, {
        status: res.status,
        body: res.body,
        duration: res.duration
    });

    // Handle both array and single number expectedStatus formats
    const statusArray = Array.isArray(expectedStatus) ? expectedStatus : [expectedStatus];
    cy.log(`🎯 Status validation: Expected ${statusArray}, Got ${res.status}`);
    expect(statusArray).to.include(res.status);
    cy.log(`✅ Status validation passed`);

    if (expectedBody) {
        cy.log(`📋 Body validation: Checking ${Object.keys(expectedBody).length} fields`);
        Object.entries(expectedBody).forEach(([key, value]) => {
            cy.log(`🔍 Checking field '${key}': Expected '${value}', Got '${res.body[key]}'`);
            expect(res.body[key]).to.eq(value);
        });
        cy.log(`✅ Body validation passed`);
    }

    if (expectedBodyPattern) {
        cy.log(`🔍 Pattern validation: ${expectedBodyPattern}`);
        if (expectedBodyPattern === "lessThan 200") {
            cy.log(`🔍 Checking cart_value < 200: ${res.body.cart_value} < 200`);
            expect(res.body.cart_value).to.be.lessThan(200);
        } else if (expectedBodyPattern.includes("Not Acceptable|invalid accept header|Bad Request")) {
            const errorText = res.body.message || res.body.error || res.statusText;
            cy.log(`🔍 Checking error pattern: '${errorText}' matches pattern`);
            expect(errorText).to.match(/Not Acceptable|invalid accept header|Bad Request/i);
        }
        cy.log(`✅ Pattern validation passed`);
    }

    if (responseTimeMs) {
        cy.log(`⏱️ Response time validation: ${res.duration}ms < ${responseTimeMs}ms`);
        expect(res.duration).to.be.lessThan(responseTimeMs);
        cy.log(`✅ Response time validation passed`);
    }

    cy.log(`🎉 All validations passed successfully`);
};

// Prepare payload before sending in API
export const preparePayload = (payload) => {
    cy.log(`🔧 Preparing payload:`, payload);
    
    if (!payload) {
        cy.log(`⚠️ Empty payload provided`);
        return payload;
    }

    // raw JSON (string) case
    if (typeof payload === 'string') {
        cy.log(`📝 Raw JSON payload detected`);
        return payload;
    }

    // dynamically assign restaurant_id if null
    if (payload.restaurant_id === null) {
        const newRestaurantId = getUniqueRestaurantId();
        cy.log(`🏪 Assigning new restaurant_id: ${newRestaurantId}`);
        const preparedPayload = { ...payload, restaurant_id: newRestaurantId };
        cy.log(`📦 Prepared payload:`, preparedPayload);
        return preparedPayload;
    }

    cy.log(`📦 Payload ready (no changes needed):`, payload);
    return payload;
};
